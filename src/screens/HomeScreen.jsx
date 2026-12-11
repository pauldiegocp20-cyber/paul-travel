import {
  AlertCircle,
  Compass,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import BottomNav from '../components/BottomNav'
import Loader from '../components/Loader'
import PackageCard from '../components/PackageCard'
import TopBar from '../components/TopBar'
import { CATEGORIAS_PAQUETE, RANGOS_PRECIO } from '../models/paquete'
import { listarActivos } from '../services/paquetesService'

function normalizarTexto(texto) {
  return String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export default function HomeScreen() {
  const [paquetes, setPaquetes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas')
  const [rangoPrecioId, setRangoPrecioId] = useState('todos')

  const cargarPaquetes = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const lista = await listarActivos()
      setPaquetes(lista)
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los paquetes turísticos.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    let cancelado = false
    listarActivos()
      .then((lista) => {
        if (!cancelado) setPaquetes(lista)
      })
      .catch((err) => {
        if (!cancelado) {
          setError(err.message || 'No se pudieron cargar los paquetes turísticos.')
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  const hayFiltrosActivos =
    busqueda.trim() !== '' ||
    categoriaSeleccionada !== 'todas' ||
    rangoPrecioId !== 'todos'

  const paquetesFiltrados = useMemo(() => {
    const termino = normalizarTexto(busqueda.trim())
    const rangoActual =
      RANGOS_PRECIO.find((item) => item.id === rangoPrecioId) ?? RANGOS_PRECIO[0]

    return paquetes.filter((paquete) => {
      if (
        categoriaSeleccionada !== 'todas' &&
        paquete.categoria !== categoriaSeleccionada
      ) {
        return false
      }

      if (paquete.precio < rangoActual.min || paquete.precio > rangoActual.max) {
        return false
      }

      if (termino) {
        const coincide =
          normalizarTexto(paquete.titulo).includes(termino) ||
          normalizarTexto(paquete.destino).includes(termino) ||
          normalizarTexto(paquete.descripcion).includes(termino)
        if (!coincide) return false
      }

      return true
    })
  }, [paquetes, busqueda, categoriaSeleccionada, rangoPrecioId])

  const limpiarFiltros = () => {
    setBusqueda('')
    setCategoriaSeleccionada('todas')
    setRangoPrecioId('todos')
  }

  return (
    <div className="min-h-screen bg-bg pb-24">
      <TopBar title="Paul Travel" showLogo />

      <main className="flex flex-col gap-4 p-4">
        {/* Encabezado y búsqueda */}
        <section className="rounded-card bg-surface p-4 shadow-sm">
          <h2 className="font-display text-xl font-bold text-navy">
            Explora el Perú con nosotros
          </h2>
          <p className="mt-1 text-xs text-muted">
            Encuentra tu próximo viaje en el sur andino y otros destinos.
          </p>

          <div className="relative mt-3">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por destino o paquete..."
              aria-label="Buscar paquetes turísticos"
              className="w-full rounded-pill border border-slate-200 bg-bg py-2.5 pl-10 pr-10 text-sm text-navy placeholder:text-muted/70 focus:border-turquoise focus:bg-surface focus:outline-none focus:ring-2 focus:ring-turquoise/20"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-navy"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filtro por categoría */}
          <div className="mt-4">
            <span className="mb-2 block text-xs font-semibold text-navy">
              Categoría
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategoriaSeleccionada('todas')}
                className={`rounded-pill px-3 py-1.5 text-xs font-semibold transition ${
                  categoriaSeleccionada === 'todas'
                    ? 'bg-navy text-white'
                    : 'bg-bg text-muted hover:text-navy'
                }`}
              >
                Todas
              </button>
              {CATEGORIAS_PAQUETE.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoriaSeleccionada(cat.id)}
                  className={`rounded-pill px-3 py-1.5 text-xs font-semibold transition ${
                    categoriaSeleccionada === cat.id
                      ? 'bg-turquoise text-white'
                      : 'bg-bg text-muted hover:text-navy'
                  }`}
                >
                  {cat.etiqueta}
                </button>
              ))}
            </div>
          </div>

          {/* Filtro por rango de precio */}
          <div className="mt-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-navy">
              <SlidersHorizontal className="h-3.5 w-3.5 text-turquoise" />
              <span>Rango de precio</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {RANGOS_PRECIO.map((rango) => (
                <button
                  key={rango.id}
                  type="button"
                  onClick={() => setRangoPrecioId(rango.id)}
                  className={`rounded-pill px-3 py-1.5 text-xs font-semibold transition ${
                    rangoPrecioId === rango.id
                      ? 'bg-sunset text-white'
                      : 'bg-bg text-muted hover:text-navy'
                  }`}
                >
                  {rango.etiqueta}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Resultados */}
        {cargando ? (
          <Loader mensaje="Cargando paquetes turísticos..." />
        ) : error ? (
          <section
            role="alert"
            className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm"
          >
            <AlertCircle className="h-8 w-8 text-error" />
            <p className="text-sm font-medium text-error">{error}</p>
            <button
              type="button"
              onClick={cargarPaquetes}
              className="inline-flex items-center gap-2 rounded-pill bg-turquoise px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reintentar</span>
            </button>
          </section>
        ) : paquetes.length === 0 ? (
          <section className="flex flex-col items-center gap-2 rounded-card bg-surface p-8 text-center shadow-sm">
            <Compass className="h-10 w-10 text-turquoise/70" />
            <h3 className="font-display text-base font-bold text-navy">
              Aún no hay paquetes disponibles
            </h3>
            <p className="text-xs text-muted">
              Pronto publicaremos nuevos destinos para ti.
            </p>
          </section>
        ) : paquetesFiltrados.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-8 text-center shadow-sm">
            <Search className="h-9 w-9 text-muted/60" />
            <div>
              <h3 className="font-display text-base font-bold text-navy">
                Sin coincidencias
              </h3>
              <p className="mt-1 text-xs text-muted">
                No encontramos paquetes con los filtros seleccionados.
              </p>
            </div>
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={limpiarFiltros}
                className="rounded-pill bg-turquoise px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                Limpiar filtros
              </button>
            )}
          </section>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-medium text-muted">
                {paquetesFiltrados.length === 1
                  ? '1 paquete disponible'
                  : `${paquetesFiltrados.length} paquetes disponibles`}
              </p>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="text-xs font-semibold text-turquoise hover:underline"
                >
                  Limpiar filtros
                </button>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {paquetesFiltrados.map((paquete) => (
                <PackageCard key={paquete.id} paquete={paquete} />
              ))}
            </div>
          </>
        )}
      </main>

      <BottomNav role="turista" />
    </div>
  )
}
