// Libreta de fiados actual = clientes del archivo de ejemplo + movimientos hechos desde el punto de venta.
// Cada movimiento suma (venta en fiado, deuda cargada a mano) o resta (pago, devolución, anulación) a la deuda de un cliente.
export function fiadosActuales(base, movimientos) {
  const lista = base.map((f) => ({ ...f }))
  movimientos.forEach((m) => {
    const nombre = m.cliente.trim().toLowerCase()
    let f = lista.find((x) => x.cliente.toLowerCase() === nombre)
    if (!f) {
      f = { cliente: m.cliente.trim(), tel: m.tel || '—', deuda: 0, compra: m.dia, cuotas: 1, nota: m.nota ?? 'Cargado desde el punto de venta' }
      lista.push(f)
    }
    f.deuda += m.monto
    if (m.monto > 0) f.compra = m.dia
  })
  return lista.filter((f) => f.deuda > 0)
}
