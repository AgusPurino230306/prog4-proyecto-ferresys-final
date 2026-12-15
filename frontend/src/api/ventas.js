// Ventas del punto de venta (ver backend/src/controllers/ventas.controller.js).
// Cada operación devuelve la venta y los productos con el stock ya actualizado por el servidor.
import { pedir } from './productos.js'

const ruta = (id) => '/ventas/' + encodeURIComponent(id)

export const listarVentas = () => pedir('/ventas')
// pedido = { items: [{ codigo, cant }], pago, descuento, cliente }. El precio lo pone el servidor.
export const crearVenta = (pedido) => pedir('/ventas', { metodo: 'POST', cuerpo: pedido })
// items = { codigo: cantidad que vuelve }
export const devolverVenta = (id, items) => pedir(ruta(id) + '/devolucion', { metodo: 'POST', cuerpo: { items } })
export const anularVenta = (id) => pedir(ruta(id) + '/anular', { metodo: 'POST', cuerpo: {} })
