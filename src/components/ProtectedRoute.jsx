import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { rutaInicioPorRol } from '../models/usuario'
import Loader from './Loader'

/**
 * Protege rutas privadas según sesión y rol del usuario.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { usuario, rol, cargando } = useAuth()

  if (cargando) {
    return <Loader fullScreen mensaje="Verificando sesión..." />
  }

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(rol)) {
    return <Navigate to={rutaInicioPorRol(rol)} replace />
  }

  return children ?? <Outlet />
}
