import { useParams } from 'react-router-dom'
import TopBar from '../../components/TopBar'

export default function AdminPackageFormScreen() {
  const { id } = useParams()
  const esEdicion = Boolean(id)

  return (
    <div className="min-h-screen bg-bg">
      <TopBar
        title={esEdicion ? 'Editar paquete' : 'Nuevo paquete'}
        showBack
        backTo="/admin/paquetes"
      />
      <main className="p-4">
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="font-display text-xl font-semibold text-navy">
            {esEdicion ? `Editar paquete (${id})` : 'Crear paquete'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            Pantalla base del formulario de paquete para administrador.
          </p>
        </section>
      </main>
    </div>
  )
}
