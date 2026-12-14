import { useCallback, useEffect, useState } from 'react'
import DataTable from '../componentes/DataTable'
import ItemsEditor from '../componentes/ItemsEditor'
import Button from '../componentes/ui/Button'
import Input from '../componentes/ui/Input'
import Modal from '../componentes/ui/Modal'
import * as api from '../servicios/api'
import { fechaHoy, formatearFecha, formatearPrecio } from '../utilidades/formato'
import { COLUMNAS_DETALLE } from '../utilidades/columnas'
import { validarItems } from '../utilidades/validaciones'

const FILA_NUEVA = { idProducto: '', cantidad: 1 }

/**
 * Pagina de ventas: registrar ventas que validan existencias y descuentan el inventario (HU-010),
 * consultarlas por fecha (HU-011) y ver el detalle de cada una (HU-012).
 * @param usuario usuario con sesion iniciada (queda como vendedor)
 */
function VentasPagina({ usuario }) {
  const [clientes, setClientes] = useState([])
  const [productos, setProductos] = useState([])
  const [idCliente, setIdCliente] = useState('')
  const [items, setItems] = useState([FILA_NUEVA])
  const [filtros, setFiltros] = useState({ desde: fechaHoy(), hasta: fechaHoy() })
  const [ventas, setVentas] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [aviso, setAviso] = useState(null)

  const consultar = useCallback((valores) =>
    api.listarVentas(valores).then(setVentas).catch((e) => setAviso({ tipo: 'error', texto: e.message })), [])

  // Solo se pueden vender productos activos
  const cargarProductos = useCallback(() =>
    api.listarProductos().then((lista) => setProductos(lista.filter((p) => p.activo))), [])

  useEffect(() => {
    api.listarTerceros('clientes').then(setClientes).catch((e) => setAviso({ tipo: 'error', texto: e.message }))
    cargarProductos()
    consultar({ desde: fechaHoy(), hasta: fechaHoy() })
  }, [cargarProductos, consultar])

  const registrar = async (evento) => {
    evento.preventDefault()
    const error = validarItems(items, false)
    if (error) {
      setAviso({ tipo: 'error', texto: error })
      return
    }
    try {
      const venta = await api.registrarVenta({
        idCliente: idCliente ? Number(idCliente) : null,
        idUsuario: usuario.idUsuario,
        productos: items.map((i) => ({ idProducto: Number(i.idProducto), cantidad: Number(i.cantidad) })),
      })
      setAviso({ tipo: 'exito', texto: `Venta #${venta.idVenta} registrada por ${formatearPrecio(venta.total)}` })
      setItems([FILA_NUEVA])
      setIdCliente('')
      cargarProductos()
      consultar(filtros)
    } catch (excepcion) {
      setAviso({ tipo: 'error', texto: excepcion.message })
    }
  }

  const verDetalle = async (idVenta) => {
    try {
      setDetalle(await api.consultarVenta(idVenta))
    } catch (excepcion) {
      setAviso({ tipo: 'error', texto: excepcion.message })
    }
  }

  const cambiarFiltro = (evento) => setFiltros({ ...filtros, [evento.target.name]: evento.target.value })

  return (
    <>
      {aviso && <div className={`aviso ${aviso.tipo}`} onClick={() => setAviso(null)}>{aviso.texto}</div>}
      <section className="panel">
        <h2>Registrar venta</h2>
        <form onSubmit={registrar} noValidate>
          <Input label="Cliente" name="idCliente" value={idCliente} placeholder="Cliente general"
            options={clientes.map((c) => ({ value: c.idCliente, label: `${c.nombre} (${c.identificacion})` }))}
            onChange={(evento) => setIdCliente(evento.target.value)} />
          <ItemsEditor items={items} products={productos} withPrice={false} onChange={setItems} />
          <div className="botones">
            <Button type="submit">Registrar venta</Button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Ventas por fecha</h2>
        <form className="filtros" onSubmit={(evento) => { evento.preventDefault(); consultar(filtros) }}>
          <Input label="Desde" name="desde" type="date" value={filtros.desde} onChange={cambiarFiltro} />
          <Input label="Hasta" name="hasta" type="date" value={filtros.hasta} onChange={cambiarFiltro} />
          <Button type="submit" variant="secundario">Consultar</Button>
        </form>
        <DataTable rows={ventas} rowKey="idVenta" emptyText="No hay ventas en ese periodo"
          columns={[
            { key: 'idVenta', title: 'N.' },
            { key: 'fecha', title: 'Fecha', render: (v) => formatearFecha(v.fecha) },
            { key: 'cliente', title: 'Cliente' },
            { key: 'vendedor', title: 'Vendedor' },
            { key: 'total', title: 'Total', numero: true, render: (v) => formatearPrecio(v.total) },
          ]}
          actions={(venta) => <Button size="pequeno" variant="secundario" onClick={() => verDetalle(venta.idVenta)}>Ver detalle</Button>} />
      </section>

      <Modal isOpen={Boolean(detalle)} onClose={() => setDetalle(null)} title={`Venta #${detalle?.idVenta}`} ancho="ancho">
        {detalle && (
          <>
            <p><strong>Cliente:</strong> {detalle.cliente} | <strong>Vendedor:</strong> {detalle.vendedor} | <strong>Fecha:</strong> {formatearFecha(detalle.fecha)}</p>
            <DataTable columns={COLUMNAS_DETALLE} rows={detalle.productos} rowKey="idProducto" />
            <p className="total-detalle">Total: {formatearPrecio(detalle.total)}</p>
          </>
        )}
      </Modal>
    </>
  )
}

export default VentasPagina
