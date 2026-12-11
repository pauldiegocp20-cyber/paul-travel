import {
  AlertCircle,
  CalendarDays,
  Clock,
  MapPin,
  RefreshCw,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Loader from '../components/Loader'
import PackageImage from '../components/PackageImage'
import TopBar from '../components/TopBar'
import { etiquetaCategoria, formatearPrecio } from '../models/paquete'
import { obtenerPaquete } from '../services/paquetesService'

export default function PackageDetailScreen() {
  const { id } = useParams()

  const [paquete, setPaquete] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargarDetalle = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const encontrado = await obtenerPaquete(id)
      setPaquete(encontrado)
    } catch (err) {
      setError(err.message || 'No se pudo cargar el detalle del paquete.')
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
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelado) {
          setError(err.message || 'No se pudo cargar el detalle del paquete.')
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [id])

  if (cargando) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar title="Detalle del paquete" showBack backTo="/" />
        <Loader mensaje="Cargando información del paquete..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar title="Detalle del paquete" showBack backTo="/" />
        <main className="p-4">
          <section
            role="alert"
            className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm"
          >
            <AlertCircle className="h-8 w-8 text-error" />
            <p className="text-sm font-medium text-error">{error}</p>
            <button
              type="button"
              onClick={cargarDetalle}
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
        <TopBar title="Detalle del paquete" showBack backTo="/" />
        <main className="p-4">
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm">
            <AlertCircle className="h-9 w-9 text-muted" />
            <h2 className="font-display text-lg font-bold text-navy">
              Paquete no disponible
            </h2>
            <p className="text-sm text-muted">
              El paquete que buscas no existe o fue retirado del catálogo.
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

  const diasTexto =
    paquete.duracionDias === 1 ? '1 día' : `${paquete.duracionDias} días`

  return (
    <div className="min-h-screen bg-bg pb-24">
      <TopBar title="Detalle del paquete" showBack backTo="/" />

      <main className="flex flex-col gap-4 p-4">
        {/* Imagen principal e información clave */}
        <section className="overflow-hidden rounded-card bg-surface shadow-sm">
          <div className="relative">
            <PackageImage
              src={paquete.imagenUrl}
              alt={paquete.titulo}
              destino={paquete.destino}
              className="h-56 w-full"
            />
            <span className="absolute left-3 top-3 rounded-pill bg-navy/90 px-3 py-1 text-xs font-semibold text-white">
              {etiquetaCategoria(paquete.categoria)}
            </span>
          </div>

          <div className="p-5">
            <h2 className="font-display text-2xl font-bold leading-tight text-navy">
              {paquete.titulo}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-turquoise" />
                {paquete.destino}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-turquoise" />
                {diasTexto}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1.5 rounded-card bg-bg px-4 py-3">
              <span className="text-xs font-medium text-muted">Precio:</span>
              <span className="text-xl font-bold text-navy">
                {formatearPrecio(paquete.precio)}
              </span>
              <span className="text-xs text-muted">por persona</span>
            </div>

            <div className="mt-4">
              <h3 className="font-display text-base font-bold text-navy">
                Descripción
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {paquete.descripcion}
              </p>
            </div>
          </div>
        </section>

        {/* Itinerario */}
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-turquoise" />
            <h3 className="font-display text-base font-bold text-navy">
              Itinerario del viaje
            </h3>
          </div>

          {paquete.itinerario.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Itinerario sujeto a coordinación con la agencia.
            </p>
          ) : (
            <ol className="mt-4 flex flex-col gap-3">
              {paquete.itinerario.map((actividad, indice) => (
                <li
                  key={`${indice}-${actividad.slice(0, 12)}`}
                  className="flex gap-3 rounded-card border border-slate-100 bg-bg p-3.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-turquoise text-xs font-bold text-white">
                    {indice + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase tracking-wide text-navy">
                      Día {indice + 1}
                    </span>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted">
                      {actividad}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>

      {/* Barra inferior fija con precio y botón Reservar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 mx-auto flex max-w-md items-center justify-between gap-4 border-t border-slate-200 bg-surface px-4 py-3 shadow-sm">
        <div>
          <span className="block text-[11px] font-medium text-muted">
            Por persona
          </span>
          <span className="text-lg font-bold text-navy">
            {formatearPrecio(paquete.precio)}
          </span>
        </div>

        <Link
          to={`/reservar/${paquete.id}`}
          className="rounded-pill bg-sunset px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Reservar
        </Link>
      </div>
    </div>
  )
}
