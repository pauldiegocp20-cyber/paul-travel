import { createContext, useContext, useEffect, useState } from 'react'
import { escucharSesion } from '../services/authService'

const AuthContext = createContext(null)

/**
 * Proveedor de sesión conectado a Firebase Authentication y Firestore vía `authService`.
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const cancelarSuscripcion = escucharSesion((perfil) => {
      setUsuario(perfil)
      setCargando(false)
    })

    return () => cancelarSuscripcion()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        usuario,
        rol: usuario?.rol ?? null,
        cargando,
        establecerUsuario: setUsuario,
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
