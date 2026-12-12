import { Ban, CheckCircle2, Clock, XCircle } from 'lucide-react'
import { ESTADOS_RESERVA, etiquetaEstadoReserva } from '../models/reserva'

const CONFIG_ESTADOS = {
  [ESTADOS_RESERVA.PENDIENTE]: {
    icono: Clock,
    clases: 'border-sunset/40 bg-sunset/15 text-amber-800',
  },
  [ESTADOS_RESERVA.CONFIRMADA]: {
    icono: CheckCircle2,
    clases: 'border-success/30 bg-success/15 text-success',
  },
  [ESTADOS_RESERVA.RECHAZADA]: {
    icono: XCircle,
    clases: 'border-error/30 bg-error/10 text-error',
  },
  [ESTADOS_RESERVA.CANCELADA]: {
    icono: Ban,
    clases: 'border-slate-300 bg-slate-100 text-muted',
  },
}

/**
 * Insignia visual del estado de una reserva.
 */
export default function StatusBadge({ estado }) {
  const config =
    CONFIG_ESTADOS[estado] ?? CONFIG_ESTADOS[ESTADOS_RESERVA.PENDIENTE]
  const Icono = config.icono

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-pill border px-2.5 py-0.5 text-[11px] font-semibold ${config.clases}`}
    >
      <Icono aria-hidden="true" className="h-3 w-3" />
      <span>{etiquetaEstadoReserva(estado)}</span>
    </span>
  )
}
