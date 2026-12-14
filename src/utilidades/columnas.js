import { formatearPrecio } from './formato'

/** Columnas del detalle de productos de una compra o venta (se reutiliza en ventas). */
export const COLUMNAS_DETALLE = [
  { key: 'producto', title: 'Producto' },
  { key: 'cantidad', title: 'Cantidad', numero: true },
  { key: 'precioUnitario', title: 'Precio unitario', numero: true, render: (d) => formatearPrecio(d.precioUnitario) },
  { key: 'subtotal', title: 'Subtotal', numero: true, render: (d) => formatearPrecio(d.subtotal) },
]
