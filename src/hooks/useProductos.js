import { useCallback, useEffect, useState } from 'react'
import { listarCategorias, listarProductos } from '../servicios/api'

/** Consulta al mismo tiempo los productos y las categorias. */
const consultarDatos = () => Promise.all([listarProductos(), listarCategorias()])

/**
 * Hook personalizado que carga los productos y categorias desde la API
 * y permite recargarlos despues de cada cambio.
 */
export function useProductos() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  /** Guarda en el estado la respuesta de la API o el mensaje de error. */
  const aplicarResultado = useCallback((promesa) =>
    promesa
      .then(([listaProductos, listaCategorias]) => {
        setProductos(listaProductos)
        setCategorias(listaCategorias)
        setError('')
      })
      .catch((excepcion) => setError(excepcion.message))
      .finally(() => setCargando(false)), [])

  // Carga inicial al montar el componente
  useEffect(() => {
    aplicarResultado(consultarDatos())
  }, [aplicarResultado])

  const recargar = useCallback(() => aplicarResultado(consultarDatos()), [aplicarResultado])

  return { productos, categorias, cargando, error, recargar }
}
