/** Colores de cada estado. */
const CLASES = {
  Activo: 'verde',
  Inactivo: 'gris',
  'Stock bajo': 'rojo',
  Entrada: 'verde',
  Salida: 'naranja',
}

/**
 * Etiqueta de color para identificar rapidamente el estado de un producto o movimiento.
 * @param status texto del estado, por ejemplo "Activo" o "Stock bajo"
 */
function Badge({ status }) {
  return <span className={`badge ${CLASES[status] || 'gris'}`}>{status}</span>
}

export default Badge
