import { AlertCircle, Loader2, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import Loader from '../components/Loader'
import { useAuth } from '../context/AuthContext'
import { rutaInicioPorRol, validarLogin } from '../models/usuario'
import { iniciarSesion } from '../services/authService'

export default function LoginScreen() {
  const { usuario, rol, cargando, establecerUsuario } = useAuth()
  const navigate = useNavigate()

  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (cargando) {
    return <Loader fullScreen mensaje="Verificando sesión..." />
  }

  if (usuario) {
    return <Navigate to={rutaInicioPorRol(rol)} replace />
  }

  const limpiarErrorCampo = (campo) => {
    if (errores[campo]) {
      setErrores((prev) => ({ ...prev, [campo]: '' }))
    }
    if (errorGeneral) {
      setErrorGeneral('')
    }
  }

  const handleSubmit = async (evento) => {
    evento.preventDefault()
    setErrorGeneral('')

    const validacion = validarLogin({ correo, clave })
    if (!validacion.valido) {
      setErrores(validacion.errores)
      return
    }

    setErrores({})
    setEnviando(true)

    try {
      const perfil = await iniciarSesion(correo, clave)
      establecerUsuario(perfil)
      navigate(rutaInicioPorRol(perfil.rol), { replace: true })
    } catch (error) {
      setErrorGeneral(error.message || 'No se pudo iniciar sesión.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-5 py-8">
      <div className="w-full rounded-card bg-surface p-6 shadow-sm">
        <div className="text-center">
          <img
            src="/img/logo.png"
            alt="Paul Travel"
            className="mx-auto mb-3 h-24 w-24 object-contain"
          />
          <h1 className="font-display text-2xl font-bold text-navy">
            Paul Travel
          </h1>
          <p className="mt-1 text-sm text-muted">
            Inicia sesión para explorar paquetes y gestionar tus reservas.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
          {errorGeneral && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-card border border-error/30 bg-error/10 p-3 text-left text-xs font-medium text-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorGeneral}</span>
            </div>
          )}

          <FormField
            id="correo"
            label="Correo electrónico"
            type="email"
            value={correo}
            onChange={(e) => {
              setCorreo(e.target.value)
              limpiarErrorCampo('correo')
            }}
            placeholder="tu@correo.com"
            autoComplete="email"
            icon={Mail}
            error={errores.correo}
            disabled={enviando}
            required
          />

          <FormField
            id="clave"
            label="Contraseña"
            type="password"
            value={clave}
            onChange={(e) => {
              setClave(e.target.value)
              limpiarErrorCampo('clave')
            }}
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
            icon={Lock}
            error={errores.clave}
            disabled={enviando}
            required
          />

          <button
            type="submit"
            disabled={enviando}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-pill bg-sunset px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{enviando ? 'Iniciando sesión...' : 'Iniciar sesión'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-semibold text-turquoise hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </main>
  )
}
