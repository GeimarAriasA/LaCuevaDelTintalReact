import { useState } from 'react'
import CategoryFilter from './componentes/CategoryFilter'
import InventoryTable from './componentes/InventoryTable'
import MetricsCard from './componentes/MetricsCard'
import MovementForm from './componentes/MovementForm'
import Navbar from './componentes/Navbar'
import ProductForm from './componentes/ProductForm'
import ProductGrid from './componentes/ProductGrid'
import SearchBar from './componentes/SearchBar'
import StockAlert from './componentes/StockAlert'
import Button from './componentes/ui/Button'
import Modal from './componentes/ui/Modal'
import { useProductos } from './hooks/useProductos'
import * as api from './servicios/api'

/**
 * Componente principal del modulo de productos.
 * Guarda el estado compartido (filtros, producto seleccionado y ventanas abiertas)
 * y lo entrega a los componentes hijos por props.
 */
function App() {
  const { productos, categorias, cargando, error, recargar } = useProductos()
  const [vista, setVista] = useState('catalogo')
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('')
  // Filtro elegido desde las tarjetas de indicadores: 'todos' | 'activos' | 'stockBajo'
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [aviso, setAviso] = useState(null)
  // Ventana abierta: { tipo: 'formulario' | 'movimientos' | 'eliminar', producto }
  const [ventana, setVentana] = useState(null)

  const cerrarVentana = () => setVentana(null)
  const mostrarAviso = (tipo, texto) => setAviso({ tipo, texto })

  // HU-002: filtro en tiempo real por nombre o categoria y por la categoria elegida
  const texto = busqueda.trim().toLowerCase()
  const filtrados = productos.filter((producto) =>
    (filtroEstado !== 'activos' || producto.activo) &&
    (filtroEstado !== 'stockBajo' || (producto.activo && producto.stockBajo)) &&
    (!categoria || producto.categoria === categoria) &&
    (!texto || producto.nombre.toLowerCase().includes(texto) || producto.categoria.toLowerCase().includes(texto)))

  // HU-001 y HU-003: registrar o actualizar
  const guardarProducto = async (datos) => {
    const editando = ventana.producto
    const guardado = editando
      ? await api.actualizarProducto(editando.idProducto, datos)
      : await api.registrarProducto(datos)
    await recargar()
    cerrarVentana()
    mostrarAviso('exito', `Producto ${guardado.nombre} ${editando ? 'actualizado' : 'registrado'} correctamente`)
  }

  // HU-004: desactivar o activar sin perder los datos del producto
  const cambiarEstado = async (producto) => {
    try {
      await api.actualizarProducto(producto.idProducto, {
        ...producto,
        estado: !producto.activo,
      })
      await recargar()
      mostrarAviso('exito', `Producto ${producto.nombre} ${producto.activo ? 'desactivado' : 'activado'}`)
    } catch (excepcion) {
      mostrarAviso('error', excepcion.message)
    }
  }

  // HU-006: registrar una entrada o salida y actualizar el producto abierto
  const guardarMovimiento = async (idProducto, movimiento) => {
    const actualizado = await api.registrarMovimiento(idProducto, movimiento)
    await recargar()
    setVentana({ tipo: 'movimientos', producto: actualizado })
    return actualizado
  }

  const eliminar = async () => {
    const { producto } = ventana
    try {
      await api.eliminarProducto(producto.idProducto)
      await recargar()
      mostrarAviso('exito', `Producto ${producto.nombre} eliminado`)
    } catch (excepcion) {
      mostrarAviso('error', excepcion.message)
    }
    cerrarVentana()
  }

  // Al seleccionar una tarjeta se muestra el catalogo con ese filtro.
  // "Productos registrados" ademas limpia la busqueda y la categoria para ver todo.
  const seleccionarIndicador = (filtro) => {
    setVista('catalogo')
    setFiltroEstado(filtro)
    if (filtro === 'todos') {
      setBusqueda('')
      setCategoria('')
    }
  }

  const acciones = {
    onEdit: (producto) => setVentana({ tipo: 'formulario', producto }),
    onToggle: cambiarEstado,
    onMovements: (producto) => setVentana({ tipo: 'movimientos', producto }),
    onDelete: (producto) => setVentana({ tipo: 'eliminar', producto }),
  }

  return (
    <>
      <Navbar vista={vista} onChangeView={setVista} />
      <main className="contenedor">
        <section className="metricas">
          <MetricsCard title="Productos registrados" value={productos.length}
            selected={vista === 'catalogo' && filtroEstado === 'todos'} onClick={() => seleccionarIndicador('todos')} />
          <MetricsCard title="Productos activos" value={productos.filter((p) => p.activo).length}
            selected={vista === 'catalogo' && filtroEstado === 'activos'} onClick={() => seleccionarIndicador('activos')} />
          <MetricsCard title="Con stock bajo" value={productos.filter((p) => p.activo && p.stockBajo).length} trend="alerta"
            selected={vista === 'catalogo' && filtroEstado === 'stockBajo'} onClick={() => seleccionarIndicador('stockBajo')} />
        </section>

        {error && <div className="aviso error">{error}</div>}
        {aviso && (
          <div className={`aviso ${aviso.tipo}`} onClick={() => setAviso(null)}>{aviso.texto}</div>
        )}
        {cargando && <p className="vacio">Cargando productos...</p>}

        {!cargando && vista === 'catalogo' && (
          <>
            <div className="barra-herramientas">
              <SearchBar searchTerm={busqueda} onSearch={setBusqueda} />
              <Button onClick={() => setVentana({ tipo: 'formulario', producto: null })}>+ Nuevo producto</Button>
            </div>
            <CategoryFilter categories={categorias} selectedCategory={categoria} onSelectCategory={setCategoria} />
            <ProductGrid products={filtrados} {...acciones} />
          </>
        )}

        {!cargando && vista === 'inventario' && (
          <>
            <StockAlert products={productos} />
            <InventoryTable products={productos} onEditStock={acciones.onMovements} />
          </>
        )}
      </main>

      <footer className="pie">Sistema de Informacion para Bar y Servicios de Licor La Cueva del Tintal - SENA ADSO - 2026</footer>

      <Modal isOpen={ventana?.tipo === 'formulario'} onClose={cerrarVentana} title={ventana?.producto ? 'Editar producto' : 'Nuevo producto'}>
        {ventana?.tipo === 'formulario' && (
          <ProductForm product={ventana.producto} categories={categorias} onSave={guardarProducto} onCancel={cerrarVentana} />
        )}
      </Modal>

      <Modal isOpen={ventana?.tipo === 'movimientos'} onClose={cerrarVentana} title="Entradas y salidas de inventario" ancho="ancho">
        {ventana?.tipo === 'movimientos' && <MovementForm product={ventana.producto} onSave={guardarMovimiento} />}
      </Modal>

      <Modal isOpen={ventana?.tipo === 'eliminar'} onClose={cerrarVentana} title="Eliminar producto">
        <p>Seguro que desea eliminar <strong>{ventana?.producto?.nombre}</strong>? Esta accion no se puede deshacer.</p>
        <div className="botones">
          <Button variant="peligro" onClick={eliminar}>Eliminar</Button>
          <Button variant="enlace" onClick={cerrarVentana}>Cancelar</Button>
        </div>
      </Modal>
    </>
  )
}

export default App
