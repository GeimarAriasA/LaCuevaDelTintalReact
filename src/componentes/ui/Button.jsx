/**
 * Boton reutilizable con estilos uniformes.
 * @param variant 'primario' | 'secundario' | 'peligro' | 'enlace'
 * @param size 'normal' | 'pequeno'
 */
function Button({ variant = 'primario', size = 'normal', type = 'button', onClick, disabled = false, children }) {
  return (
    <button type={type} className={`boton ${variant} ${size}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export default Button
