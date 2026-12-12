export const ESTADOS_RESERVA = {
  PENDIENTE: 'pendiente',
  CONFIRMADA: 'confirmada',
  RECHAZADA: 'rechazada',
  CANCELADA: 'cancelada',
}

export const FILTROS_ESTADO_RESERVA = [
  { id: 'todos', etiqueta: 'Todas' },
  { id: ESTADOS_RESERVA.PENDIENTE, etiqueta: 'Pendientes' },
  { id: ESTADOS_RESERVA.CONFIRMADA, etiqueta: 'Confirmadas' },
  { id: ESTADOS_RESERVA.RECHAZADA, etiqueta: 'Rechazadas' },
  { id: ESTADOS_RESERVA.CANCELADA, etiqueta: 'Canceladas' },
]

export const MIN_PERSONAS_RESERVA = 1
export const MAX_PERSONAS_RESERVA = 15

const ESTADOS_VALIDOS = new Set(Object.values(ESTADOS_RESERVA))

/**
 * Devuelve la etiqueta legible en español del estado de una reserva.
 */
export function etiquetaEstadoReserva(estado) {
  switch (estado) {
    case ESTADOS_RESERVA.PENDIENTE:
      return 'Pendiente'
    case ESTADOS_RESERVA.CONFIRMADA:
      return 'Confirmada'
    case ESTADOS_RESERVA.RECHAZADA:
      return 'Rechazada'
    case ESTADOS_RESERVA.CANCELADA:
      return 'Cancelada'
    default:
      return 'Pendiente'
  }
}

/**
 * Convierte un valor de fecha (Timestamp, Date, string YYYY-MM-DD o número) a Date local.
 */
export function parsearFechaViaje(valor) {
  if (!valor) return null

  if (typeof valor?.toDate === 'function') {
    const fecha = valor.toDate()
    return Number.isNaN(fecha.getTime()) ? null : fecha
  }

  if (typeof valor?.seconds === 'number') {
    const fecha = new Date(valor.seconds * 1000)
    return Number.isNaN(fecha.getTime()) ? null : fecha
  }

  if (valor instanceof Date) {
    return Number.isNaN(valor.getTime()) ? null : new Date(valor.getTime())
  }

  if (typeof valor === 'string') {
    const texto = valor.trim()
    if (!texto) return null

    // Parseo explícito de YYYY-MM-DD en horario local (mediodía) para evitar desfases UTC
    const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto)
    if (coincidencia) {
      const anio = Number(coincidencia[1])
      const mes = Number(coincidencia[2])
      const dia = Number(coincidencia[3])
      const fecha = new Date(anio, mes - 1, dia, 12, 0, 0, 0)

      if (
        fecha.getFullYear() !== anio ||
        fecha.getMonth() !== mes - 1 ||
        fecha.getDate() !== dia
      ) {
        return null
      }
      return fecha
    }

    const fecha = new Date(texto)
    return Number.isNaN(fecha.getTime()) ? null : fecha
  }

  if (typeof valor === 'number') {
    const fecha = new Date(valor)
    return Number.isNaN(fecha.getTime()) ? null : fecha
  }

  return null
}

/**
 * Obtiene la fecha mínima permitida para viajar (mañana) en formato YYYY-MM-DD.
 */
export function obtenerFechaMinimaReserva() {
  const manana = new Date()
  manana.setDate(manana.getDate() + 1)
  const anio = manana.getFullYear()
  const mes = String(manana.getMonth() + 1).padStart(2, '0')
  const dia = String(manana.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

/**
 * Formatea una fecha de reserva para mostrarla en español.
 */
export function formatearFechaReserva(valor) {
  const fecha = parsearFechaViaje(valor)
  if (!fecha) return 'Fecha por confirmar'

  return fecha.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Calcula el monto total de la reserva (RN-01).
 */
export function calcularTotalReserva(precio, numPersonas) {
  const precioNum = Number(precio)
  const personasNum = Number(numPersonas)
  if (!Number.isFinite(precioNum) || precioNum <= 0) return 0
  if (
    !Number.isInteger(personasNum) ||
    personasNum < MIN_PERSONAS_RESERVA ||
    personasNum > MAX_PERSONAS_RESERVA
  ) {
    return 0
  }

  return Math.round(precioNum * personasNum * 100) / 100
}

/**
 * Valida la fecha de viaje según RN-02 (debe ser posterior al día de hoy).
 */
export function validarFechaViaje(fechaViaje) {
  if (
    fechaViaje === null ||
    fechaViaje === undefined ||
    String(fechaViaje).trim() === ''
  ) {
    return 'Selecciona una fecha de viaje.'
  }

  const fecha = parsearFechaViaje(fechaViaje)
  if (!fecha) {
    return 'Ingresa una fecha de viaje válida.'
  }

  const hoy = new Date()
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  const inicioFecha = new Date(
    fecha.getFullYear(),
    fecha.getMonth(),
    fecha.getDate(),
  )

  if (inicioFecha.getTime() <= inicioHoy.getTime()) {
    return 'La fecha de viaje debe ser posterior a la fecha actual.'
  }

  return ''
}

/**
 * Valida el número de personas según RN-03 (entero entre 1 y 15).
 */
export function validarNumPersonas(numPersonas) {
  const texto = String(numPersonas ?? '').trim()
  if (!texto) {
    return 'Ingresa el número de personas.'
  }

  const numero = Number(texto)
  if (
    !Number.isInteger(numero) ||
    numero < MIN_PERSONAS_RESERVA ||
    numero > MAX_PERSONAS_RESERVA
  ) {
    return `El número de personas debe ser un entero entre ${MIN_PERSONAS_RESERVA} y ${MAX_PERSONAS_RESERVA}.`
  }

  return ''
}

/**
 * Valida los campos del formulario de reserva (RN-02 y RN-03).
 */
export function validarReserva({ fechaViaje, numPersonas } = {}) {
  const errores = {}

  const errorFecha = validarFechaViaje(fechaViaje)
  const errorPersonas = validarNumPersonas(numPersonas)

  if (errorFecha) errores.fechaViaje = errorFecha
  if (errorPersonas) errores.numPersonas = errorPersonas

  return {
    valido: Object.keys(errores).length === 0,
    errores,
  }
}

/**
 * Verifica si un estado pertenece a los estados válidos de reserva.
 */
export function esEstadoReservaValido(estado) {
  return ESTADOS_VALIDOS.has(estado)
}

/**
 * Normaliza un documento de la colección `reservas` de Cloud Firestore.
 */
export function mapearReserva(id, data = {}) {
  return {
    id,
    uidUsuario: data.uidUsuario ?? '',
    nombreUsuario: data.nombreUsuario ?? '',
    idPaquete: data.idPaquete ?? '',
    tituloPaquete: data.tituloPaquete ?? '',
    destino: data.destino ?? '',
    fechaViaje: data.fechaViaje ?? null,
    numPersonas: Number(data.numPersonas) || 1,
    total: Number(data.total) || 0,
    estado: ESTADOS_VALIDOS.has(data.estado)
      ? data.estado
      : ESTADOS_RESERVA.PENDIENTE,
    creadoEn: data.creadoEn ?? null,
  }
}
