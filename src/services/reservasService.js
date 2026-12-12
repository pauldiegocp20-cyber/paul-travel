import {
  Timestamp,
  addDoc,
  collection,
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
  ESTADOS_RESERVA,
  calcularTotalReserva,
  esEstadoReservaValido,
  mapearReserva,
  parsearFechaViaje,
  validarReserva,
} from '../models/reserva'

const COLECCION_RESERVAS = 'reservas'

function traducirErrorFirestore(error) {
  switch (error?.code) {
    case 'permission-denied':
      return 'No tienes permisos para realizar esta acción sobre las reservas.'
    case 'unavailable':
      return 'No se pudo conectar con el servidor. Verifica tu conexión a internet.'
    case 'not-found':
      return 'No se encontró la reserva solicitada.'
    default:
      return error?.message || 'Ocurrió un error al procesar la reserva.'
  }
}

function obtenerMilisegundos(fecha) {
  if (!fecha) return 0
  if (typeof fecha.toMillis === 'function') return fecha.toMillis()
  if (typeof fecha.seconds === 'number') return fecha.seconds * 1000
  if (fecha instanceof Date) return fecha.getTime()
  return 0
}

function ordenarReservasPorReciente(lista) {
  return [...lista].sort((a, b) => {
    const diferenciaCreacion =
      obtenerMilisegundos(b.creadoEn) - obtenerMilisegundos(a.creadoEn)
    if (diferenciaCreacion !== 0) return diferenciaCreacion

    return obtenerMilisegundos(b.fechaViaje) - obtenerMilisegundos(a.fechaViaje)
  })
}

/**
 * Crea una nueva reserva validando fecha futura (RN-02), personas (RN-03),
 * calculando el total en el servicio (RN-01) y guardando copia del paquete (RN-06).
 */
export async function crearReserva(usuario, paquete, fecha, personas) {
  if (!usuario?.uid) {
    throw new Error('Debes iniciar sesión para realizar una reserva.')
  }

  if (!paquete?.id) {
    throw new Error('No se encontró el paquete seleccionado.')
  }

  if (paquete.activo === false) {
    throw new Error('Este paquete no se encuentra disponible actualmente.')
  }

  const { valido, errores } = validarReserva({
    fechaViaje: fecha,
    numPersonas: personas,
  })
  if (!valido) {
    const primerError = Object.values(errores)[0]
    throw new Error(primerError)
  }

  const precioPaquete = Number(paquete.precio)
  if (!Number.isFinite(precioPaquete) || precioPaquete <= 0) {
    throw new Error('El precio del paquete no es válido para reservar.')
  }

  const fechaViajeDate = parsearFechaViaje(fecha)
  const numPersonas = Number(personas)
  const total = calcularTotalReserva(precioPaquete, numPersonas)

  try {
    const payload = {
      uidUsuario: usuario.uid,
      nombreUsuario: String(usuario.nombre || usuario.correo || 'Turista').trim(),
      idPaquete: paquete.id,
      tituloPaquete: String(paquete.titulo ?? '').trim(),
      destino: String(paquete.destino ?? '').trim(),
      fechaViaje: Timestamp.fromDate(fechaViajeDate),
      numPersonas,
      total,
      estado: ESTADOS_RESERVA.PENDIENTE,
      creadoEn: serverTimestamp(),
    }

    const referencia = await addDoc(collection(db, COLECCION_RESERVAS), payload)
    const snapshot = await getDoc(referencia)

    if (snapshot.exists()) {
      return mapearReserva(snapshot.id, snapshot.data())
    }

    return mapearReserva(referencia.id, {
      ...payload,
      creadoEn: new Date(),
    })
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Lista las reservas del turista autenticado, ordenadas en cliente de más reciente a más antigua.
 */
export async function listarMisReservas(uid) {
  if (!uid) {
    throw new Error('No se pudo identificar al usuario para consultar sus reservas.')
  }

  try {
    const consulta = query(
      collection(db, COLECCION_RESERVAS),
      where('uidUsuario', '==', uid),
    )
    const snapshot = await getDocs(consulta)
    const reservas = snapshot.docs.map((documento) =>
      mapearReserva(documento.id, documento.data()),
    )

    return ordenarReservasPorReciente(reservas)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Lista todas las reservas para el administrador, con filtro opcional por estado y orden en cliente.
 */
export async function listarTodas(estado) {
  const tieneFiltro = Boolean(estado && estado !== 'todos')
  if (tieneFiltro && !esEstadoReservaValido(estado)) {
    throw new Error('El filtro de estado indicado no es válido.')
  }

  try {
    const coleccionRef = collection(db, COLECCION_RESERVAS)
    const consulta = tieneFiltro
      ? query(coleccionRef, where('estado', '==', estado))
      : coleccionRef

    const snapshot = await getDocs(consulta)
    const reservas = snapshot.docs.map((documento) =>
      mapearReserva(documento.id, documento.data()),
    )

    return ordenarReservasPorReciente(reservas)
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Cancela una reserva pendiente del turista (RN-04: solo desde `pendiente`).
 */
export async function cancelarReserva(id) {
  if (!id) {
    throw new Error('Identificador de reserva inválido.')
  }

  try {
    const referencia = doc(db, COLECCION_RESERVAS, id)
    const snapshot = await getDoc(referencia)

    if (!snapshot.exists()) {
      throw new Error('No se encontró la reserva solicitada.')
    }

    const actual = mapearReserva(snapshot.id, snapshot.data())
    if (actual.estado !== ESTADOS_RESERVA.PENDIENTE) {
      throw new Error('Solo se pueden cancelar reservas en estado pendiente.')
    }

    // Solo se actualiza `estado` para cumplir con las reglas de seguridad de Firestore
    await updateDoc(referencia, { estado: ESTADOS_RESERVA.CANCELADA })
    return {
      ...actual,
      estado: ESTADOS_RESERVA.CANCELADA,
    }
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}

/**
 * Cambia el estado de una reserva pendiente a `confirmada` o `rechazada` (RN-04, solo admin).
 */
export async function cambiarEstado(id, estado) {
  if (!id) {
    throw new Error('Identificador de reserva inválido.')
  }

  if (
    estado !== ESTADOS_RESERVA.CONFIRMADA &&
    estado !== ESTADOS_RESERVA.RECHAZADA
  ) {
    throw new Error(
      'Una reserva pendiente solo puede cambiarse a confirmada o rechazada.',
    )
  }

  try {
    const referencia = doc(db, COLECCION_RESERVAS, id)
    const snapshot = await getDoc(referencia)

    if (!snapshot.exists()) {
      throw new Error('No se encontró la reserva solicitada.')
    }

    const actual = mapearReserva(snapshot.id, snapshot.data())
    if (actual.estado !== ESTADOS_RESERVA.PENDIENTE) {
      throw new Error(
        'Solo se pueden confirmar o rechazar reservas en estado pendiente.',
      )
    }

    await updateDoc(referencia, { estado })
    return {
      ...actual,
      estado,
    }
  } catch (error) {
    throw new Error(traducirErrorFirestore(error))
  }
}
