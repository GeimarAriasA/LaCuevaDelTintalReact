/** Funciones para mostrar precios y fechas en formato colombiano. */

const formatoPesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

/** Convierte un numero en pesos colombianos, por ejemplo 65000 -> "$ 65.000". */
export function formatearPrecio(valor) {
  return formatoPesos.format(Number(valor) || 0)
}

/** Convierte una fecha ISO del backend en "dd/mm/aaaa hh:mm". */
export function formatearFecha(fechaIso) {
  if (!fechaIso) {
    return '-'
  }
  return new Date(fechaIso).toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Fecha local de hoy en formato aaaa-mm-dd (para los filtros de fecha). */
export function fechaHoy(fecha = new Date()) {
  const dos = (numero) => String(numero).padStart(2, '0')
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`
}

/** Primer dia del mes actual en formato aaaa-mm-dd. */
export function inicioDeMes(fecha = new Date()) {
  return fechaHoy(new Date(fecha.getFullYear(), fecha.getMonth(), 1))
}
