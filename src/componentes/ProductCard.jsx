import Badge from './ui/Badge'
import Button from './ui/Button'
import { formatearPrecio } from '../utilidades/formato'

/**
 * Ficha de un producto con precio, existencias, estado y acciones.
 * @param product producto recibido de la API
 * @param onEdit, onToggle, onMovements, onDelete acciones de la ficha
 */
function ProductCard({ product, onEdit, onToggle, onMovements, onDelete }) {
  return (
    <article className={`ficha ${product.activo ? '' : 'inactiva'}`}>
      <div className="ficha-encabezado">
        <span className="categoria">{product.categoria}</span>
        <div className="etiquetas">
          <Badge status={product.activo ? 'Activo' : 'Inactivo'} />
          {product.stockBajo && <Badge status="Stock bajo" />}
        </div>
      </div>
      <h3>{product.nombre}</h3>
      <p className="descripcion">{product.descripcion || 'Sin descripcion'}</p>
      <p className="precio">{formatearPrecio(product.precioVenta)}</p>
      <p className="existencias">
        {product.cantidadDisponible} unidades <span>(minimo {product.stockMinimo})</span>
      </p>
      <div className="acciones">
        <Button size="pequeno" onClick={() => onEdit(product)}>Editar</Button>
        <Button size="pequeno" variant="secundario" onClick={() => onMovements(product)}>Movimientos</Button>
        <Button size="pequeno" variant="enlace" onClick={() => onToggle(product)}>
          {product.activo ? 'Desactivar' : 'Activar'}
        </Button>
        <Button size="pequeno" variant="peligro" onClick={() => onDelete(product)}>Eliminar</Button>
      </div>
    </article>
  )
}

export default ProductCard
