import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

/**
 * Proveedor de sesión base para la navegación en Fase 2.
 * TODO (T-19): conectar con authService y Firebase Authentication.
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const cargando = false

  // Temporal para probar rutas protegidas y navegación por rol antes de T-19
  const entrarVistaPrevia = (rol) => {
    setUsuario({
      uid: `preview-${rol}`,
      nombre: rol === 'admin' ? 'Administrador (Demo)' : 'Turista (Demo)',
      rol,
    })
  }

  const salirVistaPrevia = () => {
    setUsuario(null)
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        rol: usuario?.rol ?? null,
        cargando,
        entrarVistaPrevia,
        salirVistaPrevia,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider')
  }
  return contexto
}
