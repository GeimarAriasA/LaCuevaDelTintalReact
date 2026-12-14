/**
 * Modulos de la aplicacion y el permiso que necesita cada uno (HU-018).
 * El menu solo muestra los modulos cuyo permiso tiene el rol del usuario.
 */
export const MODULOS = [
  { id: 'productos', texto: 'Productos', permiso: 'PRODUCTOS' },
  { id: 'inventario', texto: 'Inventario', permiso: 'INVENTARIO' },
  { id: 'compras', texto: 'Compras', permiso: 'COMPRAS' },
  { id: 'ventas', texto: 'Ventas', permiso: 'VENTAS' },
  { id: 'clientes', texto: 'Clientes', permiso: 'CLIENTES' },
  { id: 'proveedores', texto: 'Proveedores', permiso: 'PROVEEDORES' },
  { id: 'reportes', texto: 'Reportes', permiso: 'REPORTES' },
  { id: 'usuarios', texto: 'Usuarios', permiso: 'USUARIOS' },
]

/** Indica si el usuario tiene un permiso. */
export function tienePermiso(usuario, permiso) {
  return Boolean(usuario?.activo && usuario.permisos?.includes(permiso))
}

/** Devuelve los modulos que puede abrir el usuario, en el orden del menu. */
export function modulosPermitidos(usuario) {
  return MODULOS.filter((modulo) => tienePermiso(usuario, modulo.permiso))
}

/** Devuelve el modulo pedido si esta permitido; si no, el primero permitido (o null). */
export function moduloInicial(usuario, solicitado) {
  const permitidos = modulosPermitidos(usuario)
  return permitidos.find((modulo) => modulo.id === solicitado)?.id ?? permitidos[0]?.id ?? null
}
