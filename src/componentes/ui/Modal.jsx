import { useEffect } from 'react'

/**
 * Ventana emergente sobre la pantalla actual.
 * Se cierra con la X, con la tecla Escape o haciendo clic fuera de ella.
 */
function Modal({ isOpen, onClose, title, children, ancho = 'normal' }) {
  // Escucha la tecla Escape solo mientras el modal esta abierto
  useEffect(() => {
    if (!isOpen) {
      return undefined
    }
    const alPresionarTecla = (evento) => {
      if (evento.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', alPresionarTecla)
    return () => window.removeEventListener('keydown', alPresionarTecla)
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  return (
    <div className="fondo-modal" onClick={onClose}>
      <div
        className={`modal ${ancho}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal"
        onClick={(evento) => evento.stopPropagation()}
      >
        <header className="modal-encabezado">
          <h2 id="titulo-modal">{title}</h2>
          <button className="cerrar" onClick={onClose} aria-label="Cerrar">
            &times;
          </button>
        </header>
        <div className="modal-cuerpo">{children}</div>
      </div>
    </div>
  )
}

export default Modal
