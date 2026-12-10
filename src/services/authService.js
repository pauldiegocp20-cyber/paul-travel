import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase'
import {
  crearUsuario,
  escucharUsuario,
  obtenerUsuario,
} from './usuariosService'

function traducirErrorAuth(error) {
  switch (error?.code) {
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.'
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada. Contacta al administrador.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.'
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta registrada con este correo electrónico.'
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Intenta nuevamente en unos minutos.'
    case 'auth/network-request-failed':
      return 'Error de conexión. Verifica tu acceso a internet e intenta de nuevo.'
    case 'auth/operation-not-allowed':
      return 'El inicio de sesión con correo y contraseña no está habilitado.'
    case 'auth/missing-password':
      return 'Ingresa tu contraseña.'
    default:
      return error?.message || 'Ocurrió un error al autenticar. Intenta nuevamente.'
  }
}

/**
 * Registra un nuevo turista en Firebase Authentication y crea su documento en `usuarios/{uid}`.
 */
export async function registrar(nombre, correo, clave) {
  try {
    const correoLimpio = correo.trim().toLowerCase()
    const nombreLimpio = nombre.trim()
    const credencial = await createUserWithEmailAndPassword(
      auth,
      correoLimpio,
      clave,
    )

    try {
      await updateProfile(credencial.user, { displayName: nombreLimpio })
    } catch {
      // No es crítico si falla la actualización de displayName en Auth; el perfil vive en Firestore.
    }

    try {
      return await crearUsuario(credencial.user.uid, {
        nombre: nombreLimpio,
        correo: credencial.user.email ?? correoLimpio,
      })
    } catch (firestoreError) {
      await signOut(auth).catch(() => {})
      throw firestoreError
    }
  } catch (error) {
    throw new Error(traducirErrorAuth(error))
  }
}

/**
 * Inicia sesión en Firebase Authentication y obtiene el perfil y rol desde Firestore.
 */
export async function iniciarSesion(correo, clave) {
  try {
    const credencial = await signInWithEmailAndPassword(
      auth,
      correo.trim(),
      clave,
    )
    const perfil = await obtenerUsuario(credencial.user.uid)

    if (!perfil) {
      await signOut(auth)
      throw new Error(
        'No se encontró el perfil del usuario en Firestore. Contacta al administrador.',
      )
    }

    return perfil
  } catch (error) {
    if (error?.code) {
      throw new Error(traducirErrorAuth(error))
    }
    throw error
  }
}

/**
 * Cierra la sesión actual de Firebase Authentication.
 */
export async function cerrarSesion() {
  try {
    await signOut(auth)
  } catch (error) {
    throw new Error(traducirErrorAuth(error))
  }
}

/**
 * Escucha cambios de sesión y sincroniza el perfil del usuario desde Firestore.
 */
export function escucharSesion(callback) {
  let cancelarUsuario = null
  let temporizadorSinPerfil = null

  const limpiarSuscripcionUsuario = () => {
    if (cancelarUsuario) {
      cancelarUsuario()
      cancelarUsuario = null
    }
    if (temporizadorSinPerfil) {
      clearTimeout(temporizadorSinPerfil)
      temporizadorSinPerfil = null
    }
  }

  const cancelarAuth = onAuthStateChanged(auth, (firebaseUser) => {
    limpiarSuscripcionUsuario()

    if (!firebaseUser) {
      callback(null)
      return
    }

    cancelarUsuario = escucharUsuario(
      firebaseUser.uid,
      (perfil) => {
        if (perfil) {
          if (temporizadorSinPerfil) {
            clearTimeout(temporizadorSinPerfil)
            temporizadorSinPerfil = null
          }
          callback(perfil)
          return
        }

        // Espera breve para evitar condiciones de carrera mientras se crea `usuarios/{uid}` en el registro.
        if (!temporizadorSinPerfil) {
          temporizadorSinPerfil = setTimeout(() => {
            callback(null)
          }, 1200)
        }
      },
      () => {
        callback(null)
      },
    )
  })

  return () => {
    limpiarSuscripcionUsuario()
    cancelarAuth()
  }
}
