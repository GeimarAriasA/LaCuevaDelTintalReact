/**
 * Validaciones del lado del cliente.
 * Son las mismas reglas del backend (Bean Validation), para avisar al usuario
 * antes de enviar el formulario. El backend vuelve a validar por seguridad.
 */

/** Letras (con tildes y n), numeros, espacios y los signos . , - ' & ( ) / % */
export const PATRON_NOMBRE = /^[\p{L}0-9 .,'&()/%-]*$/u

/** Caracteres prohibidos en textos libres para evitar codigo o simbolos extranos. */
export const PATRON_TEXTO_LIBRE = /^[^<>{}$#@*]*$/

export const CANTIDAD_MAXIMA = 99999
export const STOCK_MINIMO_MAXIMO = 9999

/** Indica si un valor es un entero dentro del rango [minimo, maximo]. */
function esEnteroEnRango(valor, minimo, maximo) {
  if (!/^\d+$/.test(String(valor).trim())) {
    return false
  }
  const numero = Number(valor)
  return numero >= minimo && numero <= maximo
}

/**
 * Valida los datos del formulario de productos.
 * @returns objeto { campo: mensaje } vacio si todo es correcto
 */
export function validarProducto(producto) {
  const errores = {}
  const nombre = (producto.nombre || '').trim()
  const descripcion = producto.descripcion || ''
  const precio = String(producto.precioVenta ?? '').trim()

  if (!nombre) {
    errores.nombre = 'El nombre es obligatorio'
  } else if (nombre.length < 3 || nombre.length > 100) {
    errores.nombre = 'El nombre debe tener entre 3 y 100 caracteres'
  } else if (!PATRON_NOMBRE.test(nombre)) {
    errores.nombre = "El nombre solo admite letras, numeros, espacios y los signos . , - ' & ( ) / %"
  }

  if (!producto.idCategoria) {
    errores.idCategoria = 'Seleccione una categoria'
  }

  if (descripcion.length > 255) {
    errores.descripcion = 'La descripcion no puede superar 255 caracteres'
  } else if (!PATRON_TEXTO_LIBRE.test(descripcion)) {
    errores.descripcion = 'La descripcion no admite los caracteres < > { } $ # @ *'
  }

  if (!precio) {
    errores.precioVenta = 'El precio de venta es obligatorio'
  } else if (!/^\d{1,8}(\.\d{1,2})?$/.test(precio)) {
    errores.precioVenta = 'El precio debe ser un numero con maximo 8 enteros y 2 decimales'
  } else if (Number(precio) <= 0) {
    errores.precioVenta = 'El precio debe ser mayor que cero'
  }

  if (!esEnteroEnRango(producto.cantidadDisponible, 0, CANTIDAD_MAXIMA)) {
    errores.cantidadDisponible = `La cantidad debe ser un numero entero entre 0 y ${CANTIDAD_MAXIMA}`
  }

  if (!esEnteroEnRango(producto.stockMinimo, 0, STOCK_MINIMO_MAXIMO)) {
    errores.stockMinimo = `El stock minimo debe ser un numero entero entre 0 y ${STOCK_MINIMO_MAXIMO}`
  }

  return errores
}

/**
 * Valida una entrada o salida de inventario.
 * @param existencias unidades disponibles, para no permitir salidas mayores
 * @returns objeto { campo: mensaje } vacio si todo es correcto
 */
export function validarMovimiento(movimiento, existencias) {
  const errores = {}
  const observacion = movimiento.observacion || ''

  if (movimiento.tipo !== 'ENTRADA' && movimiento.tipo !== 'SALIDA') {
    errores.tipo = 'Seleccione el tipo de movimiento'
  }

  if (!esEnteroEnRango(movimiento.cantidad, 1, CANTIDAD_MAXIMA)) {
    errores.cantidad = `La cantidad debe ser un numero entero entre 1 y ${CANTIDAD_MAXIMA}`
  } else if (movimiento.tipo === 'SALIDA' && Number(movimiento.cantidad) > existencias) {
    errores.cantidad = `No hay existencias suficientes: solo hay ${existencias} unidades disponibles`
  }

  if (observacion.length > 255) {
    errores.observacion = 'La observacion no puede superar 255 caracteres'
  } else if (!PATRON_TEXTO_LIBRE.test(observacion)) {
    errores.observacion = 'La observacion no admite los caracteres < > { } $ # @ *'
  }

  return errores
}
