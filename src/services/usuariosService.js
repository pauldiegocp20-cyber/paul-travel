import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { mapearUsuario, ROLES, validarPerfil } from '../models/usuario'

const COLECCION_USUARIOS = 'usuarios'

function traducirErrorFirestore(error) {
  switch (error?.code) {
    case 'permission-denied':
      return 'No tienes permisos para acceder o modificar este perfil.'
    case 'unavailable':
      return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.'
    case 'not-found':
      return 'No se encontró el perfil del usuario.'
    default:
      return error?.message || 'Ocurrió un error al procesar los datos del usuario.'
  }
}

/**
 * Crea el documento `usuarios/{uid}` en Firestore para un turista nuevo.
 */
export async function crearUsuario(uid, { nombre, correo }) {
  try {
    const nombreLimpio = nombre.trim()
    const correoLimpio = correo.trim().toLowerCase()

    await setDoc(doc(db, COLECCION_USUARIOS, uid), {
      uid,
      nombre: nombreLimpio,
      correo: correoLimpio,
      telefono: '',
      rol: ROLES.TURISTA,
      creadoEn: serverTimestamp(),
    })

    return mapearUsuario(uid, {
      uid,
      nombre: nombreLimpio,
      correo: correoLimpio,
      telefono: '',
      rol: ROLES.TURISTA,
    })
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Obtiene el perfil de un usuario desde Firestore.
 */
export async function obtenerUsuario(uid) {
  try {
    const snapshot = await getDoc(doc(db, COLECCION_USUARIOS, uid))
    if (!snapshot.exists()) return null
    return mapearUsuario(snapshot.id, snapshot.data())
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Suscribe cambios en tiempo real del documento `usuarios/{uid}`.
 */
export function escucharUsuario(uid, onData, onError) {
  return onSnapshot(
    doc(db, COLECCION_USUARIOS, uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null)
        return
      }
      onData(mapearUsuario(snapshot.id, snapshot.data()))
    },
    (error) => {
      if (onError) onError(new Error(traducirErrorFirestore(error)))
    },
  )
}

/**
 * Actualiza nombre y teléfono del perfil del usuario autenticado.
 */
export async function actualizarPerfil(uid, datos) {
  const { valido, errores } = validarPerfil(datos)
  if (!valido) {
    const primerError = Object.values(errores)[0]
    throw new Error(primerError)
  }

  try {
    const referencia = doc(db, COLECCION_USUARIOS, uid)
    await updateDoc(referencia, {
      nombre: datos.nombre.trim(),
      telefono: (datos.telefono ?? '').trim(),
    })

    return await obtenerUsuario(uid)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}
