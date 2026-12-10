import { Loader2 } from 'lucide-react'

/**
 * Indicador de carga reutilizable para operaciones asíncronas.
 */
export default function Loader({
  mensaje = 'Cargando...',
  fullScreen = false,
  size = 'md',
}) {
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2 text-muted ${
        fullScreen ? 'min-h-screen bg-bg px-4' : 'py-6'
      }`}
    >
      <Loader2 className={`${iconSize} animate-spin text-turquoise`} />
      {mensaje && <p className="text-sm font-medium">{mensaje}</p>}
    </div>
  )
}
