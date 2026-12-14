/**
 * Tarjeta con un indicador numerico del inventario.
 * @param trend 'alerta' resalta la tarjeta en color de advertencia
 */
function MetricsCard({ title, value, trend }) {
  return (
    <div className={`metrica ${trend === 'alerta' && value > 0 ? 'alerta' : ''}`}>
      <strong>{value}</strong>
      <span>{title}</span>
    </div>
  )
}

export default MetricsCard
