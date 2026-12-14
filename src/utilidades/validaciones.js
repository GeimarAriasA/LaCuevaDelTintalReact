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

const PATRON_PERSONA = /^[\p{L} .'-]*$/u
const PATRON_TELEFONO = /^[0-9 +()-]*$/
const PATRON_CORREO = /^[^@ ]+@[^@ ]+[.][^@ ]+$/

/** Valida el correo y el telefono opcionales de clientes y proveedores. */
function validarContacto(datos, errores) {
  const telefono = (datos.telefono || '').trim()
  const correo = (datos.correo || '').trim()
  if (telefono.length > 20 || !PATRON_TELEFONO.test(telefono)) {
    errores.telefono = 'El telefono solo admite numeros, espacios, +, ( ) y guion (maximo 20)'
  }
  if (correo && !PATRON_CORREO.test(correo)) {
    errores.correo = 'El correo no tiene un formato valido'
  }
}

/**
 * Valida un cliente (tipo 'clientes') o un proveedor (tipo 'proveedores'), HU-013 y HU-014.
 * @returns objeto { campo: mensaje } vacio si todo es correcto
 */
export function validarTercero(datos, tipo) {
  const errores = {}
  const nombre = (datos.nombre || '').trim()
  const identificacion = (datos.identificacion || '').trim()

  if (!nombre) {
    errores.nombre = 'El nombre es obligatorio'
  } else if (nombre.length > 100) {
    errores.nombre = 'El nombre no puede superar 100 caracteres'
  } else if (tipo === 'clientes' && !PATRON_PERSONA.test(nombre)) {
    errores.nombre = 'El nombre solo admite letras y espacios'
  }

  if (tipo === 'clientes' && !/^[0-9]{5,15}$/.test(identificacion)) {
    errores.identificacion = 'La identificacion debe tener entre 5 y 15 numeros'
  } else if (tipo === 'proveedores' && !/^[0-9-]{5,20}$/.test(identificacion)) {
    errores.identificacion = 'El NIT o cedula debe tener entre 5 y 20 numeros (admite guion)'
  }

  validarContacto(datos, errores)
  if ((datos.direccion || '').length > 150) {
    errores.direccion = 'La direccion no puede superar 150 caracteres'
  }
  return errores
}

/**
 * Valida los productos de una compra o venta.
 * @param conPrecio true en compras, donde se digita el precio unitario
 * @returns mensaje de error o cadena vacia si todo es correcto
 */
export function validarItems(items, conPrecio) {
  if (!items.length) {
    return 'Agregue al menos un producto'
  }
  const ids = items.map((item) => String(item.idProducto))
  if (ids.some((id) => !id)) {
    return 'Seleccione el producto en todas las filas'
  }
  if (new Set(ids).size !== ids.length) {
    return 'No repita el mismo producto en varias filas'
  }
  if (items.some((item) => !esEnteroEnRango(item.cantidad, 1, CANTIDAD_MAXIMA))) {
    return `Las cantidades deben ser numeros enteros entre 1 y ${CANTIDAD_MAXIMA}`
  }
  if (conPrecio && items.some((item) => !(Number(item.precioUnitario) > 0))) {
    return 'El precio unitario debe ser mayor que cero'
  }
  return ''
}

/**
 * Valida el formulario de usuarios (HU-017). La contrasena solo es obligatoria al crear.
 * @returns objeto { campo: mensaje } vacio si todo es correcto
 */
export function validarUsuario(datos, esNuevo) {
  const errores = {}
  const nombre = (datos.nombre || '').trim()
  const correo = (datos.correo || '').trim()
  const contrasena = datos.contrasena || ''

  if (!nombre) {
    errores.nombre = 'El nombre es obligatorio'
  } else if (!PATRON_PERSONA.test(nombre)) {
    errores.nombre = 'El nombre solo admite letras y espacios'
  }
  if (!PATRON_CORREO.test(correo)) {
    errores.correo = 'Digite un correo valido'
  }
  if (esNuevo || contrasena) {
    if (contrasena.length < 8 || contrasena.length > 64) {
      errores.contrasena = 'La contrasena debe tener entre 8 y 64 caracteres'
    } else if (!/[A-Za-z]/.test(contrasena) || !/[0-9]/.test(contrasena)) {
      errores.contrasena = 'La contrasena debe tener al menos una letra y un numero'
    }
  }
  if (!datos.idRol) {
    errores.idRol = 'Seleccione un rol'
  }
  return errores
}
