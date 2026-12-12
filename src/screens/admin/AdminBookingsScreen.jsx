import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  RefreshCw,
  User,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import BottomNav from '../../components/BottomNav'
import Loader from '../../components/Loader'
import StatusBadge from '../../components/StatusBadge'
import TopBar from '../../components/TopBar'
import { formatearPrecio } from '../../models/paquete'
import {
  ESTADOS_RESERVA,
  FILTROS_ESTADO_RESERVA,
  formatearFechaReserva,
} from '../../models/reserva'
import { cambiarEstado, listarTodas } from '../../services/reservasService'

export default function AdminBookingsScreen() {
  const [reservas, setReservas] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')
  const [procesandoId, setProcesandoId] = useState('')

  const cargarReservas = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const lista = await listarTodas(
        filtroEstado === 'todos' ? undefined : filtroEstado,
      )
      setReservas(lista)
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las reservas.')
    } finally {
      setCargando(false)
    }
  }, [filtroEstado])

  useEffect(() => {
    let cancelado = false

    listarTodas(filtroEstado === 'todos' ? undefined : filtroEstado)
      .then((lista) => {
        if (!cancelado) {
          setReservas(lista)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelado) {
          setError(err.message || 'No se pudieron cargar las reservas.')
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [filtroEstado])

  const handleSeleccionarFiltro = (estado) => {
    if (estado === filtroEstado) return
    setCargando(true)
    setError('')
    setFiltroEstado(estado)
  }

  const handleCambiarEstado = async (reserva, nuevoEstado) => {
    setError('')
    setMensajeExito('')
    setProcesandoId(reserva.id)

    try {
      const actualizada = await cambiarEstado(reserva.id, nuevoEstado)
      setReservas((prev) => {
        const listaActualizada = prev.map((item) =>
          item.id === reserva.id ? actualizada : item,
        )
        return filtroEstado === 'todos'
          ? listaActualizada
          : listaActualizada.filter((item) => item.estado === filtroEstado)
      })

      const accionTexto =
        nuevoEstado === ESTADOS_RESERVA.CONFIRMADA ? 'confirmada' : 'rechazada'
      setMensajeExito(
        `La reserva de ${reserva.nombreUsuario || 'turista'} (${reserva.tituloPaquete}) fue ${accionTexto}.`,
      )
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el estado de la reserva.')
    } finally {
      setProcesandoId('')
    }
  }

  return (
    <div className="min-h-screen bg-bg pb-24">
      <TopBar title="Gestión de reservas" showLogo />

      <main className="flex flex-col gap-4 p-4">
        <section className="rounded-card bg-surface p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-navy">
                Reservas de turistas
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {reservas.length}{' '}
                {reservas.length === 1
                  ? 'reserva encontrada'
                  : 'reservas encontradas'}
              </p>
            </div>

            <button
              type="button"
              onClick={cargarReservas}
              disabled={cargando}
              aria-label="Actualizar listado de reservas"
              className="inline-flex items-center gap-1 rounded-pill border border-slate-200 bg-bg px-3 py-1.5 text-xs font-semibold text-navy transition hover:bg-slate-200/70 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${cargando ? 'animate-spin' : ''}`}
              />
              <span>Actualizar</span>
            </button>
          </div>

          {/* Filtros por estado */}
          <div className="mt-3 flex flex-wrap gap-2">
            {FILTROS_ESTADO_RESERVA.map((opcion) => (
              <button
                key={opcion.id}
                type="button"
                onClick={() => handleSeleccionarFiltro(opcion.id)}
                className={`rounded-pill px-3 py-1.5 text-xs font-semibold transition ${
                  filtroEstado === opcion.id
                    ? 'bg-navy text-white'
                    : 'bg-bg text-muted hover:text-navy'
                }`}
              >
                {opcion.etiqueta}
              </button>
            ))}
          </div>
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
          <Loader mensaje="Cargando reservas..." />
        ) : reservas.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-8 text-center shadow-sm">
            <ClipboardList className="h-10 w-10 text-turquoise/70" />
            <div>
              <h3 className="font-display text-base font-bold text-navy">
                {filtroEstado === 'todos'
                  ? 'No hay reservas registradas'
                  : 'No hay reservas en este estado'}
              </h3>
              <p className="mt-1 text-xs text-muted">
                {filtroEstado === 'todos'
                  ? 'Cuando un turista realice una reserva aparecerá aquí.'
                  : 'Prueba seleccionando otro estado en los filtros.'}
              </p>
            </div>
            {filtroEstado !== 'todos' && (
              <button
                type="button"
                onClick={() => handleSeleccionarFiltro('todos')}
                className="text-xs font-semibold text-turquoise hover:underline"
              >
                Ver todas las reservas
              </button>
            )}
          </section>
        ) : (
          <div className="flex flex-col gap-3">
            {reservas.map((reserva) => {
              const esPendiente =
                reserva.estado === ESTADOS_RESERVA.PENDIENTE
              const estaProcesando = procesandoId === reserva.id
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

                  <div className="mt-3 flex flex-col gap-1.5 rounded-card bg-bg p-3 text-xs text-navy">
                    <div className="flex items-center gap-1.5 font-medium">
                      <User className="h-3.5 w-3.5 shrink-0 text-turquoise" />
                      <span>
                        Turista: {reserva.nombreUsuario || 'Sin nombre'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-turquoise" />
                        <span>{formatearFechaReserva(reserva.fechaViaje)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 shrink-0 text-turquoise" />
                        <span>{personasTexto}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div>
                      <span className="block text-[11px] text-muted">
                        Total
                      </span>
                      <span className="text-base font-bold text-navy">
                        {formatearPrecio(reserva.total)}
                      </span>
                    </div>

                    {esPendiente && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCambiarEstado(
                              reserva,
                              ESTADOS_RESERVA.RECHAZADA,
                            )
                          }
                          disabled={estaProcesando}
                          className="inline-flex items-center gap-1 rounded-pill bg-error/10 px-3.5 py-2 text-xs font-semibold text-error transition hover:bg-error/20 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {estaProcesando ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <X className="h-3.5 w-3.5" />
                          )}
                          <span>Rechazar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleCambiarEstado(
                              reserva,
                              ESTADOS_RESERVA.CONFIRMADA,
                            )
                          }
                          disabled={estaProcesando}
                          className="inline-flex items-center gap-1 rounded-pill bg-success px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {estaProcesando ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          <span>Confirmar</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      <BottomNav role="admin" />
    </div>
  )
}
