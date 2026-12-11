import { Mountain } from 'lucide-react'
import { useState } from 'react'

/**
 * Imagen de paquete turístico con respaldo visual si la ruta o URL falla.
 */
export default function PackageImage({
  src,
  alt,
  destino = '',
  className = 'h-44 w-full',
}) {
  const [srcConError, setSrcConError] = useState('')
  const rutaLimpia = String(src ?? '').trim()
  const errorCarga = Boolean(rutaLimpia) && srcConError === rutaLimpia

  if (!rutaLimpia || errorCarga) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-navy via-turquoise to-navy text-white ${className}`}
      >
        <Mountain className="h-9 w-9 opacity-90" />
        {destino && (
          <span className="rounded-pill bg-white/15 px-3 py-0.5 text-xs font-semibold tracking-wide">
            {destino}
          </span>
        )}
      </div>
    )
  }

  return (
    <img
      src={rutaLimpia}
      alt={alt}
      onError={() => setSrcConError(rutaLimpia)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  )
}
