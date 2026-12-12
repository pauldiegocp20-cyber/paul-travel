import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  Users,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import Loader from '../components/Loader'
import StatusBadge from '../components/StatusBadge'
import TopBar from '../components/TopBar'
import { useAuth } from '../context/AuthContext'
import { formatearPrecio } from '../models/paquete'
import { ESTADOS_RESERVA, formatearFechaReserva } from '../models/reserva'
import {
  cancelarReserva,
  listarMisReservas,
} from '../services/reservasService'

export default function MyBookingsScreen() {
  const { usuario } = useAuth()
  const uid = usuario?.uid

  const [reservas, setReservas] = useState([])
  const [cargando, setCargando] = useState(Boolean(uid))
  const [error, setError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  const [reservaACancelar, setReservaACancelar] = useState(null)
  const [cancelando, setCancelando] = useState(false)

  const cargarReservas = useCallback(async () => {
    if (!uid) return
    setCargando(true)
    setError('')
    try {
      const lista = await listarMisReservas(uid)
      setReservas(lista)
    } catch (err) {
      setError(err.message || 'No se pudieron cargar tus reservas.')
    } finally {
      setCargando(false)
    }
  }, [uid])

  useEffect(() => {
    if (!uid) return

    let cancelado = false
    listarMisReservas(uid)
      .then((lista) => {
        if (!cancelado) {
          setReservas(lista)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelado) {
          setError(err.message || 'No se pudieron cargar tus reservas.')
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [uid])

  const handleConfirmarCancelacion = async () => {
    if (!reservaACancelar) return
    setError('')
    setMensajeExito('')
    setCancelando(true)

    try {
      const actualizada = await cancelarReserva(reservaACancelar.id)
      setReservas((prev) =>
        prev.map((item) =>
          item.id === reservaACancelar.id ? actualizada : item,
        ),
      )
      setMensajeExito(
        `La reserva de "${reservaACancelar.tituloPaquete}" fue cancelada.`,
      )
      setReservaACancelar(null)
    } catch (err) {
      setError(err.message || 'No se pudo cancelar la reserva.')
    } finally {
      setCancelando(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg pb-24">
      <TopBar title="Mis reservas" />

      <main className="flex flex-col gap-4 p-4">
        <section className="rounded-card bg-surface p-4 shadow-sm">
          <h2 className="font-display text-xl font-bold text-navy">
            Historial de reservas
          </h2>
          <p className="mt-1 text-xs text-muted">
            Consulta el estado de tus solicitudes. Puedes cancelar las que aún
            estén pendientes.
          </p>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-2 rounded-card border border-error/30 bg-error/10 p-3 text-xs font-medium text-error"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={cargarReservas}
              className="inline-flex shrink-0 items-center gap-1 font-semibold underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reintentar</span>
            </button>
          </div>
        )}

        {mensajeExito && (
          <div
            role="status"
            className="flex items-start justify-between gap-2 rounded-card border border-success/30 bg-success/10 p-3 text-xs font-medium text-success"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{mensajeExito}</span>
            </div>
            <button
              type="button"
              onClick={() => setMensajeExito('')}
              className="text-xs font-bold underline"
            >
              Ocultar
            </button>
          </div>
        )}

        {cargando ? (
          <Loader mensaje="Cargando tus reservas..." />
        ) : reservas.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-8 text-center shadow-sm">
            <CalendarCheck className="h-10 w-10 text-turquoise/70" />
            <div>
              <h3 className="font-display text-base font-bold text-navy">
                Aún no tienes reservas
              </h3>
              <p className="mt-1 text-xs text-muted">
                Explora nuestros paquetes turísticos y reserva tu próximo viaje.
              </p>
            </div>
            <Link
              to="/"
              className="mt-1 rounded-pill bg-sunset px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Explorar paquetes
            </Link>
          </section>
        ) : (
          <div className="flex flex-col gap-3">
            {reservas.map((reserva) => {
              const esPendiente =
                reserva.estado === ESTADOS_RESERVA.PENDIENTE
              const personasTexto =
                reserva.numPersonas === 1
                  ? '1 persona'
                  : `${reserva.numPersonas} personas`

              return (
                <article
                  key={reserva.id}
                  className="rounded-card border border-slate-100 bg-surface p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-display text-base font-bold text-navy">
                        {reserva.tituloPaquete}
                      </h3>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                        <MapPin className="h-3.5 w-3.5 text-turquoise" />
                        {reserva.destino}
                      </p>
                    </div>
                    <StatusBadge estado={reserva.estado} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-card bg-bg p-3 text-xs">
                    <div className="flex items-center gap-1.5 text-navy">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-turquoise" />
                      <span>{formatearFechaReserva(reserva.fechaViaje)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-navy">
                      <Users className="h-3.5 w-3.5 shrink-0 text-turquoise" />
                      <span>{personasTexto}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div>
                      <span className="block text-[11px] text-muted">
                        Total
                      </span>
                      <span className="text-base font-bold text-navy">
                        {formatearPrecio(reserva.total)}
                      </span>
                    </div>

                    {esPendiente && (
                      <button
                        type="button"
                        onClick={() => setReservaACancelar(reserva)}
                        className="inline-flex items-center gap-1.5 rounded-pill bg-error/10 px-3.5 py-2 text-xs font-semibold text-error transition hover:bg-error/20"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Cancelar reserva</span>
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Modal de confirmación para cancelar */}
      {reservaACancelar && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cancelar-titulo"
          className="fixed inset-0 z-30 flex items-center justify-center bg-navy/50 px-4"
        >
          <div className="w-full max-w-sm rounded-card bg-surface p-5 shadow-lg">
            <h3
              id="modal-cancelar-titulo"
              className="font-display text-lg font-bold text-navy"
            >
              ¿Cancelar esta reserva?
            </h3>
            <p className="mt-2 text-sm text-muted">
              Vas a cancelar tu reserva para{' '}
              <span className="font-semibold text-navy">
                {reservaACancelar.tituloPaquete}
              </span>{' '}
              del{' '}
              <span className="font-semibold text-navy">
                {formatearFechaReserva(reservaACancelar.fechaViaje)}
              </span>
              . Esta acción no se puede revertir.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReservaACancelar(null)}
                disabled={cancelando}
                className="rounded-pill border border-slate-200 px-4 py-2 text-xs font-semibold text-navy hover:bg-bg disabled:opacity-60"
              >
                No, mantener
              </button>
              <button
                type="button"
                onClick={handleConfirmarCancelacion}
                disabled={cancelando}
                className="inline-flex items-center gap-1.5 rounded-pill bg-error px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {cancelando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{cancelando ? 'Cancelando...' : 'Sí, cancelar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav role="turista" />
    </div>
  )
}
