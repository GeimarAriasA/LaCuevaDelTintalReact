import { describe, expect, it } from 'vitest'
import { validarMovimiento, validarProducto } from './validaciones'

// Producto valido de referencia; cada prueba cambia un solo campo
const valido = {
  nombre: 'Ron Viejo de Caldas 8 años',
  idCategoria: '1',
  descripcion: 'Botella 750 ml',
  precioVenta: '65000',
  cantidadDisponible: '10',
  stockMinimo: '5',
}

describe('validarProducto', () => {
  it('acepta un producto con datos correctos', () => {
    expect(validarProducto(valido)).toEqual({})
  })

  it('exige los campos obligatorios', () => {
    const errores = validarProducto({ nombre: '', idCategoria: '', precioVenta: '', cantidadDisponible: '', stockMinimo: '' })
    expect(Object.keys(errores)).toEqual(['nombre', 'idCategoria', 'precioVenta', 'cantidadDisponible', 'stockMinimo'])
  })

  it('valida la longitud del nombre', () => {
    expect(validarProducto({ ...valido, nombre: 'Ro' }).nombre).toMatch('entre 3 y 100')
    expect(validarProducto({ ...valido, nombre: 'a'.repeat(101) }).nombre).toMatch('entre 3 y 100')
  })

  it('rechaza caracteres especiales', () => {
    expect(validarProducto({ ...valido, nombre: 'Ron <script>' }).nombre).toBeDefined()
    expect(validarProducto({ ...valido, descripcion: '<b>Oferta</b>' }).descripcion).toBeDefined()
  })

  it('valida numeros, decimales y rangos', () => {
    expect(validarProducto({ ...valido, precioVenta: 'abc' }).precioVenta).toBeDefined()
    expect(validarProducto({ ...valido, precioVenta: '0' }).precioVenta).toMatch('mayor que cero')
    expect(validarProducto({ ...valido, precioVenta: '100.555' }).precioVenta).toBeDefined()
    expect(validarProducto({ ...valido, cantidadDisponible: '-1' }).cantidadDisponible).toBeDefined()
    expect(validarProducto({ ...valido, cantidadDisponible: '100000' }).cantidadDisponible).toBeDefined()
    expect(validarProducto({ ...valido, stockMinimo: '2.5' }).stockMinimo).toBeDefined()
  })
})

describe('validarMovimiento', () => {
  it('acepta una entrada correcta', () => {
    expect(validarMovimiento({ tipo: 'ENTRADA', cantidad: '24', observacion: 'Compra' }, 10)).toEqual({})
  })

  it('no permite salidas mayores a las existencias', () => {
    expect(validarMovimiento({ tipo: 'SALIDA', cantidad: '11' }, 10).cantidad).toMatch('solo hay 10')
  })

  it('exige cantidad mayor que cero y observacion sin simbolos', () => {
    const errores = validarMovimiento({ tipo: 'ENTRADA', cantidad: '0', observacion: '$$$' }, 10)
    expect(errores.cantidad).toBeDefined()
    expect(errores.observacion).toBeDefined()
  })
})
