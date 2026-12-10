export const ROLES = {
  TURISTA: 'turista',
  ADMIN: 'admin',
}

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REGEX_TELEFONO = /^[+\d\s()-]{6,20}$/

/**
 * Devuelve la ruta inicial correspondiente al rol del usuario.
 */
export function rutaInicioPorRol(rol) {
  return rol === ROLES.ADMIN ? '/admin/paquetes' : '/'
}

/**
 * Normaliza los datos de un documento de la colección `usuarios`.
 */
export function mapearUsuario(uid, data = {}) {
  return {
    uid,
    nombre: data.nombre ?? '',
    correo: data.correo ?? '',
    telefono: data.telefono ?? '',
    rol: data.rol ?? ROLES.TURISTA,
    creadoEn: data.creadoEn ?? null,
  }
}

export function validarNombre(nombre) {
  const valor = (nombre ?? '').trim()
  if (!valor) return 'Ingresa tu nombre completo.'
  if (valor.length < 2) return 'El nombre debe tener al menos 2 caracteres.'
  if (valor.length > 100) return 'El nombre no debe superar los 100 caracteres.'
  return ''
}

export function validarCorreo(correo) {
  const valor = (correo ?? '').trim()
  if (!valor) return 'Ingresa tu correo electrónico.'
  if (!REGEX_CORREO.test(valor)) return 'Ingresa un correo electrónico válido.'
  return ''
}

export function validarClave(clave) {
  if (!clave) return 'Ingresa tu contraseña.'
  if (clave.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
  return ''
}

export function validarTelefono(telefono) {
  const valor = (telefono ?? '').trim()
  if (!valor) return ''
  const digitos = valor.replace(/\D/g, '')
  if (!REGEX_TELEFONO.test(valor) || digitos.length < 6) {
    return 'Ingresa un teléfono válido (mínimo 6 dígitos).'
  }
  return ''
}

export function validarLogin({ correo, clave }) {
  const errores = {}
  const errorCorreo = validarCorreo(correo)
  const errorClave = clave ? '' : 'Ingresa tu contraseña.'

  if (errorCorreo) errores.correo = errorCorreo
  if (errorClave) errores.clave = errorClave

  return {
    valido: Object.keys(errores).length === 0,
    errores,
  }
}

export function validarRegistro({ nombre, correo, clave }) {
  const errores = {}
  const errorNombre = validarNombre(nombre)
  const errorCorreo = validarCorreo(correo)
  const errorClave = validarClave(clave)

  if (errorNombre) errores.nombre = errorNombre
  if (errorCorreo) errores.correo = errorCorreo
  if (errorClave) errores.clave = errorClave

  return {
    valido: Object.keys(errores).length === 0,
    errores,
  }
}

export function validarPerfil({ nombre, telefono }) {
  const errores = {}
  const errorNombre = validarNombre(nombre)
  const errorTelefono = validarTelefono(telefono)

  if (errorNombre) errores.nombre = errorNombre
  if (errorTelefono) errores.telefono = errorTelefono

  return {
    valido: Object.keys(errores).length === 0,
    errores,
  }
}
