import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import BookingScreen from './screens/BookingScreen'
import HomeScreen from './screens/HomeScreen'
import LoginScreen from './screens/LoginScreen'
import MyBookingsScreen from './screens/MyBookingsScreen'
import PackageDetailScreen from './screens/PackageDetailScreen'
import ProfileScreen from './screens/ProfileScreen'
import RegisterScreen from './screens/RegisterScreen'
import AdminBookingsScreen from './screens/admin/AdminBookingsScreen'
import AdminPackageFormScreen from './screens/admin/AdminPackageFormScreen'
import AdminPackagesScreen from './screens/admin/AdminPackagesScreen'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto min-h-screen max-w-md bg-bg shadow-sm">
        <Routes>
          {/* Rutas públicas */}
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/registro" element={<RegisterScreen />} />

          {/* Rutas de turista */}
          <Route element={<ProtectedRoute allowedRoles={['turista']} />}>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/paquete/:id" element={<PackageDetailScreen />} />
            <Route path="/reservar/:id" element={<BookingScreen />} />
            <Route path="/mis-reservas" element={<MyBookingsScreen />} />
          </Route>

          {/* Rutas compartidas (autenticado) */}
          <Route element={<ProtectedRoute allowedRoles={['turista', 'admin']} />}>
            <Route path="/perfil" element={<ProfileScreen />} />
          </Route>

          {/* Rutas de administrador */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/paquetes" element={<AdminPackagesScreen />} />
            <Route
              path="/admin/paquetes/nuevo"
              element={<AdminPackageFormScreen />}
            />
            <Route
              path="/admin/paquetes/:id"
              element={<AdminPackageFormScreen />}
            />
            <Route path="/admin/reservas" element={<AdminBookingsScreen />} />
          </Route>

          {/* Redirección por defecto */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}
