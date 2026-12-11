import {
  AlertCircle,
  CalendarDays,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FormField from '../../components/FormField'
import Loader from '../../components/Loader'
import PackageImage from '../../components/PackageImage'
import TopBar from '../../components/TopBar'
import { CATEGORIAS_PAQUETE, validarPaquete } from '../../models/paquete'
import {
  actualizarPaquete,
  crearPaquete,
  obtenerPaquete,
} from '../../services/paquetesService'

const ESTADO_INICIAL = {
  titulo: '',
  destino: '',
  categoria: 'cultural',
  precio: '',
  duracionDias: '1',
  descripcion: '',
  itinerario: [''],
  imagenUrl: '',
  activo: true,
}

export default function AdminPackageFormScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const esEdicion = Boolean(id)

  const [formulario, setFormulario] = useState(ESTADO_INICIAL)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [cargandoInicial, setCargandoInicial] = useState(esEdicion)
  const [noEncontrado, setNoEncontrado] = useState(false)
  const [guardando, setGuardando] = useState(false)

  const cargarPaquete = useCallback(async () => {
    if (!id) return
    setCargandoInicial(true)
    setErrorGeneral('')
    setNoEncontrado(false)

    try {
      const paquete = await obtenerPaquete(id)
      if (!paquete) {
        setNoEncontrado(true)
        return
      }
      setFormulario({
        titulo: paquete.titulo,
        destino: paquete.destino,
        categoria: paquete.categoria,
        precio: String(paquete.precio),
        duracionDias: String(paquete.duracionDias),
        descripcion: paquete.descripcion,
        itinerario: paquete.itinerario.length > 0 ? paquete.itinerario : [''],
        imagenUrl: paquete.imagenUrl,
        activo: paquete.activo,
      })
    } catch (err) {
      setErrorGeneral(err.message || 'No se pudo cargar el paquete.')
    } finally {
      setCargandoInicial(false)
    }
  }, [id])

  useEffect(() => {
    if (!esEdicion || !id) return
    let cancelado = false

    obtenerPaquete(id)
      .then((paquete) => {
        if (cancelado) return
        if (!paquete) {
          setNoEncontrado(true)
          return
        }
        setFormulario({
          titulo: paquete.titulo,
          destino: paquete.destino,
          categoria: paquete.categoria,
          precio: String(paquete.precio),
          duracionDias: String(paquete.duracionDias),
          descripcion: paquete.descripcion,
          itinerario: paquete.itinerario.length > 0 ? paquete.itinerario : [''],
          imagenUrl: paquete.imagenUrl,
          activo: paquete.activo,
        })
      })
      .catch((err) => {
        if (!cancelado) {
          setErrorGeneral(err.message || 'No se pudo cargar el paquete.')
        }
      })
      .finally(() => {
        if (!cancelado) setCargandoInicial(false)
      })

    return () => {
      cancelado = true
    }
  }, [esEdicion, id])

  const actualizarCampo = (campo, valor) => {
    setFormulario((prev) => ({ ...prev, [campo]: valor }))
    if (errores[campo]) {
      setErrores((prev) => ({ ...prev, [campo]: '' }))
    }
    if (errorGeneral) {
      setErrorGeneral('')
    }
  }

  const actualizarDiaItinerario = (indice, valor) => {
    setFormulario((prev) => {
      const siguiente = [...prev.itinerario]
      siguiente[indice] = valor
      return { ...prev, itinerario: siguiente }
    })
    if (errores.itinerario) {
      setErrores((prev) => ({ ...prev, itinerario: '' }))
    }
    if (errorGeneral) setErrorGeneral('')
  }

  const agregarDiaItinerario = () => {
    setFormulario((prev) => ({
      ...prev,
      itinerario: [...prev.itinerario, ''],
    }))
    if (errores.itinerario) {
      setErrores((prev) => ({ ...prev, itinerario: '' }))
    }
  }

  const quitarDiaItinerario = (indice) => {
    setFormulario((prev) => {
      if (prev.itinerario.length <= 1) return prev
      return {
        ...prev,
        itinerario: prev.itinerario.filter((_, idx) => idx !== indice),
      }
    })
    if (errores.itinerario) {
      setErrores((prev) => ({ ...prev, itinerario: '' }))
    }
  }

  const handleSubmit = async (evento) => {
    evento.preventDefault()
    setErrorGeneral('')

    const validacion = validarPaquete(formulario)
    if (!validacion.valido) {
      setErrores(validacion.errores)
      return
    }

    setErrores({})
    setGuardando(true)

    try {
      if (esEdicion) {
        await actualizarPaquete(id, formulario)
      } else {
        await crearPaquete(formulario)
      }

      navigate('/admin/paquetes', {
        replace: true,
        state: {
          mensaje: esEdicion
            ? 'Paquete actualizado correctamente.'
            : 'Paquete creado correctamente.',
        },
      })
    } catch (err) {
      setErrorGeneral(err.message || 'No se pudo guardar el paquete.')
    } finally {
      setGuardando(false)
    }
  }

  if (cargandoInicial) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar
          title="Editar paquete"
          showBack
          backTo="/admin/paquetes"
        />
        <Loader mensaje="Cargando datos del paquete..." />
      </div>
    )
  }

  if (noEncontrado) {
    return (
      <div className="min-h-screen bg-bg">
        <TopBar
          title="Paquete no encontrado"
          showBack
          backTo="/admin/paquetes"
        />
        <main className="p-4">
          <section className="flex flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm">
            <AlertCircle className="h-9 w-9 text-muted" />
            <h2 className="font-display text-lg font-bold text-navy">
              No se encontró el paquete
            </h2>
            <p className="text-sm text-muted">
              El paquete que intentas editar no existe o fue eliminado.
            </p>
            <Link
              to="/admin/paquetes"
              className="rounded-pill bg-turquoise px-5 py-2.5 text-sm font-semibold text-white"
            >
              Volver al listado
            </Link>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg pb-10">
      <TopBar
        title={esEdicion ? 'Editar paquete' : 'Nuevo paquete'}
        showBack
        backTo="/admin/paquetes"
      />

      <main className="p-4">
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <h2 className="font-display text-xl font-bold text-navy">
            {esEdicion ? 'Editar paquete turístico' : 'Crear nuevo paquete'}
          </h2>
          <p className="mt-1 text-xs text-muted">
            Completa la información del paquete. Los campos con * son
            obligatorios.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-5 flex flex-col gap-4"
          >
            {errorGeneral && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-card border border-error/30 bg-error/10 p-3 text-xs font-medium text-error"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorGeneral}</span>
                </div>
                {esEdicion && !formulario.titulo && (
                  <button
                    type="button"
                    onClick={cargarPaquete}
                    className="inline-flex items-center gap-1 self-start font-semibold underline"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reintentar carga
                  </button>
                )}
              </div>
            )}

            <FormField
              id="titulo"
              label="Título del paquete"
              type="text"
              value={formulario.titulo}
              onChange={(e) => actualizarCampo('titulo', e.target.value)}
              placeholder="Ej. Machu Picchu Clásico"
              maxLength={120}
              error={errores.titulo}
              disabled={guardando}
              required
            />

            <FormField
              id="destino"
              label="Destino"
              type="text"
              value={formulario.destino}
              onChange={(e) => actualizarCampo('destino', e.target.value)}
              placeholder="Ej. Cusco"
              icon={MapPin}
              maxLength={80}
              error={errores.destino}
              disabled={guardando}
              required
            />

            {/* Categoría */}
            <div className="flex flex-col gap-1.5 text-left">
              <label
                htmlFor="categoria"
                className="text-sm font-semibold text-navy"
              >
                Categoría<span className="ml-0.5 text-error">*</span>
              </label>
              <select
                id="categoria"
                name="categoria"
                value={formulario.categoria}
                onChange={(e) => actualizarCampo('categoria', e.target.value)}
                disabled={guardando}
                aria-invalid={Boolean(errores.categoria)}
                aria-describedby={
                  errores.categoria ? 'categoria-error' : undefined
                }
                className={`w-full rounded-card border bg-surface px-3.5 py-2.5 text-sm text-navy transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
                  errores.categoria
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-slate-200 focus:border-turquoise focus:ring-turquoise/20'
                }`}
              >
                {CATEGORIAS_PAQUETE.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.etiqueta}
                  </option>
                ))}
              </select>
              {errores.categoria && (
                <p
                  id="categoria-error"
                  role="alert"
                  className="text-xs font-medium text-error"
                >
                  {errores.categoria}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                id="precio"
                label="Precio (S/)"
                type="number"
                inputMode="decimal"
                value={formulario.precio}
                onChange={(e) => actualizarCampo('precio', e.target.value)}
                placeholder="Ej. 450"
                error={errores.precio}
                disabled={guardando}
                required
              />

              <FormField
                id="duracionDias"
                label="Duración (días)"
                type="number"
                inputMode="numeric"
                value={formulario.duracionDias}
                onChange={(e) =>
                  actualizarCampo('duracionDias', e.target.value)
                }
                placeholder="Ej. 3"
                error={errores.duracionDias}
                disabled={guardando}
                required
              />
            </div>

            <FormField
              id="imagenUrl"
              label="Ruta o URL de imagen"
              type="text"
              value={formulario.imagenUrl}
              onChange={(e) => actualizarCampo('imagenUrl', e.target.value)}
              placeholder="/img/paquetes/machu-picchu.svg"
              icon={ImageIcon}
              helperText="Opcional. Ruta en /img/paquetes/... o URL https://..."
              error={errores.imagenUrl}
              disabled={guardando}
            />

            {formulario.imagenUrl.trim() && !errores.imagenUrl && (
              <div className="overflow-hidden rounded-card border border-slate-200">
                <PackageImage
                  src={formulario.imagenUrl}
                  alt={formulario.titulo || 'Vista previa'}
                  destino={formulario.destino}
                  className="h-32 w-full"
                />
              </div>
            )}

            {/* Descripción */}
            <div className="flex flex-col gap-1.5 text-left">
              <label
                htmlFor="descripcion"
                className="text-sm font-semibold text-navy"
              >
                Descripción general<span className="ml-0.5 text-error">*</span>
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                rows={4}
                value={formulario.descripcion}
                onChange={(e) => actualizarCampo('descripcion', e.target.value)}
                placeholder="Describe qué incluye el paquete y los principales atractivos..."
                maxLength={1500}
                disabled={guardando}
                aria-invalid={Boolean(errores.descripcion)}
                aria-describedby={
                  errores.descripcion ? 'descripcion-error' : undefined
                }
                className={`w-full rounded-card border bg-surface p-3.5 text-sm text-navy placeholder:text-muted/70 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
                  errores.descripcion
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-slate-200 focus:border-turquoise focus:ring-turquoise/20'
                }`}
              />
              {errores.descripcion && (
                <p
                  id="descripcion-error"
                  role="alert"
                  className="text-xs font-medium text-error"
                >
                  {errores.descripcion}
                </p>
              )}
            </div>

            {/* Itinerario por días */}
            <div className="flex flex-col gap-2 text-left">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-sm font-semibold text-navy">
                  <CalendarDays className="h-4 w-4 text-turquoise" />
                  <span>
                    Itinerario por día<span className="ml-0.5 text-error">*</span>
                  </span>
                </label>

                <button
                  type="button"
                  onClick={agregarDiaItinerario}
                  disabled={guardando}
                  className="inline-flex items-center gap-1 rounded-pill bg-turquoise/10 px-3 py-1 text-xs font-semibold text-turquoise transition hover:bg-turquoise/20 disabled:opacity-60"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Agregar día</span>
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {formulario.itinerario.map((actividad, indice) => (
                  <div
                    key={indice}
                    className="rounded-card border border-slate-200 bg-bg p-3"
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-bold text-navy">
                        Día {indice + 1}
                      </span>
                      {formulario.itinerario.length > 1 && (
                        <button
                          type="button"
                          onClick={() => quitarDiaItinerario(indice)}
                          disabled={guardando}
                          aria-label={`Eliminar día ${indice + 1}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={2}
                      value={actividad}
                      onChange={(e) =>
                        actualizarDiaItinerario(indice, e.target.value)
                      }
                      placeholder={`Actividades del día ${indice + 1}...`}
                      disabled={guardando}
                      className="w-full rounded-card border border-slate-200 bg-surface p-2.5 text-sm text-navy placeholder:text-muted/70 focus:border-turquoise focus:outline-none focus:ring-2 focus:ring-turquoise/20 disabled:bg-slate-100"
                    />
                  </div>
                ))}
              </div>

              {errores.itinerario && (
                <p role="alert" className="text-xs font-medium text-error">
                  {errores.itinerario}
                </p>
              )}
            </div>

            {/* Estado activo */}
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-card border border-slate-200 bg-bg px-4 py-3">
              <div>
                <span className="block text-sm font-semibold text-navy">
                  Paquete activo
                </span>
                <span className="text-xs text-muted">
                  Visible en el catálogo de turistas.
                </span>
              </div>
              <input
                type="checkbox"
                checked={formulario.activo}
                onChange={(e) => actualizarCampo('activo', e.target.checked)}
                disabled={guardando}
                className="h-5 w-5 accent-turquoise"
              />
            </label>

            <div className="mt-2 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={guardando}
                className="flex w-full items-center justify-center gap-2 rounded-pill bg-sunset px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {guardando
                    ? 'Guardando paquete...'
                    : esEdicion
                      ? 'Guardar cambios'
                      : 'Crear paquete'}
                </span>
              </button>

              <Link
                to="/admin/paquetes"
                className="flex w-full items-center justify-center rounded-pill border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-bg"
              >
                Cancelar
              </Link>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}
