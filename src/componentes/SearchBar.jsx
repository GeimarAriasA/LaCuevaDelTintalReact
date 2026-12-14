/**
 * Buscador que filtra los productos en tiempo real mientras el usuario escribe.
 * @param searchTerm texto actual de busqueda
 * @param onSearch funcion que recibe el nuevo texto
 */
function SearchBar({ searchTerm, onSearch }) {
  return (
    <input
      type="search"
      className="buscador"
      placeholder="Buscar por nombre o categoria"
      aria-label="Buscar productos"
      value={searchTerm}
      maxLength={100}
      onChange={(evento) => onSearch(evento.target.value)}
    />
  )
}

export default SearchBar
