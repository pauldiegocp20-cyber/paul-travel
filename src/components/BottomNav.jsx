import {
  CalendarCheck,
  ClipboardList,
  Compass,
  Package,
  User,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const TURISTA_ITEMS = [
  { to: '/', label: 'Explorar', icon: Compass, end: true },
  { to: '/mis-reservas', label: 'Mis reservas', icon: CalendarCheck },
  { to: '/perfil', label: 'Perfil', icon: User },
]

const ADMIN_ITEMS = [
  { to: '/admin/paquetes', label: 'Paquetes', icon: Package },
  { to: '/admin/reservas', label: 'Reservas', icon: ClipboardList },
  { to: '/perfil', label: 'Perfil', icon: User },
]

/**
 * Barra de navegación inferior (máximo 3 opciones) para turista y administrador.
 */
export default function BottomNav({ role }) {
  const { rol } = useAuth()
  const activeRole = role ?? rol
  const items = activeRole === 'admin' ? ADMIN_ITEMS : TURISTA_ITEMS

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-20 mx-auto max-w-md border-t border-slate-200 bg-surface shadow-sm"
    >
      <ul className="grid grid-cols-3">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium transition ${
                  isActive
                    ? 'text-turquoise'
                    : 'text-muted hover:text-navy'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
