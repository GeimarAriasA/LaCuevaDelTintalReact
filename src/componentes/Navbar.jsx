/**
 * Barra superior: nombre del establecimiento, modulos permitidos y datos del usuario.
 * @param modulos modulos que puede abrir el usuario [{ id, texto }]
 * @param vista modulo activo
 * @param onChangeView funcion que cambia de modulo
 * @param usuario usuario con sesion iniciada
 * @param onLogout funcion para cerrar sesion
 */
function Navbar({ modulos, vista, onChangeView, usuario, onLogout }) {
  return (
    <header className="navbar">
      <span className="marca">La Cueva del Tintal</span>
      <nav aria-label="Modulos del sistema">
        {modulos.map((modulo) => (
          <button
            key={modulo.id}
            className={vista === modulo.id ? 'activo' : ''}
            onClick={() => onChangeView(modulo.id)}
          >
            {modulo.texto}
          </button>
        ))}
      </nav>
      <div className="usuario-sesion">
        <span>{usuario.nombre} <small>({usuario.rol})</small></span>
        <button onClick={onLogout}>Salir</button>
      </div>
    </header>
  )
}

export default Navbar
