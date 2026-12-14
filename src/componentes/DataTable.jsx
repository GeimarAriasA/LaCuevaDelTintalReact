/**
 * Tabla reutilizable para los listados de los modulos.
 * @param columns columnas [{ key, title, render?, numero? }]
 * @param rows filas a mostrar
 * @param rowKey nombre del campo que identifica cada fila
 * @param actions funcion opcional que recibe la fila y devuelve botones
 * @param emptyText texto cuando no hay filas
 */
function DataTable({ columns, rows, rowKey, actions, emptyText = 'No hay registros' }) {
  if (!rows.length) {
    return <p className="vacio">{emptyText}</p>
  }
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            {columns.map((columna) => (
              <th key={columna.key} className={columna.numero ? 'numero' : ''}>{columna.title}</th>
            ))}
            {actions && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((fila) => (
            <tr key={fila[rowKey]}>
              {columns.map((columna) => (
                <td key={columna.key} className={columna.numero ? 'numero' : ''}>
                  {columna.render ? columna.render(fila) : (fila[columna.key] ?? '-')}
                </td>
              ))}
              {actions && <td className="acciones">{actions(fila)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
