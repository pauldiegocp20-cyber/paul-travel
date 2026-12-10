import { Link } from 'react-router-dom'
import BottomNav from '../../components/BottomNav'
import TopBar from '../../components/TopBar'

export default function AdminPackagesScreen() {
  return (
    <div className="min-h-screen bg-bg pb-20">
      <TopBar title="Gestión de paquetes" showLogo />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Catálogo (Admin)
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base para listar, crear, editar y activar paquetes.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/admin/paquetes/nuevo"
              className="rounded-pill bg-sunset px-4 py-2 text-sm font-semibold text-white"
            >
              Nuevo paquete
            </Link>
            <Link
              to="/admin/paquetes/ejemplo"
              className="rounded-pill bg-turquoise px-4 py-2 text-sm font-semibold text-white"
            >
              Editar ejemplo
            </Link>
          </div>
        </section>
      </main>
      <BottomNav role="admin" />
    </div>
  )
}
