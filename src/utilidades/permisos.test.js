import { describe, expect, it } from 'vitest'
import { moduloInicial, modulosPermitidos, tienePermiso } from './permisos'

const cajero = { activo: true, permisos: ['VENTAS', 'CLIENTES', 'PRODUCTOS'] }

describe('permisos por rol (HU-018)', () => {
  it('el menu muestra solo los modulos permitidos y en orden', () => {
    expect(modulosPermitidos(cajero).map((m) => m.id)).toEqual(['productos', 'ventas', 'clientes'])
  })

  it('un usuario inactivo o sin sesion no tiene permisos', () => {
    expect(tienePermiso({ ...cajero, activo: false }, 'VENTAS')).toBe(false)
    expect(modulosPermitidos(null)).toEqual([])
  })

  it('si pide un modulo no permitido abre el primero permitido', () => {
    expect(moduloInicial(cajero, 'usuarios')).toBe('productos')
    expect(moduloInicial(cajero, 'ventas')).toBe('ventas')
    expect(moduloInicial({ activo: true, permisos: [] }, 'ventas')).toBeNull()
  })
})
