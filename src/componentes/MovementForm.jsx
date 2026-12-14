import { useEffect, useState } from 'react'
import Badge from './ui/Badge'
import Button from './ui/Button'
import Input from './ui/Input'
import { listarMovimientos } from '../servicios/api'
import { formatearFecha } from '../utilidades/formato'
import { validarMovimiento } from '../utilidades/validaciones'

const TIPOS = [
  { value: 'ENTRADA', label: 'Entrada (compra o devolucion)' },
  { value: 'SALIDA', label: 'Salida (venta o consumo)' },
]

const MOVIMIENTO_VACIO = { tipo: 'ENTRADA', cantidad: '', observacion: '' }

/**
 * Registro de entradas y salidas de inventario con su historial (HU-006).
 * @param product producto seleccionado
 * @param onSave funcion asincrona que registra el movimiento y devuelve el producto actualizado
 */
function MovementForm({ product, onSave }) {
  const [datos, setDatos] = useState(MOVIMIENTO_VACIO)
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState(null)
  const [historial, setHistorial] = useState([])

  // Carga el historial cuando se abre el producto o cambian sus existencias
  useEffect(() => {
    listarMovimientos(product.idProducto)
      .then(setHistorial)
      .catch((error) => setMensaje({ tipo: 'error', texto: error.message }))
  }, [product.idProducto, product.cantidadDisponible])

  const alCambiar = (evento) => {
    const { name, value } = evento.target
    setDatos((anteriores) => ({ ...anteriores, [name]: value }))
  }

  const alEnviar = async (evento) => {
    evento.preventDefault()
    const encontrados = validarMovimiento(datos, product.cantidadDisponible)
    setErrores(encontrados)
    setMensaje(null)
    if (Object.keys(encontrados).length > 0) {
      return
    }
    try {
      const actualizado = await onSave(product.idProducto, { ...datos, cantidad: Number(datos.cantidad) })
      const accion = datos.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'
      setMensaje({ tipo: 'exito', texto: `${accion} de ${datos.cantidad} unidades registrada. Existencias actuales: ${actualizado.cantidadDisponible}` })
      setDatos(MOVIMIENTO_VACIO)
    } catch (error) {
      setErrores(error.errores || {})
      setMensaje({ tipo: 'error', texto: error.message })
    }
  }

  return (
    <div>
      <div className="resumen-producto">
        <div><strong>{product.nombre}</strong><span>{product.categoria}</span></div>
        <div><strong>{product.cantidadDisponible}</strong><span>Existencias actuales</span></div>
        <div><strong>{product.stockMinimo}</strong><span>Stock minimo</span></div>
      </div>
      {product.stockBajo && <div className="aviso advertencia">Este producto esta en o por debajo del stock minimo.</div>}
      {mensaje && <div className={`aviso ${mensaje.tipo}`}>{mensaje.texto}</div>}

      <form onSubmit={alEnviar} noValidate>
        <div className="rejilla-formulario">
          <Input label="Tipo de movimiento" name="tipo" value={datos.tipo} onChange={alCambiar} error={errores.tipo} required options={TIPOS} />
          <Input label="Cantidad" name="cantidad" value={datos.cantidad} onChange={alCambiar} error={errores.cantidad} required placeholder="Unidades" />
        </div>
        <Input label="Observacion" name="observacion" value={datos.observacion} onChange={alCambiar} error={errores.observacion} maxLength={300} placeholder="Ej: Compra al proveedor" />
        <div className="botones">
          <Button type="submit">Registrar movimiento</Button>
        </div>
      </form>

      <h3>Historial de movimientos</h3>
      {historial.length === 0 ? (
        <p className="vacio">Este producto aun no tiene movimientos.</p>
      ) : (
        <table className="tabla">
          <thead>
            <tr><th>Fecha</th><th>Tipo</th><th>Cantidad</th><th>Resultado</th><th>Observacion</th></tr>
          </thead>
          <tbody>
            {historial.map((movimiento) => (
              <tr key={movimiento.idMovimiento}>
                <td>{formatearFecha(movimiento.fecha)}</td>
                <td><Badge status={movimiento.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} /></td>
                <td className="numero">{movimiento.cantidad}</td>
                <td className="numero">{movimiento.cantidadResultante}</td>
                <td>{movimiento.observacion || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default MovementForm
