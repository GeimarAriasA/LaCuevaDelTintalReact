import { useCallback, useEffect, useState } from 'react'
import DataTable from '../componentes/DataTable'
import ItemsEditor from '../componentes/ItemsEditor'
import Button from '../componentes/ui/Button'
import Input from '../componentes/ui/Input'
import Modal from '../componentes/ui/Modal'
import * as api from '../servicios/api'
import { fechaHoy, formatearFecha, formatearPrecio, inicioDeMes } from '../utilidades/formato'
import { COLUMNAS_DETALLE } from '../utilidades/columnas'
import { validarItems } from '../utilidades/validaciones'

const FILA_NUEVA = { idProducto: '', cantidad: 1, precioUnitario: '' }

/**
 * Pagina de compras: registrar compras a proveedores, que suman al inventario (HU-008),
 * y consultar el historial por fechas y proveedor (HU-009).
 * @param usuario usuario con sesion iniciada (queda como responsable de la compra)
 */
function ComprasPagina({ usuario }) {
  const [proveedores, setProveedores] = useState([])
  const [productos, setProductos] = useState([])
  const [idProveedor, setIdProveedor] = useState('')
  const [items, setItems] = useState([FILA_NUEVA])
  const [filtros, setFiltros] = useState({ desde: inicioDeMes(), hasta: fechaHoy(), idProveedor: '' })
  const [compras, setCompras] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [aviso, setAviso] = useState(null)

  const consultar = useCallback((valores) =>
    api.listarCompras(valores).then(setCompras).catch((e) => setAviso({ tipo: 'error', texto: e.message })), [])

  useEffect(() => {
    Promise.all([api.listarTerceros('proveedores'), api.listarProductos()])
      .then(([listaProveedores, listaProductos]) => {
        setProveedores(listaProveedores)
        setProductos(listaProductos)
      })
      .catch((e) => setAviso({ tipo: 'error', texto: e.message }))
    consultar({ desde: inicioDeMes(), hasta: fechaHoy() })
  }, [consultar])

  const registrar = async (evento) => {
    evento.preventDefault()
    const error = !idProveedor ? 'Seleccione el proveedor' : validarItems(items, true)
    if (error) {
      setAviso({ tipo: 'error', texto: error })
      return
    }
    try {
      const compra = await api.registrarCompra({
        idProveedor: Number(idProveedor),
        idUsuario: usuario.idUsuario,
        productos: items.map((i) => ({ idProducto: Number(i.idProducto), cantidad: Number(i.cantidad), precioUnitario: Number(i.precioUnitario) })),
      })
      setAviso({ tipo: 'exito', texto: `Compra #${compra.idCompra} registrada por ${formatearPrecio(compra.total)}. El inventario se actualizo.` })
      setItems([FILA_NUEVA])
      setProductos(await api.listarProductos())
      consultar(filtros)
    } catch (excepcion) {
      setAviso({ tipo: 'error', texto: excepcion.message })
    }
  }

  const cambiarFiltro = (evento) => setFiltros({ ...filtros, [evento.target.name]: evento.target.value })
  const opcionesProveedor = proveedores.map((p) => ({ value: p.idProveedor, label: p.nombre }))

  return (
    <>
      {aviso && <div className={`aviso ${aviso.tipo}`} onClick={() => setAviso(null)}>{aviso.texto}</div>}
      <section className="panel">
        <h2>Registrar compra</h2>
        <form onSubmit={registrar} noValidate>
          <Input label="Proveedor" name="idProveedor" value={idProveedor} options={opcionesProveedor}
            onChange={(evento) => setIdProveedor(evento.target.value)} required />
          <ItemsEditor items={items} products={productos} withPrice onChange={setItems} />
          <div className="botones">
            <Button type="submit">Registrar compra</Button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Historial de compras</h2>
        <form className="filtros" onSubmit={(evento) => { evento.preventDefault(); consultar(filtros) }}>
          <Input label="Desde" name="desde" type="date" value={filtros.desde} onChange={cambiarFiltro} />
          <Input label="Hasta" name="hasta" type="date" value={filtros.hasta} onChange={cambiarFiltro} />
          <Input label="Proveedor" name="idProveedor" value={filtros.idProveedor} options={opcionesProveedor}
            placeholder="Todos" onChange={cambiarFiltro} />
          <Button type="submit" variant="secundario">Consultar</Button>
        </form>
        <DataTable rows={compras} rowKey="idCompra" emptyText="No hay compras en ese periodo"
          columns={[
            { key: 'idCompra', title: 'N.' },
            { key: 'fecha', title: 'Fecha', render: (c) => formatearFecha(c.fecha) },
            { key: 'proveedor', title: 'Proveedor' },
            { key: 'registradaPor', title: 'Registrada por' },
            { key: 'total', title: 'Total', numero: true, render: (c) => formatearPrecio(c.total) },
          ]}
          actions={(compra) => <Button size="pequeno" variant="secundario" onClick={() => setDetalle(compra)}>Ver</Button>} />
      </section>

      <Modal isOpen={Boolean(detalle)} onClose={() => setDetalle(null)} title={`Compra #${detalle?.idCompra}`} ancho="ancho">
        {detalle && (
          <>
            <p><strong>Proveedor:</strong> {detalle.proveedor} | <strong>Fecha:</strong> {formatearFecha(detalle.fecha)}</p>
            <DataTable columns={COLUMNAS_DETALLE} rows={detalle.productos} rowKey="idProducto" />
            <p className="total-detalle">Total: {formatearPrecio(detalle.total)}</p>
          </>
        )}
      </Modal>
    </>
  )
}

export default ComprasPagina
