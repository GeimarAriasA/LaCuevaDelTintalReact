import { useCallback, useEffect, useState } from 'react'
import DataTable from '../componentes/DataTable'
import Button from '../componentes/ui/Button'
import Badge from '../componentes/ui/Badge'
import Input from '../componentes/ui/Input'
import * as api from '../servicios/api'
import { fechaHoy, formatearPrecio, inicioDeMes } from '../utilidades/formato'

/** Tarjeta de indicador de solo lectura. */
function Indicador({ titulo, valor, alerta = false }) {
  return (
    <div className={`metrica fija ${alerta ? 'alerta' : ''}`}>
      <strong>{valor}</strong>
      {titulo}
    </div>
  )
}

/**
 * Pagina de reportes: ventas de un periodo (HU-015) e inventario actual (HU-016).
 */
function ReportesPagina() {
  const [rango, setRango] = useState({ desde: inicioDeMes(), hasta: fechaHoy() })
  const [ventas, setVentas] = useState(null)
  const [inventario, setInventario] = useState(null)
  const [error, setError] = useState('')

  const consultarVentas = useCallback((valores) =>
    api.reporteVentas(valores.desde, valores.hasta).then((r) => { setVentas(r); setError('') }).catch((e) => setError(e.message)), [])

  useEffect(() => {
    consultarVentas({ desde: inicioDeMes(), hasta: fechaHoy() })
    api.reporteInventario().then(setInventario).catch((e) => setError(e.message))
  }, [consultarVentas])

  const cambiar = (evento) => setRango({ ...rango, [evento.target.name]: evento.target.value })

  return (
    <>
      {error && <div className="aviso error">{error}</div>}
      <section className="panel">
        <h2>Reporte de ventas</h2>
        <form className="filtros" onSubmit={(evento) => { evento.preventDefault(); consultarVentas(rango) }}>
          <Input label="Desde" name="desde" type="date" value={rango.desde} onChange={cambiar} />
          <Input label="Hasta" name="hasta" type="date" value={rango.hasta} onChange={cambiar} />
          <Button type="submit" variant="secundario">Generar</Button>
        </form>
        {ventas && (
          <>
            <div className="metricas">
              <Indicador titulo="Ventas realizadas" valor={ventas.cantidadVentas} />
              <Indicador titulo="Total de ingresos" valor={formatearPrecio(ventas.totalIngresos)} />
              <Indicador titulo="Productos distintos vendidos" valor={ventas.productos.length} />
            </div>
            <DataTable rows={ventas.productos} rowKey="idProducto" emptyText="No hubo ventas en ese periodo"
              columns={[
                { key: 'producto', title: 'Producto' },
                { key: 'unidades', title: 'Unidades vendidas', numero: true },
                { key: 'ingresos', title: 'Ingresos', numero: true, render: (p) => formatearPrecio(p.ingresos) },
              ]} />
          </>
        )}
      </section>

      {inventario && (
        <section className="panel">
          <h2>Reporte de inventario</h2>
          <div className="metricas cuatro">
            <Indicador titulo="Productos" valor={inventario.totalProductos} />
            <Indicador titulo="Unidades en bodega" valor={inventario.totalUnidades} />
            <Indicador titulo="Con stock bajo" valor={inventario.productosConStockBajo} alerta />
            <Indicador titulo="Valor del inventario" valor={formatearPrecio(inventario.valorInventario)} />
          </div>
          <DataTable rows={inventario.productos} rowKey="idProducto"
            columns={[
              { key: 'producto', title: 'Producto' },
              { key: 'categoria', title: 'Categoria' },
              { key: 'cantidadDisponible', title: 'Disponible', numero: true },
              { key: 'stockMinimo', title: 'Stock minimo', numero: true },
              { key: 'estado', title: 'Estado', render: (p) => <Badge status={!p.activo ? 'Inactivo' : p.stockBajo ? 'Stock bajo' : 'Activo'} /> },
            ]} />
        </section>
      )}
    </>
  )
}

export default ReportesPagina
