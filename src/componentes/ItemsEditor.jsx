import { formatearPrecio } from '../utilidades/formato'
import Button from './ui/Button'

/**
 * Editor de las filas de productos de una compra o una venta.
 * @param items filas [{ idProducto, cantidad, precioUnitario? }]
 * @param products productos que se pueden elegir
 * @param withPrice true en compras (se digita el precio); en ventas se usa el precio de venta
 * @param onChange funcion que recibe la nueva lista de filas
 */
function ItemsEditor({ items, products, withPrice, onChange }) {
  const buscar = (id) => products.find((producto) => String(producto.idProducto) === String(id))

  const cambiar = (indice, campo, valor) =>
    onChange(items.map((item, i) => (i === indice ? { ...item, [campo]: valor } : item)))

  const precioDe = (item) => (withPrice ? Number(item.precioUnitario) : Number(buscar(item.idProducto)?.precioVenta))
  const total = items.reduce((suma, item) => suma + (precioDe(item) || 0) * (Number(item.cantidad) || 0), 0)

  return (
    <div className="editor-items">
      <table className="tabla">
        <thead>
          <tr>
            <th>Producto</th>
            <th className="numero">Cantidad</th>
            <th className="numero">Precio unitario</th>
            <th className="numero">Subtotal</th>
            <th aria-label="Quitar" />
          </tr>
        </thead>
        <tbody>
          {items.map((item, indice) => {
            const producto = buscar(item.idProducto)
            return (
              <tr key={indice}>
                <td>
                  <select aria-label="Producto" value={item.idProducto}
                    onChange={(evento) => cambiar(indice, 'idProducto', evento.target.value)}>
                    <option value="">Seleccione...</option>
                    {products.map((opcion) => (
                      <option key={opcion.idProducto} value={opcion.idProducto}>
                        {opcion.nombre} (disp. {opcion.cantidadDisponible})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="numero">
                  <input aria-label="Cantidad" type="number" min="1" value={item.cantidad}
                    onChange={(evento) => cambiar(indice, 'cantidad', evento.target.value)} />
                </td>
                <td className="numero">
                  {withPrice ? (
                    <input aria-label="Precio unitario" type="number" min="1" value={item.precioUnitario}
                      onChange={(evento) => cambiar(indice, 'precioUnitario', evento.target.value)} />
                  ) : formatearPrecio(producto?.precioVenta)}
                </td>
                <td className="numero">{formatearPrecio((precioDe(item) || 0) * (Number(item.cantidad) || 0))}</td>
                <td>
                  <Button variant="enlace" size="pequeno" onClick={() => onChange(items.filter((_, i) => i !== indice))}>
                    Quitar
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="pie-items">
        <Button variant="secundario" size="pequeno"
          onClick={() => onChange([...items, { idProducto: '', cantidad: 1, precioUnitario: '' }])}>
          + Agregar producto
        </Button>
        <strong>Total: {formatearPrecio(total)}</strong>
      </div>
    </div>
  )
}

export default ItemsEditor
