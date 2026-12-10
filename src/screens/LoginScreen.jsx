import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginScreen() {
  const { entrarVistaPrevia } = useAuth()
  const navigate = useNavigate()

  const handleDemo = (rol) => {
    entrarVistaPrevia(rol)
    navigate(rol === 'admin' ? '/admin/paquetes' : '/')
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 py-8">
      <div className="w-full rounded-card bg-surface p-6 text-center shadow-sm">
        <img
          src="/img/logo.png"
          alt="Paul Travel"
          className="mx-auto mb-4 h-24 w-24 object-contain"
        />
        <h1 className="font-display text-2xl font-bold text-navy">
          Paul Travel
        </h1>
        <p className="mt-1 text-sm text-muted">
          Pantalla base de inicio de sesión (pendiente de diseño e integración).
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => handleDemo('turista')}
            className="w-full rounded-pill bg-sunset px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Vista previa: Turista
          </button>
          <button
            type="button"
            onClick={() => handleDemo('admin')}
            className="w-full rounded-pill bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Vista previa: Administrador
          </button>
        </div>

        <p className="mt-5 text-sm text-muted">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-semibold text-turquoise hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </main>
  )
}
