import { useState } from 'react'
import Badge from './ui/Badge'
import Button from './ui/Button'
import { formatearFecha } from '../utilidades/formato'

/**
 * Tabla de existencias del inventario (HU-005) con filtro de stock bajo (HU-007).
 * @param products productos recibidos de la API
 * @param onEditStock abre las entradas y salidas del producto elegido
 */
function InventoryTable({ products, onEditStock }) {
  // Estado local: solo esta tabla necesita saber si se filtran los de stock bajo
  const [soloStockBajo, setSoloStockBajo] = useState(false)
  const filas = soloStockBajo ? products.filter((producto) => producto.stockBajo) : products

  return (
    <section className="panel">
      <div className="panel-encabezado">
        <h2>Existencias del inventario</h2>
        <label className="casilla">
          <input type="checkbox" checked={soloStockBajo} onChange={(e) => setSoloStockBajo(e.target.checked)} />
          Mostrar solo productos con stock bajo
        </label>
      </div>
      <table className="tabla">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Categoria</th>
            <th>Disponible</th>
            <th>Minimo</th>
            <th>Estado</th>
            <th>Ultima actualizacion</th>
            <th>Accion</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((producto) => (
            <tr key={producto.idProducto} className={producto.stockBajo ? 'fila-alerta' : ''}>
              <td>{producto.nombre}</td>
              <td>{producto.categoria}</td>
              <td className="numero">{producto.cantidadDisponible}</td>
              <td className="numero">{producto.stockMinimo}</td>
              <td>{producto.stockBajo ? <Badge status="Stock bajo" /> : <Badge status={producto.activo ? 'Activo' : 'Inactivo'} />}</td>
              <td>{formatearFecha(producto.fechaActualizacion)}</td>
              <td>
                <Button size="pequeno" variant="secundario" onClick={() => onEditStock(producto)}>Entradas / salidas</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filas.length === 0 && <p className="vacio">No hay productos con stock bajo.</p>}
    </section>
  )
}

export default InventoryTable
