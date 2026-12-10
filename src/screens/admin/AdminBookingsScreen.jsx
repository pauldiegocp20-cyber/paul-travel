import BottomNav from '../../components/BottomNav'
import TopBar from '../../components/TopBar'

export default function AdminBookingsScreen() {
  return (
    <div className="min-h-screen bg-bg pb-20">
      <TopBar title="Gestión de reservas" />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Reservas (Admin)
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base para consultar y confirmar o rechazar reservas.
          </p>
        </section>
      </main>
      <BottomNav role="admin" />
    </div>
  )
}
