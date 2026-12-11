import { Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { etiquetaCategoria, formatearPrecio } from '../models/paquete'
import PackageImage from './PackageImage'

/**
 * Tarjeta de paquete turístico para el catálogo del turista.
 */
export default function PackageCard({ paquete }) {
  const diasTexto =
    paquete.duracionDias === 1 ? '1 día' : `${paquete.duracionDias} días`

  return (
    <article className="overflow-hidden rounded-card border border-slate-100 bg-surface shadow-sm transition hover:shadow-md">
      <Link to={`/paquete/${paquete.id}`} className="relative block">
        <PackageImage
          src={paquete.imagenUrl}
          alt={paquete.titulo}
          destino={paquete.destino}
          className="h-44 w-full"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-pill bg-navy/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
            {etiquetaCategoria(paquete.categoria)}
          </span>
        </div>
        <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-pill bg-surface/95 px-2.5 py-1 text-xs font-semibold text-navy shadow-xs">
          <Clock className="h-3.5 w-3.5 text-turquoise" />
          <span>{diasTexto}</span>
        </div>
      </Link>

      <div className="p-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-turquoise" />
          <span className="truncate">{paquete.destino}</span>
        </div>

        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-navy">
          <Link to={`/paquete/${paquete.id}`} className="hover:text-turquoise">
            {paquete.titulo}
          </Link>
        </h3>

        {paquete.descripcion && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
            {paquete.descripcion}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div>
            <span className="block text-[11px] font-medium text-muted">
              Desde
            </span>
            <span className="text-lg font-bold text-navy">
              {formatearPrecio(paquete.precio)}
            </span>
            <span className="ml-1 text-xs text-muted">/ persona</span>
          </div>

          <Link
            to={`/paquete/${paquete.id}`}
            className="rounded-pill bg-turquoise px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Ver detalle
          </Link>
        </div>
      </div>
    </article>
  )
}
