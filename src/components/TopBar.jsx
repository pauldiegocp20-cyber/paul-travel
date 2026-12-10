import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

/**
 * Barra superior de la aplicación.
 */
export default function TopBar({
  title = 'Paul Travel',
  showLogo = false,
  showBack = false,
  backTo,
  rightAction = null,
}) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-navy px-4 text-white shadow-sm">
      <div className="flex min-w-0 items-center gap-3">
        {showBack && (
          <button
            type="button"
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
            aria-label="Volver"
            className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}

        {showLogo && (
          <img
            src="/img/logo.png"
            alt="Logo Paul Travel"
            className="h-9 w-9 shrink-0 rounded-full bg-white object-contain p-0.5"
          />
        )}

        <h1 className="truncate font-display text-lg font-semibold text-white">
          {title}
        </h1>
      </div>

      {rightAction && <div className="shrink-0">{rightAction}</div>}
    </header>
  )
}
