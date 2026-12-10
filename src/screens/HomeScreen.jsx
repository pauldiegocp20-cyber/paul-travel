import { Link } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import TopBar from '../components/TopBar'

export default function HomeScreen() {
  return (
    <div className="min-h-screen bg-bg pb-20">
      <TopBar title="Paul Travel" showLogo />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Explorar paquetes
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base del catálogo turístico.
          </p>
          <Link
            to="/paquete/ejemplo"
            className="mt-4 inline-block rounded-pill bg-turquoise px-4 py-2 text-sm font-semibold text-white"
          >
            Ver detalle de ejemplo
          </Link>
        </section>
      </main>
      <BottomNav role="turista" />
    </div>
  )
}
