import { Link, useParams } from 'react-router-dom'
import TopBar from '../components/TopBar'

export default function PackageDetailScreen() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-bg">
      <TopBar title="Detalle del paquete" showBack backTo="/" />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Paquete: {id}
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base de detalle e itinerario del paquete.
          </p>
          <Link
            to={`/reservar/${id}`}
            className="mt-4 inline-block rounded-pill bg-sunset px-5 py-2.5 text-sm font-semibold text-white"
          >
            Reservar ahora
          </Link>
        </section>
      </main>
    </div>
  )
}
