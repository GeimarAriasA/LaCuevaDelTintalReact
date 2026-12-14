/**
 * Botones para filtrar los productos por categoria.
 * @param categories lista de categorias del backend
 * @param selectedCategory nombre de la categoria elegida ('' = todas)
 * @param onSelectCategory funcion que recibe la categoria elegida
 */
function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  const opciones = [{ idCategoria: 0, nombre: '' }, ...categories]

  return (
    <div className="filtro-categorias" role="group" aria-label="Filtrar por categoria">
      {opciones.map((categoria) => (
        <button
          key={categoria.idCategoria}
          className={selectedCategory === categoria.nombre ? 'seleccionada' : ''}
          onClick={() => onSelectCategory(categoria.nombre)}
        >
          {categoria.nombre || 'Todas'}
        </button>
      ))}
    </div>
  )
}

export default CategoryFilter
