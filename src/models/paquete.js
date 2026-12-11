export const CATEGORIAS_PAQUETE = [
  { id: 'cultural', etiqueta: 'Cultural' },
  { id: 'aventura', etiqueta: 'Aventura' },
  { id: 'naturaleza', etiqueta: 'Naturaleza' },
  { id: 'gastronomico', etiqueta: 'Gastronómico' },
]

const IDS_CATEGORIAS = new Set(CATEGORIAS_PAQUETE.map((item) => item.id))

export const RANGOS_PRECIO = [
  { id: 'todos', etiqueta: 'Todos los precios', min: 0, max: Infinity },
  { id: 'economico', etiqueta: 'Hasta S/ 300', min: 0, max: 300 },
  { id: 'medio', etiqueta: 'S/ 301 – S/ 800', min: 301, max: 800 },
  { id: 'premium', etiqueta: 'Más de S/ 800', min: 801, max: Infinity },
]

/**
 * Devuelve la etiqueta legible en español de una categoría de paquete.
 */
export function etiquetaCategoria(categoria) {
  const encontrada = CATEGORIAS_PAQUETE.find((item) => item.id === categoria)
  return encontrada ? encontrada.etiqueta : 'Turismo'
}

/**
 * Formatea un monto en soles peruanos (S/).
 */
export function formatearPrecio(monto) {
  const numero = Number(monto)
  if (!Number.isFinite(numero)) return 'S/ 0'

  const tieneDecimales = Math.round(numero * 100) % 100 !== 0
  return `S/ ${numero.toLocaleString('es-PE', {
    minimumFractionDigits: tieneDecimales ? 2 : 0,
    maximumFractionDigits: 2,
  })}`
}

/**
 * Normaliza el itinerario a un arreglo de textos limpios por día.
 */
export function normalizarItinerario(itinerario) {
  if (Array.isArray(itinerario)) {
    return itinerario.map((dia) => String(dia ?? '').trim()).filter(Boolean)
  }

  if (typeof itinerario === 'string') {
    return itinerario
      .split(/\r?\n/)
      .map((linea) => linea.trim())
      .filter(Boolean)
  }

  return []
}

/**
 * Normaliza un documento de la colección `paquetes` de Firestore.
 */
export function mapearPaquete(id, data = {}) {
  return {
    id,
    titulo: data.titulo ?? '',
    destino: data.destino ?? '',
    categoria: IDS_CATEGORIAS.has(data.categoria) ? data.categoria : 'cultural',
    precio: Number(data.precio) || 0,
    duracionDias: Number(data.duracionDias) || 1,
    descripcion: data.descripcion ?? '',
    itinerario: Array.isArray(data.itinerario)
      ? data.itinerario.map((item) => String(item ?? ''))
      : [],
    imagenUrl: data.imagenUrl ?? '',
    activo: data.activo !== undefined ? Boolean(data.activo) : true,
    creadoEn: data.creadoEn ?? null,
  }
}

/**
 * Valida los campos de creación o edición de un paquete turístico.
 */
export function validarPaquete(datos = {}) {
  const errores = {}

  const titulo = String(datos.titulo ?? '').trim()
  if (!titulo) {
    errores.titulo = 'Ingresa el título del paquete.'
  } else if (titulo.length < 3) {
    errores.titulo = 'El título debe tener al menos 3 caracteres.'
  } else if (titulo.length > 120) {
    errores.titulo = 'El título no debe superar los 120 caracteres.'
  }

  const destino = String(datos.destino ?? '').trim()
  if (!destino) {
    errores.destino = 'Ingresa el destino del paquete.'
  } else if (destino.length < 2) {
    errores.destino = 'El destino debe tener al menos 2 caracteres.'
  } else if (destino.length > 80) {
    errores.destino = 'El destino no debe superar los 80 caracteres.'
  }

  const categoria = String(datos.categoria ?? '').trim()
  if (!IDS_CATEGORIAS.has(categoria)) {
    errores.categoria = 'Selecciona una categoría válida.'
  }

  const precioTexto = String(datos.precio ?? '').trim()
  const precioNumero = Number(precioTexto)
  if (!precioTexto) {
    errores.precio = 'Ingresa el precio por persona.'
  } else if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
    errores.precio = 'El precio debe ser un monto mayor a 0.'
  } else if (precioNumero > 100000) {
    errores.precio = 'El precio ingresado es demasiado alto.'
  }

  const duracionTexto = String(datos.duracionDias ?? '').trim()
  const duracionNumero = Number(duracionTexto)
  if (!duracionTexto) {
    errores.duracionDias = 'Ingresa la duración en días.'
  } else if (
    !Number.isInteger(duracionNumero) ||
    duracionNumero < 1 ||
    duracionNumero > 60
  ) {
    errores.duracionDias = 'La duración debe ser un número entero entre 1 y 60 días.'
  }

  const descripcion = String(datos.descripcion ?? '').trim()
  if (!descripcion) {
    errores.descripcion = 'Ingresa una descripción general del paquete.'
  } else if (descripcion.length < 10) {
    errores.descripcion = 'La descripción debe tener al menos 10 caracteres.'
  } else if (descripcion.length > 1500) {
    errores.descripcion = 'La descripción no debe superar los 1500 caracteres.'
  }

  const diasBrutos = Array.isArray(datos.itinerario)
    ? datos.itinerario.map((dia) => String(dia ?? '').trim())
    : normalizarItinerario(datos.itinerario)
  const diasConTexto = diasBrutos.filter(Boolean)

  if (diasConTexto.length === 0) {
    errores.itinerario = 'Agrega al menos un día en el itinerario.'
  } else if (Array.isArray(datos.itinerario) && diasBrutos.some((dia) => !dia)) {
    errores.itinerario = 'Completa o elimina los días vacíos del itinerario.'
  }

  const imagenUrl = String(datos.imagenUrl ?? '').trim()
  if (
    imagenUrl &&
    !imagenUrl.startsWith('/') &&
    !imagenUrl.startsWith('http://') &&
    !imagenUrl.startsWith('https://')
  ) {
    errores.imagenUrl =
      'Ingresa una ruta local (ej. /img/paquetes/...) o una URL http(s).'
  }

  return {
    valido: Object.keys(errores).length === 0,
    errores,
  }
}

/**
 * Construye el objeto normalizado para guardar en Cloud Firestore.
 */
export function construirPayloadPaquete(datos = {}) {
  return {
    titulo: String(datos.titulo ?? '').trim(),
    destino: String(datos.destino ?? '').trim(),
    categoria: String(datos.categoria ?? 'cultural').trim(),
    precio: Math.round(Number(datos.precio) * 100) / 100,
    duracionDias: Number.parseInt(datos.duracionDias, 10),
    descripcion: String(datos.descripcion ?? '').trim(),
    itinerario: normalizarItinerario(datos.itinerario),
    imagenUrl: String(datos.imagenUrl ?? '').trim(),
    activo: datos.activo !== undefined ? Boolean(datos.activo) : true,
  }
}
