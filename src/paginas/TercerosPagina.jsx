import { useCallback, useEffect, useState } from 'react'
import DataTable from '../componentes/DataTable'
import SearchBar from '../componentes/SearchBar'
import Button from '../componentes/ui/Button'
import Input from '../componentes/ui/Input'
import Modal from '../componentes/ui/Modal'
import * as api from '../servicios/api'
import { validarTercero } from '../utilidades/validaciones'

/** Textos y campos de cada tipo de tercero. */
const CONFIGURACION = {
  clientes: { titulo: 'Clientes', singular: 'cliente', id: 'idCliente', etiquetaId: 'Identificacion (cedula)' },
  proveedores: { titulo: 'Proveedores', singular: 'proveedor', id: 'idProveedor', etiquetaId: 'NIT o cedula' },
}

const VACIO = { nombre: '', identificacion: '', telefono: '', correo: '', direccion: '' }

/**
 * Pagina reutilizable para gestionar clientes (HU-013) o proveedores (HU-014):
 * listar, buscar, registrar, actualizar y eliminar sin identificaciones repetidas.
 * @param tipo 'clientes' o 'proveedores'
 */
function TercerosPagina({ tipo }) {
  const config = CONFIGURACION[tipo]
  const [registros, setRegistros] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [aviso, setAviso] = useState(null)
  // Ventana abierta: { tipo: 'formulario' | 'eliminar', registro }
  const [ventana, setVentana] = useState(null)
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState({})

  const cargar = useCallback(() =>
    api.listarTerceros(tipo).then(setRegistros).catch((e) => setAviso({ tipo: 'error', texto: e.message })), [tipo])

  useEffect(() => {
    cargar()
  }, [cargar])

  const abrirFormulario = (registro) => {
    setDatos(registro ? { ...VACIO, ...registro } : VACIO)
    setErrores({})
    setVentana({ tipo: 'formulario', registro })
  }

  const cambiar = (evento) => setDatos({ ...datos, [evento.target.name]: evento.target.value })

  const guardar = async (evento) => {
    evento.preventDefault()
    const encontrados = validarTercero(datos, tipo)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) {
      return
    }
    const editando = ventana.registro
    try {
      if (editando) {
        await api.actualizarTercero(tipo, editando[config.id], datos)
      } else {
        await api.crearTercero(tipo, datos)
      }
      setVentana(null)
      setAviso({ tipo: 'exito', texto: `El ${config.singular} ${datos.nombre} se ${editando ? 'actualizo' : 'registro'} correctamente` })
      cargar()
    } catch (excepcion) {
      setErrores(excepcion.errores || {})
      setAviso({ tipo: 'error', texto: excepcion.message })
    }
  }

  const eliminar = async () => {
    const { registro } = ventana
    setVentana(null)
    try {
      await api.eliminarTercero(tipo, registro[config.id])
      setAviso({ tipo: 'exito', texto: `El ${config.singular} ${registro.nombre} se elimino` })
      cargar()
    } catch (excepcion) {
      setAviso({ tipo: 'error', texto: excepcion.message })
    }
  }

  const texto = busqueda.trim().toLowerCase()
  const filtrados = registros.filter((r) => !texto || r.nombre.toLowerCase().includes(texto) || r.identificacion.includes(texto))

  const columnas = [
    { key: 'nombre', title: 'Nombre' },
    { key: 'identificacion', title: config.etiquetaId },
    { key: 'telefono', title: 'Telefono' },
    { key: 'correo', title: 'Correo' },
    ...(tipo === 'proveedores' ? [{ key: 'direccion', title: 'Direccion' }] : []),
  ]

  return (
    <section className="panel">
      <div className="panel-encabezado">
        <h2>{config.titulo}</h2>
        <Button onClick={() => abrirFormulario(null)}>+ Nuevo {config.singular}</Button>
      </div>
      {aviso && <div className={`aviso ${aviso.tipo}`} onClick={() => setAviso(null)}>{aviso.texto}</div>}
      <div className="barra-herramientas">
        <SearchBar searchTerm={busqueda} onSearch={setBusqueda} />
      </div>
      <DataTable columns={columnas} rows={filtrados} rowKey={config.id}
        emptyText={`No hay ${config.titulo.toLowerCase()} registrados`}
        actions={(registro) => (
          <>
            <Button size="pequeno" variant="secundario" onClick={() => abrirFormulario(registro)}>Editar</Button>
            <Button size="pequeno" variant="peligro" onClick={() => setVentana({ tipo: 'eliminar', registro })}>Eliminar</Button>
          </>
        )} />

      <Modal isOpen={ventana?.tipo === 'formulario'} onClose={() => setVentana(null)}
        title={`${ventana?.registro ? 'Editar' : 'Nuevo'} ${config.singular}`}>
        <form onSubmit={guardar} noValidate>
          <div className="rejilla-formulario">
            <Input label="Nombre" name="nombre" value={datos.nombre} onChange={cambiar} error={errores.nombre} required maxLength={100} />
            <Input label={config.etiquetaId} name="identificacion" value={datos.identificacion} onChange={cambiar} error={errores.identificacion} required maxLength={20} />
            <Input label="Telefono" name="telefono" value={datos.telefono} onChange={cambiar} error={errores.telefono} maxLength={20} />
            <Input label="Correo" name="correo" type="email" value={datos.correo} onChange={cambiar} error={errores.correo} maxLength={100} />
            {tipo === 'proveedores' && (
              <Input label="Direccion" name="direccion" value={datos.direccion} onChange={cambiar} error={errores.direccion} maxLength={150} />
            )}
          </div>
          <div className="botones">
            <Button type="submit">Guardar</Button>
            <Button variant="enlace" onClick={() => setVentana(null)}>Cancelar</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={ventana?.tipo === 'eliminar'} onClose={() => setVentana(null)} title={`Eliminar ${config.singular}`}>
        <p>Seguro que desea eliminar a <strong>{ventana?.registro?.nombre}</strong>?</p>
        <div className="botones">
          <Button variant="peligro" onClick={eliminar}>Eliminar</Button>
          <Button variant="enlace" onClick={() => setVentana(null)}>Cancelar</Button>
        </div>
      </Modal>
    </section>
  )
}

export default TercerosPagina
