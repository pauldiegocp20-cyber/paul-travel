import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import PackageImage from '../components/PackageImage'
import StatusBadge from '../components/StatusBadge'
import TopBar from '../components/TopBar'
import { useAuth } from '../context/AuthContext'
import { formatearPrecio } from '../models/paquete'
import {
  MAX_PERSONAS_RESERVA,
  MIN_PERSONAS_RESERVA,
  calcularTotalReserva,
  formatearFechaReserva,
  obtenerFechaMinimaReserva,
  validarFechaViaje,
  validarNumPersonas,
  validarReserva,
} from '../models/reserva'
import { obtenerPaquete } from '../services/paquetesService'
import { crearReserva } from '../services/reservasService'

export default function BookingScreen() {
  const { id } = useParams()
  const { usuario } = useAuth()

  const [paquete, setPaquete] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')

  const [fechaViaje, setFechaViaje] = useState('')
  const [numPersonas, setNumPersonas] = useState('1')
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [reservaCreada, setReservaCreada] = useState(null)

  const fechaMinima = obtenerFechaMinimaReserva()

  const cargarPaquete = useCallback(async () => {
    setCargando(true)
    setErrorCarga('')
    try {
      const encontrado = await obtenerPaquete(id)
      setPaquete(encontrado)
    } catch (err) {
      setErrorCarga(err.message || 'No se pudo cargar la información del paquete.')
    } finally {
      setCargando(false)
    }
  }, [id])

  useEffect(() => {
    let cancelado = false
    obtenerPaquete(id)
      .then((encontrado) => {
        if (!cancelado) {
          setPaquete(encontrado)
          setErrorCarga('')
        }
      })
      .catch((err) => {
        if (!cancelado) {
          setErrorCarga(
            err.message || 'No se pudo cargar la información del paquete.',
          )
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [id])

  const personasNumero = Number(numPersonas)
  const personasValidasParaTotal =
    String(numPersonas).trim() !== '' &&
    Number.isInteger(personasNumero) &&
    personasNumero >= MIN_PERSONAS_RESERVA &&
    personasNumero <= MAX_PERSONAS_RESERVA

  const totalEnVivo = paquete
    ? calcularTotalReserva(
        paquete.precio,
        personasValidasParaTotal ? personasNumero : 0,
      )
    : 0

  const handleChangeFecha = (valor) => {
    setFechaViaje(valor)
    if (errores.fechaViaje) {
      setErrores((prev) => ({ ...prev, fechaViaje: '' }))
    }
    if (errorEnvio) setErrorEnvio('')
  }

  const handleChangePersonas = (valor) => {
    setNumPersonas(valor)
    if (errores.numPersonas) {
      setErrores((prev) => ({ ...prev, numPersonas: '' }))
    }
    if (errorEnvio) setErrorEnvio('')
  }

  const ajustarPersonas = (delta) => {
    const base = Number.isInteger(personasNumero) ? personasNumero : 1
    const siguiente = Math.min(
      MAX_PERSONAS_RESERVA,
      Math.max(MIN_PERSONAS_RESERVA, base + delta),
    )
    handleChangePersonas(String(siguiente))
  }

  const handleSubmit = async (evento) => {
    evento.preventDefault()
    setErrorEnvio('')

    const validacion = validarReserva({ fechaViaje, numPersonas })
    if (!validacion.valido) {
      setErrores(validacion.errores)
      return
    }

    setErrores({})
    setEnviando(true)

    try {
      const creada = await crearReserva(
        usuario,
        paquete,
        fechaViaje,
        Number(numPersonas),
      )
      setReservaCreada(creada)
    } catch (err) {
      setErrorEnvio(err.message || 'No se pudo registrar la reserva.')
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar title="Reservar paquete" showBack backTo={`/paquete/${id}`} />
        <Loader mensaje="Cargando datos del paquete..." />
      </div>
    )
  }

  if (errorCarga) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar title="Reservar paquete" showBack backTo={`/paquete/${id}`} />
        <main className="p-4">
          <section
            role="alert"
            className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm"
          >
            <AlertCircle className="h-8 w-8 text-error" />
            <p className="text-sm font-medium text-error">{errorCarga}</p>
            <button
              type="button"
              onClick={cargarPaquete}
              className="inline-flex items-center gap-2 rounded-pill bg-turquoise px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reintentar</span>
            </button>
          </section>
        </main>
      </div>
    )
  }

  if (!paquete || !paquete.activo) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar title="Reservar paquete" showBack backTo="/" />
        <main className="p-4">
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm">
            <AlertCircle className="h-9 w-9 text-muted" />
            <h2 className="font-display text-lg font-bold text-navy">
              Paquete no disponible
            </h2>
            <p className="text-sm text-muted">
              No es posible reservar este paquete porque no existe o fue
              desactivado.
            </p>
            <Link
              to="/"
              className="mt-1 rounded-pill bg-turquoise px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Volver al catálogo
            </Link>
          </section>
        </main>
      </div>
    )
  }

  if (reservaCreada) {
    const personasTexto =
      reservaCreada.numPersonas === 1
        ? '1 persona'
        : `${reservaCreada.numPersonas} personas`

    return (
      <div className="min-h-screen bg-bg">
        <TopBar title="Reserva confirmada" showBack backTo="/" />
        <main className="p-4">
          <section
            role="status"
            className="flex flex-col items-center rounded-card bg-surface p-6 text-center shadow-sm"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h2 className="mt-4 font-display text-xl font-bold text-navy">
              ¡Reserva registrada!
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Tu solicitud fue enviada a Paul Travel y se encuentra pendiente de
              confirmación.
            </p>

            <div className="mt-5 w-full rounded-card border border-slate-100 bg-bg p-4 text-left">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-navy">
                    {reservaCreada.tituloPaquete}
                  </h3>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 text-turquoise" />
                    {reservaCreada.destino}
                  </p>
                </div>
                <StatusBadge estado={reservaCreada.estado} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-3 text-xs">
                <div>
                  <dt className="text-muted">Fecha de viaje</dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    {formatearFechaReserva(reservaCreada.fechaViaje)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Viajeros</dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    {personasTexto}
                  </dd>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t border-slate-200/80 pt-2.5">
                  <dt className="font-semibold text-navy">Total calculado</dt>
                  <dd className="text-base font-bold text-navy">
                    {formatearPrecio(reservaCreada.total)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex w-full flex-col gap-2.5">
              <Link
                to="/mis-reservas"
                className="flex w-full items-center justify-center rounded-pill bg-sunset px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Ver mis reservas
              </Link>
              <Link
                to="/"
                className="flex w-full items-center justify-center rounded-pill border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-bg"
              >
                Explorar más paquetes
              </Link>
            </div>
          </section>
        </main>
      </div>
    )
  }

  const diasTexto =
    paquete.duracionDias === 1 ? '1 día' : `${paquete.duracionDias} días`

  return (
    <div className="min-h-screen bg-bg pb-10">
      <TopBar
        title="Reservar paquete"
        showBack
        backTo={`/paquete/${paquete.id}`}
      />

      <main className="flex flex-col gap-4 p-4">
        {/* Resumen del paquete */}
        <section className="flex gap-3 rounded-card bg-surface p-4 shadow-sm">
          <PackageImage
            src={paquete.imagenUrl}
            alt={paquete.titulo}
            destino={paquete.destino}
            className="h-20 w-20 shrink-0 rounded-card"
          />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-bold text-navy">
              {paquete.titulo}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-turquoise" />
                {paquete.destino}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-turquoise" />
                {diasTexto}
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-navy">
              {formatearPrecio(paquete.precio)}
              <span className="ml-1 text-xs font-normal text-muted">
                por persona
              </span>
            </p>
          </div>
        </section>

        {/* Formulario de reserva */}
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold text-navy">
            Datos de tu reserva
          </h3>
          <p className="mt-1 text-xs text-muted">
            Elige la fecha de viaje y la cantidad de viajeros para calcular el
            total.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 flex flex-col gap-4"
          >
            {errorEnvio && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-card border border-error/30 bg-error/10 p-3 text-xs font-medium text-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorEnvio}</span>
              </div>
            )}

            {/* Fecha de viaje */}
            <div className="flex flex-col gap-1.5 text-left">
              <label
                htmlFor="fechaViaje"
                className="text-sm font-semibold text-navy"
              >
                Fecha de viaje<span className="ml-0.5 text-error">*</span>
              </label>
              <div className="relative">
                <Calendar
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
                <input
                  id="fechaViaje"
                  name="fechaViaje"
                  type="date"
                  min={fechaMinima}
                  value={fechaViaje}
                  onChange={(e) => handleChangeFecha(e.target.value)}
                  onBlur={() => {
                    if (fechaViaje) {
                      const err = validarFechaViaje(fechaViaje)
                      if (err) {
                        setErrores((prev) => ({ ...prev, fechaViaje: err }))
                      }
                    }
                  }}
                  disabled={enviando}
                  aria-invalid={Boolean(errores.fechaViaje)}
                  aria-describedby={
                    errores.fechaViaje ? 'fechaViaje-error' : 'fechaViaje-help'
                  }
                  className={`w-full rounded-card border bg-surface py-2.5 pl-10 pr-3.5 text-sm text-navy transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
                    errores.fechaViaje
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-slate-200 focus:border-turquoise focus:ring-turquoise/20'
                  }`}
                />
              </div>
              {errores.fechaViaje ? (
                <p
                  id="fechaViaje-error"
                  role="alert"
                  className="text-xs font-medium text-error"
                >
                  {errores.fechaViaje}
                </p>
              ) : (
                <p id="fechaViaje-help" className="text-xs text-muted">
                  Debe ser una fecha posterior al día de hoy.
                </p>
              )}
            </div>

            {/* Número de personas */}
            <div className="flex flex-col gap-1.5 text-left">
              <label
                htmlFor="numPersonas"
                className="text-sm font-semibold text-navy"
              >
                Número de personas<span className="ml-0.5 text-error">*</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => ajustarPersonas(-1)}
                  disabled={
                    enviando ||
                    (personasValidasParaTotal &&
                      personasNumero <= MIN_PERSONAS_RESERVA)
                  }
                  aria-label="Disminuir número de personas"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card border border-slate-200 bg-bg text-navy transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <div className="relative flex-1">
                  <Users
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="numPersonas"
                    name="numPersonas"
                    type="number"
                    inputMode="numeric"
                    min={MIN_PERSONAS_RESERVA}
                    max={MAX_PERSONAS_RESERVA}
                    step={1}
                    value={numPersonas}
                    onChange={(e) => handleChangePersonas(e.target.value)}
                    onBlur={() => {
                      const err = validarNumPersonas(numPersonas)
                      if (err) {
                        setErrores((prev) => ({ ...prev, numPersonas: err }))
                      }
                    }}
                    disabled={enviando}
                    aria-invalid={Boolean(errores.numPersonas)}
                    aria-describedby={
                      errores.numPersonas
                        ? 'numPersonas-error'
                        : 'numPersonas-help'
                    }
                    className={`w-full rounded-card border bg-surface py-2.5 pl-10 pr-3.5 text-center text-sm font-semibold text-navy transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
                      errores.numPersonas
                        ? 'border-error focus:border-error focus:ring-error/20'
                        : 'border-slate-200 focus:border-turquoise focus:ring-turquoise/20'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => ajustarPersonas(1)}
                  disabled={
                    enviando ||
                    (personasValidasParaTotal &&
                      personasNumero >= MAX_PERSONAS_RESERVA)
                  }
                  aria-label="Aumentar número de personas"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card border border-slate-200 bg-bg text-navy transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {errores.numPersonas ? (
                <p
                  id="numPersonas-error"
                  role="alert"
                  className="text-xs font-medium text-error"
                >
                  {errores.numPersonas}
                </p>
              ) : (
                <p id="numPersonas-help" className="text-xs text-muted">
                  Mínimo {MIN_PERSONAS_RESERVA} y máximo {MAX_PERSONAS_RESERVA}{' '}
                  personas por reserva.
                </p>
              )}
            </div>

            {/* Cálculo en vivo del total */}
            <div className="rounded-card border border-turquoise/25 bg-bg p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>
                  {formatearPrecio(paquete.precio)} ×{' '}
                  {personasValidasParaTotal
                    ? personasNumero === 1
                      ? '1 persona'
                      : `${personasNumero} personas`
                    : '—'}
                </span>
                <span>Reserva en estado pendiente</span>
              </div>

              <div className="mt-2 flex items-baseline justify-between border-t border-slate-200 pt-2">
                <span className="text-sm font-semibold text-navy">
                  Total estimado
                </span>
                <span className="text-xl font-bold text-navy">
                  {personasValidasParaTotal
                    ? formatearPrecio(totalEnVivo)
                    : 'S/ —'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-pill bg-sunset px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {enviando ? 'Registrando reserva...' : 'Confirmar reserva'}
              </span>
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}
