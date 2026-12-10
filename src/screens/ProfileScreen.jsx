import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Shield,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import FormField from '../components/FormField'
import TopBar from '../components/TopBar'
import { useAuth } from '../context/AuthContext'
import { ROLES, validarPerfil } from '../models/usuario'
import { cerrarSesion } from '../services/authService'
import { actualizarPerfil } from '../services/usuariosService'

export default function ProfileScreen() {
  const { usuario, rol, establecerUsuario } = useAuth()
  const navigate = useNavigate()

  const [nombreEditado, setNombreEditado] = useState(null)
  const [telefonoEditado, setTelefonoEditado] = useState(null)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [cerrando, setCerrando] = useState(false)

  const nombre = nombreEditado ?? usuario?.nombre ?? ''
  const telefono = telefonoEditado ?? usuario?.telefono ?? ''

  const limpiarMensajes = (campo) => {
    if (campo && errores[campo]) {
      setErrores((prev) => ({ ...prev, [campo]: '' }))
    }
    if (errorGeneral) setErrorGeneral('')
    if (mensajeExito) setMensajeExito('')
  }

  const handleGuardar = async (evento) => {
    evento.preventDefault()
    setErrorGeneral('')
    setMensajeExito('')

    const validacion = validarPerfil({ nombre, telefono })
    if (!validacion.valido) {
      setErrores(validacion.errores)
      return
    }

    setErrores({})
    setGuardando(true)

    try {
      const actualizado = await actualizarPerfil(usuario.uid, {
        nombre,
        telefono,
      })
      if (actualizado) {
        establecerUsuario(actualizado)
      }
      setNombreEditado(null)
      setTelefonoEditado(null)
      setMensajeExito('Perfil actualizado correctamente.')
    } catch (error) {
      setErrorGeneral(error.message || 'No se pudieron guardar los cambios.')
    } finally {
      setGuardando(false)
    }
  }

  const handleLogout = async () => {
    setErrorGeneral('')
    setCerrando(true)

    try {
      await cerrarSesion()
      establecerUsuario(null)
      navigate('/login', { replace: true })
    } catch (error) {
      setErrorGeneral(error.message || 'No se pudo cerrar la sesión.')
      setCerrando(false)
    }
  }

  const etiquetaRol = rol === ROLES.ADMIN ? 'Administrador' : 'Turista'
  const iniciales = (usuario?.nombre || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="min-h-screen bg-bg pb-24">
      <TopBar title="Mi perfil" />
      <main className="flex flex-col gap-4 p-4">
        <section className="flex items-center gap-4 rounded-card bg-surface p-5 shadow-sm">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy font-display text-lg font-bold text-white">
            {iniciales || 'PT'}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-bold text-navy">
              {usuario?.nombre || 'Usuario'}
            </h2>
            <p className="truncate text-xs text-muted">{usuario?.correo}</p>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-pill bg-turquoise/10 px-2.5 py-0.5 text-xs font-semibold text-turquoise">
              <Shield className="h-3 w-3" />
              {etiquetaRol}
            </span>
          </div>
        </section>

        <section className="rounded-card bg-surface p-5 shadow-sm">
          <h3 className="font-display text-base font-bold text-navy">
            Datos personales
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Actualiza tu nombre y teléfono de contacto.
          </p>

          <form onSubmit={handleGuardar} noValidate className="mt-4 flex flex-col gap-4">
            {errorGeneral && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-card border border-error/30 bg-error/10 p-3 text-xs font-medium text-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorGeneral}</span>
              </div>
            )}

            {mensajeExito && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-card border border-success/30 bg-success/10 p-3 text-xs font-medium text-success"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{mensajeExito}</span>
              </div>
            )}

            <FormField
              id="perfil-nombre"
              label="Nombre completo"
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombreEditado(e.target.value)
                limpiarMensajes('nombre')
              }}
              placeholder="Tu nombre completo"
              autoComplete="name"
              icon={User}
              error={errores.nombre}
              disabled={guardando || cerrando}
              required
            />

            <FormField
              id="perfil-correo"
              label="Correo electrónico"
              type="email"
              value={usuario?.correo ?? ''}
              onChange={() => {}}
              icon={Mail}
              helperText="El correo electrónico no puede modificarse."
              disabled
            />

            <FormField
              id="perfil-telefono"
              label="Teléfono"
              type="tel"
              inputMode="tel"
              value={telefono}
              onChange={(e) => {
                setTelefonoEditado(e.target.value)
                limpiarMensajes('telefono')
              }}
              placeholder="Ej. 984 123 456"
              autoComplete="tel"
              icon={Phone}
              helperText="Opcional. Se usará para coordinar tus reservas."
              error={errores.telefono}
              disabled={guardando || cerrando}
            />

            <button
              type="submit"
              disabled={guardando || cerrando}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-pill bg-turquoise px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{guardando ? 'Guardando cambios...' : 'Guardar cambios'}</span>
            </button>
          </form>
        </section>

        <section className="rounded-card bg-surface p-5 shadow-sm">
          <button
            type="button"
            onClick={handleLogout}
            disabled={cerrando || guardando}
            className="flex w-full items-center justify-center gap-2 rounded-pill bg-error px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cerrando ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            <span>{cerrando ? 'Cerrando sesión...' : 'Cerrar sesión'}</span>
          </button>
        </section>
      </main>
      <BottomNav role={rol} />
    </div>
  )
}
