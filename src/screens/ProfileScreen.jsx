import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import TopBar from '../components/TopBar'
import { useAuth } from '../context/AuthContext'

export default function ProfileScreen() {
  const { usuario, rol, salirVistaPrevia } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    salirVistaPrevia()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      <TopBar title="Mi perfil" />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            {usuario?.nombre ?? 'Usuario'}
          </h2>
          <p className="mt-1 text-sm text-muted">Rol actual: {rol}</p>
          <p className="mt-2 text-sm text-muted">
            Pantalla base de perfil de usuario.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 rounded-pill bg-error px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Cerrar sesión
          </button>
        </section>
      </main>
      <BottomNav role={rol} />
    </div>
  )
}
