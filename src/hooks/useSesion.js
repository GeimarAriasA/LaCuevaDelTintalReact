import { useCallback, useState } from 'react'
import { iniciarSesion } from '../servicios/api'

const CLAVE = 'cueva-tintal-sesion'

/** Lee el usuario guardado en la pestana del navegador (se borra al cerrarla). */
function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE))
  } catch {
    return null
  }
}

/**
 * Hook de sesion: inicia sesion contra la API y guarda el usuario con su rol y permisos.
 * No se guarda la contrasena, solo los datos que devuelve el backend.
 */
export function useSesion() {
  const [usuario, setUsuario] = useState(leerSesion)

  const entrar = useCallback(async (credenciales) => {
    const respuesta = await iniciarSesion(credenciales)
    sessionStorage.setItem(CLAVE, JSON.stringify(respuesta.usuario))
    setUsuario(respuesta.usuario)
    return respuesta.usuario
  }, [])

  const salir = useCallback(() => {
    sessionStorage.removeItem(CLAVE)
    setUsuario(null)
  }, [])

  return { usuario, entrar, salir }
}
