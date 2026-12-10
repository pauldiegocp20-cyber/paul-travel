import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Protege rutas privadas según sesión y rol del usuario.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { usuario, rol, cargando } = useAuth()

  if (cargando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-sm text-muted">
        Cargando...
      </div>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(rol)) {
    const homeByRole = rol === 'admin' ? '/admin/paquetes' : '/'
    return <Navigate to={homeByRole} replace />
  }

  return children ?? <Outlet />
}
