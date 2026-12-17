import { hoyISO } from './formato.js'

// Lógica del cierre de caja (funciones puras, fáciles de probar).
// Reglas, iguales a las del sistema de escritorio:
//  - Una venta suma el día en que se hizo.
//  - Una devolución o una anulación resta el día en que se hace, en el mismo medio de pago de la venta
//    (si se anula hoy una venta en efectivo de ayer, la plata sale hoy del cajón).
//  - El fiado no entra en la caja cuando se vende: entra cuando el cliente paga.
//  - Si ya se cerró un turno hoy, el turno siguiente cuenta solo lo que pasó después.
export const MEDIOS = ['Efectivo', 'Tarjeta débito', 'Tarjeta crédito', 'Transferencia', 'Fiado']

// periodo: "Hoy", "Todas" o un día puntual ("2026-12-17"). Las ventas viejas, sin día guardado, se tratan como de hoy.
const enPeriodo = (dia, periodo) => periodo === 'Todas' || (dia ?? hoyISO()) === (periodo === 'Hoy' ? hoyISO() : periodo)

export function resumenPorMedio(ventas, periodo) {
  const filas = MEDIOS.map((medio) => ({ medio, vendido: 0, devuelto: 0 }))
  ventas.forEach((v) => {
    // Anuladas antes de guardar el día de la anulación: no se cuentan en ningún lado
    if (v.estado === 'anulada' && !v.anulacion) return
    const fila = filas.find((f) => f.medio === v.pago)
    if (!fila) return
    if (enPeriodo(v.dia, periodo)) fila.vendido += v.total
    ;(v.devoluciones || []).forEach((d) => { if (enPeriodo(d.dia, periodo)) fila.devuelto += d.monto })
    if (v.anulacion && enPeriodo(v.anulacion.dia, periodo)) fila.devuelto += v.anulacion.monto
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

// Pagos de fiado cobrados en efectivo hoy (entran al cajón)
export function cobrosFiadoEnEfectivo(movimientos) {
  return movimientos.filter((m) => m.monto < 0 && m.medio === 'Efectivo' && m.dia === hoyISO()).reduce((s, m) => s - m.monto, 0)
}

// Lo del turno que se está cerrando: lo de hoy menos lo que ya rindieron los turnos cerrados hoy
export function datosDelTurno(ventas, movimientos, cierres) {
  const filas = resumenPorMedio(ventas, 'Hoy')
  const efectivoVentas = filas.find((f) => f.medio === 'Efectivo').neto
  const cobros = cobrosFiadoEnEfectivo(movimientos)
  const anteriores = cierres.filter((c) => c.fecha === hoyISO())
  const yaRendido = (campo) => anteriores.reduce((s, c) => s + (c[campo] ?? 0), 0)
  return {
    ventas: totalesDeCaja(filas).neta - yaRendido('ventas'),
    efectivoVentas: efectivoVentas - yaRendido('efectivoVentas'),
    cobrosFiado: cobros - yaRendido('cobrosFiado'),
    turnosAnteriores: anteriores.map((c) => c.turno),
  }
}

// Los últimos `dias` días (hoy incluido) en formato "2026-12-17", del más viejo al más nuevo
export function ultimosDias(dias = 7) {
  return Array.from({ length: dias }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (dias - 1 - i))
    return d.toLocaleDateString('sv-SE')
  })
}

// Ventas netas de cada uno de los últimos días, con las mismas reglas que "Ventas de hoy":
// la venta suma el día en que se hizo y la devolución o anulación resta el día en que se hace.
export function ventasPorDia(ventas, dias = 7) {
  return ultimosDias(dias).map((dia) => ({ dia, ...ventasNetas(ventas, dia) }))
}

// Ventas netas del período (incluye fiado, menos devoluciones): es el número del Panel
export function ventasNetas(ventas, periodo = 'Hoy') {
  const total = resumenPorMedio(ventas, periodo).reduce((s, f) => s + f.neto, 0)
  const cantidad = ventas.filter((v) => v.estado !== 'anulada' && enPeriodo(v.dia, periodo)).length
  return { total, cantidad }
}
