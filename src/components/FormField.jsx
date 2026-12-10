import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

/**
 * Campo de formulario reutilizable con etiqueta, ícono opcional y mensaje de error en español.
 */
export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder = '',
  error = '',
  disabled = false,
  autoComplete,
  inputMode,
  maxLength,
  icon: Icon = null,
  helperText = '',
  required = false,
}) {
  const [mostrarClave, setMostrarClave] = useState(false)
  const esClave = type === 'password'
  const tipoInput = esClave ? (mostrarClave ? 'text' : 'password') : type

  return (
    <div className="flex flex-col gap-1.5 text-left">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-navy"
      >
        {label}
        {required && <span className="ml-0.5 text-error">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
        )}

        <input
          id={id}
          name={id}
          type={tipoInput}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
          className={`w-full rounded-card border bg-surface py-2.5 text-sm text-navy placeholder:text-muted/70 transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted ${
            Icon ? 'pl-10' : 'pl-3.5'
          } ${esClave ? 'pr-10' : 'pr-3.5'} ${
            error
              ? 'border-error focus:border-error focus:ring-error/20'
              : 'border-slate-200 focus:border-turquoise focus:ring-turquoise/20'
          }`}
        />

        {esClave && (
          <button
            type="button"
            onClick={() => setMostrarClave((prev) => !prev)}
            disabled={disabled}
            aria-label={mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition hover:text-navy disabled:opacity-50"
          >
            {mostrarClave ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : helperText ? (
        <p id={`${id}-help`} className="text-xs text-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
