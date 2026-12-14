/**
 * Barra superior con el nombre del establecimiento y las vistas del modulo.
 * @param vista vista activa: 'catalogo' o 'inventario'
 * @param onChangeView funcion que cambia la vista
 */
function Navbar({ vista, onChangeView }) {
  const opciones = [
    { id: 'catalogo', texto: 'Productos' },
    { id: 'inventario', texto: 'Inventario' },
  ]

  return (
    <header className="navbar">
      <span className="marca">La Cueva del Tintal</span>
      <nav aria-label="Vistas del modulo">
        {opciones.map((opcion) => (
          <button
            key={opcion.id}
            className={vista === opcion.id ? 'activo' : ''}
            onClick={() => onChangeView(opcion.id)}
          >
            {opcion.texto}
          </button>
        ))}
      </nav>
    </header>
  )
}

export default Navbar
