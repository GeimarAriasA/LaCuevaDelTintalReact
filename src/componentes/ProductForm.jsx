import { useState } from 'react'
import Button from './ui/Button'
import Input from './ui/Input'
import { validarProducto } from '../utilidades/validaciones'

/** Valores iniciales de un producto nuevo. */
const PRODUCTO_VACIO = {
  nombre: '',
  idCategoria: '',
  descripcion: '',
  precioVenta: '',
  cantidadDisponible: '0',
  stockMinimo: '5',
  estado: true,
}

/** Convierte un producto de la API en los valores del formulario. */
function aFormulario(producto) {
  if (!producto) {
    return PRODUCTO_VACIO
  }
  return {
    nombre: producto.nombre,
    idCategoria: String(producto.idCategoria),
    descripcion: producto.descripcion || '',
    precioVenta: String(producto.precioVenta),
    cantidadDisponible: String(producto.cantidadDisponible),
    stockMinimo: String(producto.stockMinimo),
    estado: producto.activo,
  }
}

/**
 * Formulario para registrar (HU-001) o actualizar (HU-003) un producto.
 * Valida en el navegador y muestra tambien los errores que devuelva el backend.
 * @param product producto a editar; null para registrar uno nuevo
 * @param onSave funcion asincrona que guarda los datos
 */
function ProductForm({ product, categories, onSave, onCancel }) {
  const [datos, setDatos] = useState(() => aFormulario(product))
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  // Un solo manejador onChange para todos los campos, usando el atributo name
  const alCambiar = (evento) => {
    const { name, value, type, checked } = evento.target
    setDatos((anteriores) => ({ ...anteriores, [name]: type === 'checkbox' ? checked : value }))
  }

  const alEnviar = async (evento) => {
    evento.preventDefault()
    const encontrados = validarProducto(datos)
    setErrores(encontrados)
    setMensaje('')
    if (Object.keys(encontrados).length > 0) {
      return
    }

    setGuardando(true)
    try {
      await onSave({
        ...datos,
        nombre: datos.nombre.trim(),
        idCategoria: Number(datos.idCategoria),
        precioVenta: Number(datos.precioVenta),
        cantidadDisponible: Number(datos.cantidadDisponible),
        stockMinimo: Number(datos.stockMinimo),
      })
    } catch (error) {
      setErrores(error.errores || {})
      setMensaje(error.message)
    } finally {
      setGuardando(false)
    }
  }

  const opcionesCategoria = categories.map((c) => ({ value: String(c.idCategoria), label: c.nombre }))

  return (
    <form onSubmit={alEnviar} noValidate>
      {mensaje && <div className="aviso error">{mensaje}</div>}
      <div className="rejilla-formulario">
        <Input label="Nombre" name="nombre" value={datos.nombre} onChange={alCambiar} error={errores.nombre} required maxLength={120} />
        <Input label="Categoria" name="idCategoria" value={datos.idCategoria} onChange={alCambiar} error={errores.idCategoria} required options={opcionesCategoria} />
      </div>
      <Input label="Descripcion" name="descripcion" value={datos.descripcion} onChange={alCambiar} error={errores.descripcion} maxLength={300} />
      <div className="rejilla-formulario tres">
        <Input label="Precio de venta" name="precioVenta" value={datos.precioVenta} onChange={alCambiar} error={errores.precioVenta} required placeholder="Ej: 65000" />
        <Input label="Cantidad disponible" name="cantidadDisponible" value={datos.cantidadDisponible} onChange={alCambiar} error={errores.cantidadDisponible} required />
        <Input label="Stock minimo" name="stockMinimo" value={datos.stockMinimo} onChange={alCambiar} error={errores.stockMinimo} required />
      </div>
      <label className="casilla">
        <input type="checkbox" name="estado" checked={datos.estado} onChange={alCambiar} />
        Producto activo
      </label>
      <div className="botones">
        <Button type="submit" disabled={guardando}>{guardando ? 'Guardando...' : product ? 'Actualizar' : 'Registrar'}</Button>
        <Button variant="enlace" onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  )
}

export default ProductForm
