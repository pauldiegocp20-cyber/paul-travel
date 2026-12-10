import BottomNav from '../components/BottomNav'
import TopBar from '../components/TopBar'

export default function MyBookingsScreen() {
  return (
    <div className="min-h-screen bg-bg pb-20">
      <TopBar title="Mis reservas" />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Mis reservas
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base con el historial de reservas del turista.
          </p>
        </section>
      </main>
      <BottomNav role="turista" />
    </div>
  )
}
