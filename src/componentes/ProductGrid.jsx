import ProductCard from './ProductCard'

/**
 * Cuadricula adaptable (responsive) con las fichas de los productos.
 * Recibe las acciones y se las pasa a cada ProductCard por props.
 */
function ProductGrid({ products, ...acciones }) {
  if (products.length === 0) {
    return <p className="vacio">No se encontraron productos con ese criterio.</p>
  }

  return (
    <section className="cuadricula">
      {products.map((producto) => (
        <ProductCard key={producto.idProducto} product={producto} {...acciones} />
      ))}
    </section>
  )
}

export default ProductGrid
