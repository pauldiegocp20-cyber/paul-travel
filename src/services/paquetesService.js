import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import {
  construirPayloadPaquete,
  mapearPaquete,
  validarPaquete,
} from '../models/paquete'

const COLECCION_PAQUETES = 'paquetes'

function traducirErrorFirestore(error) {
  switch (error?.code) {
    case 'permission-denied':
      return 'No tienes permisos para realizar esta acción en el catálogo de paquetes.'
    case 'unavailable':
      return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.'
    case 'not-found':
      return 'No se encontró el paquete solicitado.'
    default:
      return error?.message || 'Ocurrió un error al procesar los paquetes.'
  }
}

function obtenerMilisegundos(fecha) {
  if (!fecha) return 0
  if (typeof fecha.toMillis === 'function') return fecha.toMillis()
  if (typeof fecha.seconds === 'number') return fecha.seconds * 1000
  return 0
}

function ordenarPaquetes(lista) {
  return [...lista].sort((a, b) => {
    const diferenciaFecha =
      obtenerMilisegundos(b.creadoEn) - obtenerMilisegundos(a.creadoEn)
    if (diferenciaFecha !== 0) return diferenciaFecha
    return a.titulo.localeCompare(b.titulo, 'es')
  })
}

/**
 * Lista todos los paquetes activos visibles para el turista.
 */
export async function listarActivos() {
  try {
    const consulta = query(
      collection(db, COLECCION_PAQUETES),
      where('activo', '==', true),
    )
    const snapshot = await getDocs(consulta)
    const paquetes = snapshot.docs.map((documento) =>
      mapearPaquete(documento.id, documento.data()),
    )
    return ordenarPaquetes(paquetes)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Lista todos los paquetes (activos e inactivos) para el panel de administración.
 */
export async function listarTodos() {
  try {
    const snapshot = await getDocs(collection(db, COLECCION_PAQUETES))
    const paquetes = snapshot.docs.map((documento) =>
      mapearPaquete(documento.id, documento.data()),
    )
    return ordenarPaquetes(paquetes)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Obtiene el detalle de un paquete por su ID.
 */
export async function obtenerPaquete(id) {
  if (!id) return null

  try {
    const snapshot = await getDoc(doc(db, COLECCION_PAQUETES, id))
    if (!snapshot.exists()) return null
    return mapearPaquete(snapshot.id, snapshot.data())
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Crea un nuevo paquete turístico en Cloud Firestore.
 */
export async function crearPaquete(datos) {
  const { valido, errores } = validarPaquete(datos)
  if (!valido) {
    const primerError = Object.values(errores)[0]
    throw new Error(primerError)
  }

  try {
    const payload = {
      ...construirPayloadPaquete(datos),
      creadoEn: serverTimestamp(),
    }

    const referencia = await addDoc(collection(db, COLECCION_PAQUETES), payload)
    const creado = await obtenerPaquete(referencia.id)
    return creado ?? mapearPaquete(referencia.id, payload)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Actualiza un paquete existente (completo o cambio de estado `activo`).
 */
export async function actualizarPaquete(id, datos) {
  if (!id) {
    throw new Error('Identificador de paquete inválido.')
  }

  const claves = Object.keys(datos || {})
  const esSoloEstado = claves.length === 1 && claves[0] === 'activo'

  if (!esSoloEstado) {
    const { valido, errores } = validarPaquete(datos)
    if (!valido) {
      const primerError = Object.values(errores)[0]
      throw new Error(primerError)
    }
  }

  try {
    const referencia = doc(db, COLECCION_PAQUETES, id)
    const payload = esSoloEstado
      ? { activo: Boolean(datos.activo) }
      : construirPayloadPaquete(datos)

    await updateDoc(referencia, payload)
    return await obtenerPaquete(id)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Elimina un paquete turístico de Cloud Firestore.
 */
export async function eliminarPaquete(id) {
  if (!id) {
    throw new Error('Identificador de paquete inválido.')
  }

  try {
    await deleteDoc(doc(db, COLECCION_PAQUETES, id))
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}
