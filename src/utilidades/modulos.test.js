import { describe, expect, it } from 'vitest'
import { validarItems, validarTercero, validarUsuario } from './validaciones'

describe('clientes y proveedores (HU-013, HU-014)', () => {
  it('acepta un cliente valido', () => {
    expect(validarTercero({ nombre: 'Carlos Ruiz', identificacion: '1040404040', correo: 'c@correo.com' }, 'clientes')).toEqual({})
  })

  it('rechaza identificacion con letras y correo invalido', () => {
    const errores = validarTercero({ nombre: 'Carlos', identificacion: 'ABC', correo: 'no-es-correo' }, 'clientes')
    expect(errores).toHaveProperty('identificacion')
    expect(errores).toHaveProperty('correo')
  })

  it('el NIT del proveedor admite guion', () => {
    expect(validarTercero({ nombre: 'Licores del Sur SAS', identificacion: '900404040-1' }, 'proveedores')).toEqual({})
  })
})

describe('productos de compras y ventas (HU-008, HU-010)', () => {
  it('exige al menos un producto', () => {
    expect(validarItems([], false)).toBe('Agregue al menos un producto')
  })

  it('no permite productos repetidos ni cantidades en cero', () => {
    expect(validarItems([{ idProducto: 1, cantidad: 2 }, { idProducto: 1, cantidad: 1 }], false)).toMatch('No repita')
    expect(validarItems([{ idProducto: 1, cantidad: 0 }], false)).toMatch('cantidades')
  })

  it('en compras exige precio unitario', () => {
    expect(validarItems([{ idProducto: 1, cantidad: 2, precioUnitario: '' }], true)).toMatch('precio')
    expect(validarItems([{ idProducto: 1, cantidad: 2, precioUnitario: 2500 }], true)).toBe('')
  })
})

describe('usuarios (HU-017)', () => {
  const valido = { nombre: 'Laura Gomez', correo: 'laura@cuevatintal.com', contrasena: 'Cajera2026', idRol: 2 }

  it('acepta un usuario nuevo valido', () => {
    expect(validarUsuario(valido, true)).toEqual({})
  })

  it('la contrasena es obligatoria solo al crear', () => {
    expect(validarUsuario({ ...valido, contrasena: '' }, true)).toHaveProperty('contrasena')
    expect(validarUsuario({ ...valido, contrasena: '' }, false)).toEqual({})
  })

  it('la contrasena debe tener letras y numeros', () => {
    expect(validarUsuario({ ...valido, contrasena: 'solamenteletras' }, true).contrasena).toMatch('letra y un numero')
  })
})
