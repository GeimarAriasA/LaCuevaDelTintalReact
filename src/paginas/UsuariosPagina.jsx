import { useCallback, useEffect, useState } from 'react'
import DataTable from '../componentes/DataTable'
import Button from '../componentes/ui/Button'
import Badge from '../componentes/ui/Badge'
import Input from '../componentes/ui/Input'
import Modal from '../componentes/ui/Modal'
import * as api from '../servicios/api'
import { validarUsuario } from '../utilidades/validaciones'

const VACIO = { nombre: '', correo: '', contrasena: '', idRol: '' }

/**
 * Pagina de usuarios (HU-017) y de permisos por rol (HU-018).
 * @param usuarioActual usuario con sesion iniciada (no se puede desactivar a si mismo)
 */
function UsuariosPagina({ usuarioActual }) {
  const [usuarios, setUsuarios] = useState([])
  const [roles, setRoles] = useState([])
  const [permisos, setPermisos] = useState([])
  const [aviso, setAviso] = useState(null)
  // null o { usuario } cuando el formulario esta abierto (usuario null = nuevo)
  const [formulario, setFormulario] = useState(null)
  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState({})

  const mostrarError = (excepcion) => setAviso({ tipo: 'error', texto: excepcion.message })

  const cargar = useCallback(() =>
    Promise.all([api.listarUsuarios(), api.listarRoles(), api.listarPermisos()])
      .then(([listaUsuarios, listaRoles, listaPermisos]) => {
        setUsuarios(listaUsuarios)
        setRoles(listaRoles)
        setPermisos(listaPermisos)
      })
      .catch(mostrarError), [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const abrir = (usuario) => {
    setDatos(usuario ? { nombre: usuario.nombre, correo: usuario.correo, contrasena: '', idRol: usuario.idRol } : VACIO)
    setErrores({})
    setFormulario({ usuario })
  }

  const cambiar = (evento) => setDatos({ ...datos, [evento.target.name]: evento.target.value })

  const guardar = async (evento) => {
    evento.preventDefault()
    const editando = formulario.usuario
    const encontrados = validarUsuario(datos, !editando)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) {
      return
    }
    const cuerpo = { ...datos, idRol: Number(datos.idRol), contrasena: datos.contrasena || null }
    try {
      if (editando) {
        await api.actualizarUsuario(editando.idUsuario, cuerpo)
      } else {
        await api.crearUsuario(cuerpo)
      }
      setFormulario(null)
      setAviso({ tipo: 'exito', texto: `Usuario ${datos.nombre} ${editando ? 'actualizado' : 'creado'} correctamente` })
      cargar()
    } catch (excepcion) {
      setErrores(excepcion.errores || {})
      mostrarError(excepcion)
    }
  }

  const cambiarEstado = async (usuario) => {
    try {
      await api.cambiarEstadoUsuario(usuario.idUsuario, !usuario.activo)
      setAviso({ tipo: 'exito', texto: `Usuario ${usuario.nombre} ${usuario.activo ? 'desactivado' : 'activado'}` })
      cargar()
    } catch (excepcion) {
      mostrarError(excepcion)
    }
  }

  // Marca o desmarca un permiso de un rol en pantalla; se guarda con el boton del rol
  const alternarPermiso = (idRol, permiso) =>
    setRoles(roles.map((rol) => {
      if (rol.idRol !== idRol) {
        return rol
      }
      const tiene = rol.permisos.some((p) => p.idPermiso === permiso.idPermiso)
      return { ...rol, permisos: tiene ? rol.permisos.filter((p) => p.idPermiso !== permiso.idPermiso) : [...rol.permisos, permiso] }
    }))

  const guardarPermisos = async (rol) => {
    try {
      await api.asignarPermisos(rol.idRol, rol.permisos.map((p) => p.idPermiso))
      setAviso({ tipo: 'exito', texto: `Permisos del rol ${rol.nombre} guardados. Aplican desde el proximo inicio de sesion.` })
      cargar()
    } catch (excepcion) {
      mostrarError(excepcion)
    }
  }

  return (
    <>
      {aviso && <div className={`aviso ${aviso.tipo}`} onClick={() => setAviso(null)}>{aviso.texto}</div>}
      <section className="panel">
        <div className="panel-encabezado">
          <h2>Usuarios</h2>
          <Button onClick={() => abrir(null)}>+ Nuevo usuario</Button>
        </div>
        <DataTable rows={usuarios} rowKey="idUsuario"
          columns={[
            { key: 'nombre', title: 'Nombre' },
            { key: 'correo', title: 'Correo' },
            { key: 'rol', title: 'Rol' },
            { key: 'activo', title: 'Estado', render: (u) => <Badge status={u.activo ? 'Activo' : 'Inactivo'} /> },
          ]}
          actions={(usuario) => (
            <>
              <Button size="pequeno" variant="secundario" onClick={() => abrir(usuario)}>Editar</Button>
              {usuario.idUsuario !== usuarioActual.idUsuario && (
                <Button size="pequeno" variant={usuario.activo ? 'peligro' : 'primario'} onClick={() => cambiarEstado(usuario)}>
                  {usuario.activo ? 'Desactivar' : 'Activar'}
                </Button>
              )}
            </>
          )} />
      </section>

      <section className="panel">
        <h2>Permisos por rol</h2>
        <div className="roles">
          {roles.map((rol) => (
            <fieldset key={rol.idRol} className="rol">
              <legend>{rol.nombre}</legend>
              {permisos.map((permiso) => (
                <label key={permiso.idPermiso} className="casilla">
                  <input type="checkbox" checked={rol.permisos.some((p) => p.idPermiso === permiso.idPermiso)}
                    onChange={() => alternarPermiso(rol.idRol, permiso)} />
                  {permiso.nombre}
                </label>
              ))}
              <Button size="pequeno" onClick={() => guardarPermisos(rol)}>Guardar permisos</Button>
            </fieldset>
          ))}
        </div>
      </section>

      <Modal isOpen={Boolean(formulario)} onClose={() => setFormulario(null)} title={formulario?.usuario ? 'Editar usuario' : 'Nuevo usuario'}>
        <form onSubmit={guardar} noValidate>
          <div className="rejilla-formulario">
            <Input label="Nombre" name="nombre" value={datos.nombre} onChange={cambiar} error={errores.nombre} required maxLength={100} />
            <Input label="Correo" name="correo" type="email" value={datos.correo} onChange={cambiar} error={errores.correo} required maxLength={100} />
            <Input label={formulario?.usuario ? 'Nueva contrasena (opcional)' : 'Contrasena'} name="contrasena" type="password"
              value={datos.contrasena} onChange={cambiar} error={errores.contrasena} required={!formulario?.usuario} maxLength={64} />
            <Input label="Rol" name="idRol" value={datos.idRol} onChange={cambiar} error={errores.idRol} required
              options={roles.map((rol) => ({ value: rol.idRol, label: rol.nombre }))} />
          </div>
          <div className="botones">
            <Button type="submit">Guardar</Button>
            <Button variant="enlace" onClick={() => setFormulario(null)}>Cancelar</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default UsuariosPagina
