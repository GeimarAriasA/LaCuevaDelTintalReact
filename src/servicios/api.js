/**
 * Capa de servicios: unica parte del frontend que habla con la API REST de Spring Boot.
 * Los componentes importan estas funciones y no usan fetch directamente.
 */

const URL_BASE = '/api'

/**
 * Error de la API con el mensaje del backend y los errores por campo (si los hay).
 */
export class ErrorApi extends Error {
  constructor(mensaje, estado, errores = {}) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

/**
 * Hace una peticion HTTP y convierte la respuesta JSON.
 * Si el servidor responde con error, lanza un ErrorApi con su mensaje.
 */
async function peticion(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(URL_BASE + ruta, {
      headers: { 'Content-Type': 'application/json' },
      ...opciones,
    })
  } catch {
    throw new ErrorApi('No hay conexion con el servidor. Verifique que el backend este encendido.', 0)
  }

  if (respuesta.status === 204) {
    return null
  }
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    throw new ErrorApi(datos.mensaje || 'Ocurrio un error en el servidor', respuesta.status, datos.errores)
  }
  return datos
}

export const listarProductos = () => peticion('/productos')

export const listarCategorias = () => peticion('/categorias')

export const registrarProducto = (producto) =>
  peticion('/productos', { method: 'POST', body: JSON.stringify(producto) })

export const actualizarProducto = (idProducto, producto) =>
  peticion(`/productos/${idProducto}`, { method: 'PUT', body: JSON.stringify(producto) })

export const eliminarProducto = (idProducto) =>
  peticion(`/productos/${idProducto}`, { method: 'DELETE' })

export const listarMovimientos = (idProducto) => peticion(`/productos/${idProducto}/movimientos`)

export const registrarMovimiento = (idProducto, movimiento) =>
  peticion(`/productos/${idProducto}/movimientos`, { method: 'POST', body: JSON.stringify(movimiento) })
