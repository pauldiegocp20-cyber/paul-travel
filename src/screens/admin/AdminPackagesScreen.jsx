import {
  AlertCircle,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import BottomNav from '../../components/BottomNav'
import Loader from '../../components/Loader'
import PackageImage from '../../components/PackageImage'
import TopBar from '../../components/TopBar'
import { useAuth } from '../../context/AuthContext'
import { etiquetaCategoria, formatearPrecio } from '../../models/paquete'
import { ROLES } from '../../models/usuario'
import {
  actualizarPaquete,
  eliminarPaquete,
  listarTodos,
} from '../../services/paquetesService'
import { cargarPaquetesIniciales } from '../../services/seedService'

export default function AdminPackagesScreen() {
  const { rol } = useAuth()
  const location = useLocation()

  const [paquetes, setPaquetes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensajeExito, setMensajeExito] = useState(
    location.state?.mensaje || '',
  )

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [cargandoSeed, setCargandoSeed] = useState(false)
  const [procesandoId, setProcesandoId] = useState('')
  const [paqueteAEliminar, setPaqueteAEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  const esAdmin = rol === ROLES.ADMIN

  const cargarListado = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const lista = await listarTodos()
      setPaquetes(lista)
    } catch (err) {
      setError(err.message || 'No se pudo cargar el catálogo de paquetes.')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    let cancelado = false
    listarTodos()
      .then((lista) => {
        if (!cancelado) setPaquetes(lista)
      })
      .catch((err) => {
        if (!cancelado) {
          setError(err.message || 'No se pudo cargar el catálogo de paquetes.')
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  const conteos = useMemo(() => {
    const activos = paquetes.filter((p) => p.activo).length
    return {
      total: paquetes.length,
      activos,
      inactivos: paquetes.length - activos,
    }
  }, [paquetes])

  const paquetesFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return paquetes.filter((paquete) => {
      if (filtroEstado === 'activos' && !paquete.activo) return false
      if (filtroEstado === 'inactivos' && paquete.activo) return false

      if (termino) {
        const coincide =
          paquete.titulo.toLowerCase().includes(termino) ||
          paquete.destino.toLowerCase().includes(termino)
        if (!coincide) return false
      }

      return true
    })
  }, [paquetes, busqueda, filtroEstado])

  const handleCargarIniciales = async () => {
    if (!esAdmin) return
    setError('')
    setMensajeExito('')
    setCargandoSeed(true)

    try {
      const resultado = await cargarPaquetesIniciales()
      if (resultado.insertados === 0) {
        setMensajeExito('Los 6 paquetes iniciales ya estaban registrados.')
      } else if (resultado.omitidos > 0) {
        setMensajeExito(
          `Se cargaron ${resultado.insertados} paquetes nuevos (${resultado.omitidos} ya existían).`,
        )
      } else {
        setMensajeExito(
          `Se cargaron los ${resultado.insertados} paquetes iniciales correctamente.`,
        )
      }
      await cargarListado()
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los paquetes iniciales.')
    } finally {
      setCargandoSeed(false)
    }
  }

  const handleAlternarActivo = async (paquete) => {
    setError('')
    setMensajeExito('')
    setProcesandoId(paquete.id)

    try {
      const actualizado = await actualizarPaquete(paquete.id, {
        activo: !paquete.activo,
      })
      setPaquetes((prev) =>
        prev.map((item) =>
          item.id === paquete.id
            ? (actualizado ?? { ...item, activo: !paquete.activo })
            : item,
        ),
      )
      setMensajeExito(
        `El paquete "${paquete.titulo}" fue ${
          !paquete.activo ? 'activado' : 'desactivado'
        }.`,
      )
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el estado del paquete.')
    } finally {
      setProcesandoId('')
    }
  }

  const handleConfirmarEliminar = async () => {
    if (!paqueteAEliminar) return
    setError('')
    setMensajeExito('')
    setEliminando(true)

    try {
      await eliminarPaquete(paqueteAEliminar.id)
      setPaquetes((prev) =>
        prev.filter((item) => item.id !== paqueteAEliminar.id),
      )
      setMensajeExito(
        `El paquete "${paqueteAEliminar.titulo}" fue eliminado.`,
      )
      setPaqueteAEliminar(null)
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el paquete.')
    } finally {
      setEliminando(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg pb-24">
      <TopBar title="Gestión de paquetes" showLogo />

      <main className="flex flex-col gap-4 p-4">
        {/* Cabecera y acciones principales */}
        <section className="rounded-card bg-surface p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-navy">
                Catálogo de paquetes
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {conteos.total} en total · {conteos.activos} activos ·{' '}
                {conteos.inactivos} inactivos
              </p>
            </div>

            <Link
              to="/admin/paquetes/nuevo"
              className="inline-flex items-center gap-1.5 rounded-pill bg-sunset px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              <span>Nuevo paquete</span>
            </Link>
          </div>

          {esAdmin && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <span className="text-xs text-muted">
                Carga rápida de los 6 destinos base de demostración.
              </span>
              <button
                type="button"
                onClick={handleCargarIniciales}
                disabled={cargandoSeed || cargando}
                className="inline-flex items-center gap-1.5 rounded-pill border border-turquoise/30 bg-turquoise/10 px-3.5 py-1.5 text-xs font-semibold text-turquoise transition hover:bg-turquoise/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cargandoSeed ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Database className="h-3.5 w-3.5" />
                )}
                <span>
                  {cargandoSeed
                    ? 'Cargando iniciales...'
                    : 'Cargar paquetes iniciales'}
                </span>
              </button>
            </div>
          )}

          {/* Buscador y filtro por estado */}
          <div className="mt-4 flex flex-col gap-3">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por título o destino..."
                aria-label="Buscar paquetes en administración"
                className="w-full rounded-pill border border-slate-200 bg-bg py-2 pl-10 pr-4 text-sm text-navy placeholder:text-muted/70 focus:border-turquoise focus:bg-surface focus:outline-none focus:ring-2 focus:ring-turquoise/20"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'todos', etiqueta: `Todos (${conteos.total})` },
                { id: 'activos', etiqueta: `Activos (${conteos.activos})` },
                {
                  id: 'inactivos',
                  etiqueta: `Inactivos (${conteos.inactivos})`,
                },
              ].map((opcion) => (
                <button
                  key={opcion.id}
                  type="button"
                  onClick={() => setFiltroEstado(opcion.id)}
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
          </div>
        </section>

        {/* Alertas */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-card border border-error/30 bg-error/10 p-3 text-xs font-medium text-error"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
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

        {/* Listado */}
        {cargando ? (
          <Loader mensaje="Cargando catálogo..." />
        ) : paquetes.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-8 text-center shadow-sm">
            <Package className="h-10 w-10 text-turquoise/70" />
            <div>
              <h3 className="font-display text-base font-bold text-navy">
                No hay paquetes registrados
              </h3>
              <p className="mt-1 text-xs text-muted">
                Crea un paquete nuevo o carga los 6 paquetes iniciales de
                demostración.
              </p>
            </div>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              <Link
                to="/admin/paquetes/nuevo"
                className="rounded-pill bg-sunset px-4 py-2 text-xs font-semibold text-white"
              >
                Crear paquete
              </Link>
              {esAdmin && (
                <button
                  type="button"
                  onClick={handleCargarIniciales}
                  disabled={cargandoSeed}
                  className="rounded-pill bg-turquoise px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  Cargar iniciales
                </button>
              )}
            </div>
          </section>
        ) : paquetesFiltrados.length === 0 ? (
          <section className="flex flex-col items-center gap-2 rounded-card bg-surface p-6 text-center shadow-sm">
            <p className="text-sm font-medium text-navy">
              No hay paquetes que coincidan con el filtro.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusqueda('')
                setFiltroEstado('todos')
              }}
              className="text-xs font-semibold text-turquoise hover:underline"
            >
              Ver todos los paquetes
            </button>
          </section>
        ) : (
          <div className="flex flex-col gap-3">
            {paquetesFiltrados.map((paquete) => {
              const estaProcesando = procesandoId === paquete.id
              const diasTexto =
                paquete.duracionDias === 1
                  ? '1 día'
                  : `${paquete.duracionDias} días`

              return (
                <article
                  key={paquete.id}
                  className="rounded-card border border-slate-100 bg-surface p-4 shadow-sm"
                >
                  <div className="flex gap-3">
                    <PackageImage
                      src={paquete.imagenUrl}
                      alt={paquete.titulo}
                      destino={paquete.destino}
                      className="h-20 w-20 shrink-0 rounded-card"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate font-display text-base font-bold text-navy">
                          {paquete.titulo}
                        </h3>
                        <span
                          className={`shrink-0 rounded-pill px-2.5 py-0.5 text-[11px] font-semibold ${
                            paquete.activo
                              ? 'bg-success/15 text-success'
                              : 'bg-slate-200 text-muted'
                          }`}
                        >
                          {paquete.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-turquoise" />
                          {paquete.destino}
                        </span>
                        <span>{etiquetaCategoria(paquete.categoria)}</span>
                        <span>{diasTexto}</span>
                      </div>

                      <p className="mt-1.5 text-sm font-bold text-navy">
                        {formatearPrecio(paquete.precio)}
                        <span className="ml-1 text-xs font-normal text-muted">
                          / persona
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => handleAlternarActivo(paquete)}
                      disabled={estaProcesando}
                      className="inline-flex items-center gap-1.5 rounded-pill border border-slate-200 bg-bg px-3 py-1.5 text-xs font-semibold text-navy transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {estaProcesando ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : paquete.activo ? (
                        <EyeOff className="h-3.5 w-3.5 text-muted" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 text-success" />
                      )}
                      <span>{paquete.activo ? 'Desactivar' : 'Activar'}</span>
                    </button>

                    <Link
                      to={`/admin/paquetes/${paquete.id}`}
                      className="inline-flex items-center gap-1.5 rounded-pill bg-turquoise/10 px-3 py-1.5 text-xs font-semibold text-turquoise transition hover:bg-turquoise/20"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setPaqueteAEliminar(paquete)}
                      disabled={estaProcesando}
                      className="inline-flex items-center gap-1.5 rounded-pill bg-error/10 px-3 py-1.5 text-xs font-semibold text-error transition hover:bg-error/20 disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {!cargando && error && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={cargarListado}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-turquoise hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Recargar lista</span>
            </button>
          </div>
        )}
      </main>

      {/* Modal de confirmación para eliminar */}
      {paqueteAEliminar && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-eliminar-titulo"
          className="fixed inset-0 z-30 flex items-center justify-center bg-navy/50 px-4"
        >
          <div className="w-full max-w-sm rounded-card bg-surface p-5 shadow-lg">
            <h3
              id="modal-eliminar-titulo"
              className="font-display text-lg font-bold text-navy"
            >
              ¿Eliminar paquete?
            </h3>
            <p className="mt-2 text-sm text-muted">
              Vas a eliminar{' '}
              <span className="font-semibold text-navy">
                {paqueteAEliminar.titulo}
              </span>
              . Esta acción no se puede deshacer.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPaqueteAEliminar(null)}
                disabled={eliminando}
                className="rounded-pill border border-slate-200 px-4 py-2 text-xs font-semibold text-navy hover:bg-bg disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmarEliminar}
                disabled={eliminando}
                className="inline-flex items-center gap-1.5 rounded-pill bg-error px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {eliminando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{eliminando ? 'Eliminando...' : 'Sí, eliminar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav role="admin" />
    </div>
  )
}
