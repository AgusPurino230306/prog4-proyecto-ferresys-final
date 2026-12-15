import { hoyISO } from './formato.js'

// Lógica del cierre de caja (funciones puras, fáciles de probar).
// Reglas, iguales a las del sistema de escritorio:
//  - Una venta anulada no se cuenta (ni sus devoluciones).
//  - Una devolución resta el día en que se hace, en el mismo medio de pago de la venta.
//  - El fiado no entra en la caja: se cobra después.
export const MEDIOS = ['Efectivo', 'Tarjeta débito', 'Tarjeta crédito', 'Transferencia', 'Fiado']

// "Hoy" o "Todas". Las ventas viejas, sin día guardado, se tratan como de hoy.
const enPeriodo = (dia, periodo) => periodo === 'Todas' || (dia ?? hoyISO()) === hoyISO()

export function resumenPorMedio(ventas, periodo) {
  const filas = MEDIOS.map((medio) => ({ medio, vendido: 0, devuelto: 0 }))
  ventas.filter((v) => v.estado !== 'anulada').forEach((v) => {
    const fila = filas.find((f) => f.medio === v.pago)
    if (!fila) return
    if (enPeriodo(v.dia, periodo)) fila.vendido += v.total
    ;(v.devoluciones || []).forEach((d) => { if (enPeriodo(d.dia, periodo)) fila.devuelto += d.monto })
  })
  return filas.map((f) => ({ ...f, neto: f.vendido - f.devuelto }))
}

export function totalesDeCaja(filas) {
  const cobrado = filas.filter((f) => f.medio !== 'Fiado')
  const bruto = cobrado.reduce((s, f) => s + f.vendido, 0)
  const devoluciones = cobrado.reduce((s, f) => s + f.devuelto, 0)
  const fiado = filas.find((f) => f.medio === 'Fiado').neto
  return { bruto, devoluciones, neta: bruto - devoluciones, fiado }
}

// Ventas netas del período (incluye fiado, menos devoluciones): es el número del Panel
export function ventasNetas(ventas, periodo = 'Hoy') {
  const total = resumenPorMedio(ventas, periodo).reduce((s, f) => s + f.neto, 0)
  const cantidad = ventas.filter((v) => v.estado !== 'anulada' && enPeriodo(v.dia, periodo)).length
  return { total, cantidad }
}
