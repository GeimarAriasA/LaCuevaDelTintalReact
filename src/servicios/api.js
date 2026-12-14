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

/** Convierte un objeto en parametros de URL, omitiendo los valores vacios. */
const parametros = (filtros = {}) => {
  const texto = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor)).toString()
  return texto ? `?${texto}` : ''
}

const enviar = (ruta, metodo, datos) =>
  peticion(ruta, { method: metodo, body: datos === undefined ? undefined : JSON.stringify(datos) })

// Usuarios, roles y permisos (HU-017 y HU-018)
export const iniciarSesion = (credenciales) => enviar('/usuarios/login', 'POST', credenciales)
export const listarUsuarios = () => peticion('/usuarios')
export const crearUsuario = (usuario) => enviar('/usuarios', 'POST', usuario)
export const actualizarUsuario = (idUsuario, usuario) => enviar(`/usuarios/${idUsuario}`, 'PUT', usuario)
export const cambiarEstadoUsuario = (idUsuario, activo) =>
  peticion(`/usuarios/${idUsuario}/estado?activo=${activo}`, { method: 'PATCH' })
export const listarRoles = () => peticion('/roles')
export const listarPermisos = () => peticion('/permisos')
export const asignarPermisos = (idRol, permisos) => enviar(`/roles/${idRol}/permisos`, 'PUT', { permisos })

// Clientes y proveedores (HU-013 y HU-014). "recurso" es 'clientes' o 'proveedores'.
export const listarTerceros = (recurso) => peticion(`/${recurso}`)
export const crearTercero = (recurso, datos) => enviar(`/${recurso}`, 'POST', datos)
export const actualizarTercero = (recurso, id, datos) => enviar(`/${recurso}/${id}`, 'PUT', datos)
export const eliminarTercero = (recurso, id) => peticion(`/${recurso}/${id}`, { method: 'DELETE' })

// Compras (HU-008 y HU-009)
export const registrarCompra = (compra) => enviar('/compras', 'POST', compra)
export const listarCompras = (filtros) => peticion(`/compras${parametros(filtros)}`)

// Ventas (HU-010 a HU-012)
export const registrarVenta = (venta) => enviar('/ventas', 'POST', venta)
export const listarVentas = (filtros) => peticion(`/ventas${parametros(filtros)}`)
export const consultarVenta = (idVenta) => peticion(`/ventas/${idVenta}`)

// Reportes (HU-015 y HU-016)
export const reporteVentas = (desde, hasta) => peticion(`/reportes/ventas${parametros({ desde, hasta })}`)
export const reporteInventario = () => peticion('/reportes/inventario')
