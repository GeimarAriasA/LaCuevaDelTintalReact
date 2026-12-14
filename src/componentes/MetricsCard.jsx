/**
 * Tarjeta con un indicador numerico del inventario.
 * Es un boton: al hacer clic filtra la lista de productos segun el indicador.
 * @param trend 'alerta' resalta la tarjeta en color de advertencia
 * @param selected indica si el filtro de esta tarjeta esta aplicado
 * @param onClick funcion que aplica el filtro de la tarjeta
 */
function MetricsCard({ title, value, trend, selected = false, onClick }) {
  return (
    <button
      type="button"
      className={`metrica ${trend === 'alerta' && value > 0 ? 'alerta' : ''} ${selected ? 'seleccionada' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
      title={`Ver ${title.toLowerCase()}`}
    >
      <strong>{value}</strong>
      <span>{title}</span>
    </button>
  )
}

export default MetricsCard
