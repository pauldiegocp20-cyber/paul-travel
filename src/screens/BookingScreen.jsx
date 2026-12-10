import { Link, useParams } from 'react-router-dom'
import TopBar from '../components/TopBar'

export default function BookingScreen() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-bg">
      <TopBar title="Reservar paquete" showBack />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Reserva para paquete: {id}
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base del formulario de reserva.
          </p>
          <Link
            to="/mis-reservas"
            className="mt-4 inline-block text-sm font-semibold text-turquoise hover:underline"
          >
            Ir a mis reservas
          </Link>
        </section>
      </main>
    </div>
  )
}
