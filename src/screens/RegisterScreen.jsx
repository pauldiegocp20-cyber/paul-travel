import { Link } from 'react-router-dom'
import TopBar from '../components/TopBar'

export default function RegisterScreen() {
  return (
    <div className="min-h-screen bg-bg">
      <TopBar title="Registro" showBack backTo="/login" />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            Crear cuenta
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base de registro de turista.
          </p>
          <Link
            to="/login"
            className="mt-4 inline-block text-sm font-semibold text-turquoise hover:underline"
          >
            Volver a iniciar sesión
          </Link>
        </section>
      </main>
    </div>
  )
}
