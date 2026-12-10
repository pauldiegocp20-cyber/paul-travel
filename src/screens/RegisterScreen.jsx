import { AlertCircle, Loader2, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import Loader from '../components/Loader'
import TopBar from '../components/TopBar'
import { useAuth } from '../context/AuthContext'
import { rutaInicioPorRol, validarRegistro } from '../models/usuario'
import { registrar } from '../services/authService'

export default function RegisterScreen() {
  const { usuario, rol, cargando, establecerUsuario } = useAuth()
  const navigate = useNavigate()

  const [nombre, setNombre] = useState('')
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

    const validacion = validarRegistro({ nombre, correo, clave })
    if (!validacion.valido) {
      setErrores(validacion.errores)
      return
    }

    setErrores({})
    setEnviando(true)

    try {
      const perfil = await registrar(nombre, correo, clave)
      establecerUsuario(perfil)
      navigate(rutaInicioPorRol(perfil.rol), { replace: true })
    } catch (error) {
      setErrorGeneral(error.message || 'No se pudo completar el registro.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      <TopBar title="Registro" showBack backTo="/login" />
      <main className="px-5 py-6">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-navy">
            Crear cuenta
          </h2>
          <p className="mt-1 text-sm text-muted">
            Regístrate como turista para reservar paquetes en Paul Travel.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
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
              id="nombre"
              label="Nombre completo"
              type="text"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value)
                limpiarErrorCampo('nombre')
              }}
              placeholder="Ej. María Quispe"
              autoComplete="name"
              icon={User}
              error={errores.nombre}
              disabled={enviando}
              required
            />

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
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              icon={Lock}
              helperText="Debe tener al menos 6 caracteres."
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
              <span>{enviando ? 'Creando cuenta...' : 'Crear cuenta'}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-muted">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="font-semibold text-turquoise hover:underline">
              Inicia sesión
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
