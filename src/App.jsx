import { useState } from 'react'
import LoginForm from './componentes/LoginForm'
import Navbar from './componentes/Navbar'
import { useSesion } from './hooks/useSesion'
import ComprasPagina from './paginas/ComprasPagina'
import ProductosPagina from './paginas/ProductosPagina'
import ReportesPagina from './paginas/ReportesPagina'
import TercerosPagina from './paginas/TercerosPagina'
import UsuariosPagina from './paginas/UsuariosPagina'
import VentasPagina from './paginas/VentasPagina'
import { moduloInicial, modulosPermitidos } from './utilidades/permisos'

/**
 * Componente raiz: integra los modulos del sistema.
 * Sin sesion muestra el inicio de sesion; con sesion muestra el menu con los
 * modulos que permite el rol del usuario (HU-017 y HU-018) y la pagina elegida.
 */
function App() {
  const { usuario, entrar, salir } = useSesion()
  const [vistaSolicitada, setVistaSolicitada] = useState('productos')

  if (!usuario) {
    return <LoginForm onLogin={entrar} />
  }

  // Si el modulo pedido no esta permitido se abre el primero que si lo este
  const vista = moduloInicial(usuario, vistaSolicitada)
  const paginas = {
    productos: <ProductosPagina vista="productos" onChangeView={setVistaSolicitada} />,
    inventario: <ProductosPagina vista="inventario" onChangeView={setVistaSolicitada} />,
    compras: <ComprasPagina usuario={usuario} />,
    ventas: <VentasPagina usuario={usuario} />,
    clientes: <TercerosPagina key="clientes" tipo="clientes" />,
    proveedores: <TercerosPagina key="proveedores" tipo="proveedores" />,
    reportes: <ReportesPagina />,
    usuarios: <UsuariosPagina usuarioActual={usuario} />,
  }

  return (
    <>
      <Navbar modulos={modulosPermitidos(usuario)} vista={vista} onChangeView={setVistaSolicitada}
        usuario={usuario} onLogout={salir} />
      <main className="contenedor">
        {vista ? paginas[vista] : <div className="aviso advertencia">Su rol no tiene modulos asignados. Contacte al administrador.</div>}
      </main>
      <footer className="pie">Sistema de Informacion para Bar y Servicios de Licor La Cueva del Tintal - SENA ADSO - 2026</footer>
    </>
  )
}

export default App
