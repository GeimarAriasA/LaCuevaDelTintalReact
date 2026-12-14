/**
 * Alerta visual con los productos activos que estan en o por debajo del stock minimo (HU-007).
 */
function StockAlert({ products }) {
  const conStockBajo = products.filter((producto) => producto.activo && producto.stockBajo)

  if (conStockBajo.length === 0) {
    return <div className="aviso exito">Todos los productos tienen existencias suficientes.</div>
  }

  return (
    <div className="aviso advertencia" role="alert">
      <strong>Productos que requieren reabastecimiento:</strong>
      <ul>
        {conStockBajo.map((producto) => (
          <li key={producto.idProducto}>
            {producto.nombre}: {producto.cantidadDisponible} unidades (minimo {producto.stockMinimo})
          </li>
        ))}
      </ul>
    </div>
  )
}

export default StockAlert
