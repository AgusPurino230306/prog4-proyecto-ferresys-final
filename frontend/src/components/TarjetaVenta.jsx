import Icono from './Icono.jsx'
import { useState } from 'react'
import Etiqueta from './Etiqueta.jsx'
import Confirmar from './Confirmar.jsx'
import { pesos } from '../utils/formato.js'

const MOTIVOS = ['Producto defectuoso', 'Error en la venta', 'El cliente se arrepintió', 'Otro']

// Una venta registrada, con sus acciones: reimprimir, devolver artículos o anularla
export default function TarjetaVenta({ venta, alReimprimir, alDevolver, alAnular, avisar }) {
  const [abierto, setAbierto] = useState(false)
  const [cantidades, setCantidades] = useState({})
  const [motivo, setMotivo] = useState(MOTIVOS[0])
  const [error, setError] = useState('')
  const [confirmando, setConfirmando] = useState(false)

  const disponibles = venta.items.filter((i) => i.cant - i.devuelto > 0)
  const factor = 1 - venta.descuento / 100
  const estado = venta.estado === 'anulada' ? ['anulada', 'bad']
    : venta.items.some((i) => i.devuelto > 0) ? ['devolución parcial', 'warn'] : ['completada', 'ok']

  async function confirmar(e) {
    e.preventDefault()
    const pedidos = {}
    let bruto = 0
    for (const i of disponibles) {
      const n = Number(cantidades[i.codigo] || 0)
      if (!Number.isInteger(n) || n < 0 || n > i.cant - i.devuelto) { setError('Revisá las cantidades: deben ser enteros y no superar lo disponible.'); return }
      if (n) { pedidos[i.codigo] = n; bruto += n * i.precio }
    }
    if (!bruto) { setError('Indicá al menos un artículo a devolver.'); return }
    try {
      await alDevolver(venta.id, pedidos)   // devuelve las unidades al stock en el servidor
    } catch (err) { setError('No se pudo registrar la devolución: ' + err.message); return }
    avisar('Devolución registrada (' + motivo.toLowerCase() + '). Reintegro al cliente: ' + pesos(Math.round(bruto * factor)) + '.')
    setAbierto(false); setCantidades({}); setError('')
  }
  const unidades = disponibles.reduce((suma, i) => suma + i.cant - i.devuelto, 0)
  const reintegroTotal = Math.round(disponibles.reduce((suma, i) => suma + (i.cant - i.devuelto) * i.precio, 0) * factor)
  async function anular() {
    setConfirmando(false)
    try {
      await alAnular(venta.id)   // las unidades vuelven al stock en el servidor
      avisar('Venta anulada. Reintegro: ' + pesos(reintegroTotal) + '.')
    } catch (err) { avisar('No se pudo anular la venta: ' + err.message) }
  }

  return (
    <article className="card item-alerta">
      <div className="fila-sp">
        <div><strong>Ticket {venta.id}</strong><br /><small className="sub">{venta.fecha} · {venta.cliente} · {venta.pago}</small></div>
        <div className="num"><strong>{pesos(venta.total)}</strong><br /><Etiqueta tipo={estado[1]}>{estado[0]}</Etiqueta></div>
      </div>
      <ul className="lista">
        {venta.items.map((i) => (
          <li key={i.codigo}><span>{i.cant} × {i.nombre}</span><small className="num">{i.devuelto ? i.devuelto + ' devuelto(s)' : ''}</small></li>
        ))}
      </ul>
      <div className="chips">
        <button className="btn" type="button" onClick={alReimprimir}><Icono nombre="imprimir" />Reimprimir ticket</button>
        <button className="btn" type="button" disabled={!disponibles.length || venta.estado === 'anulada'} onClick={() => setAbierto(!abierto)}><Icono nombre="devoluciones" />Devolver artículos</button>
        <button className="btn" type="button" disabled={!disponibles.length || venta.estado === 'anulada'} onClick={() => setConfirmando(true)}><Icono nombre="cerrar" />Anular venta</button>
      </div>
      {abierto && (
        <form onSubmit={confirmar} noValidate>
          {disponibles.map((i) => (
            <div className="field" key={i.codigo}>
              <label htmlFor={venta.id + i.codigo}>{i.nombre} (máx. {i.cant - i.devuelto})</label>
              <input id={venta.id + i.codigo} type="number" min="0" max={i.cant - i.devuelto} value={cantidades[i.codigo] ?? 0}
                onChange={(e) => setCantidades({ ...cantidades, [i.codigo]: e.target.value })} />
            </div>
          ))}
          <div className="field">
            <label htmlFor={venta.id + 'motivo'}>Motivo</label>
            <select id={venta.id + 'motivo'} value={motivo} onChange={(e) => setMotivo(e.target.value)}>
              {MOTIVOS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <p className="error" role="alert">{error}</p>
          <div className="form-actions"><button className="btn btn-primary" type="submit">Confirmar devolución</button></div>
        </form>
      )}
      {confirmando && (
        <Confirmar titulo={'Anular el ticket ' + venta.id} textoAceptar="Anular venta" alAceptar={anular} alCancelar={() => setConfirmando(false)}>
          <p>Se reintegran <strong>{pesos(reintegroTotal)}</strong> al cliente.</p>
          <p className="sub">{unidades} unidades vuelven al stock. Esta acción no se puede deshacer.</p>
        </Confirmar>
      )}
    </article>
  )
}
