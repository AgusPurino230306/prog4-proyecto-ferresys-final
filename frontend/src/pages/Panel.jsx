import Icono from '../components/Icono.jsx'
import TarjetaKpi from '../components/TarjetaKpi.jsx'
import Cargando from '../components/Cargando.jsx'
import MensajeError from '../components/MensajeError.jsx'
import { pesos } from '../utils/formato.js'
import { ventasNetas } from '../utils/cierre.js'

export default function Panel({ productos, facturas, fiados = [], ventas = [], cargando, error }) {
  if (cargando) return <Cargando />
  if (error) return <MensajeError mensaje={error} />

  const bajos = productos.filter((p) => p.stock < p.minimo)
  const pendientes = facturas.filter((f) => f.estado === 'pendiente')
  const totalPendiente = pendientes.reduce((suma, f) => suma + f.total, 0)
  const hoy = ventasNetas(ventas, 'Hoy')
  const totalFiados = fiados.reduce((suma, f) => suma + f.deuda, 0)

  return (
    <>
      <section className="page-head">
        <div><h1>Panel de Control</h1><p className="sub">Martes 19 de agosto de 2026 · Turno mañana activo</p></div>
      </section>
      <section className="grid-kpi" aria-label="Indicadores del día">
        <TarjetaKpi icono="cierre" titulo="Ventas de hoy" valor={pesos(hoy.total)} color="teal" detalle={hoy.cantidad + ' ventas (neto de devoluciones)'} />
        <TarjetaKpi icono="facturacion" titulo="Facturas pendientes" valor={pesos(totalPendiente)} color="orange" detalle={pendientes.length + ' facturas'} />
        <TarjetaKpi icono="fiados" titulo="Total fiados" valor={pesos(totalFiados)} color="purple" detalle={fiados.length + ' clientes'} />
        <TarjetaKpi icono="alertas" titulo="Alertas de stock" valor={bajos.length} color="red" detalle="productos bajo mínimo" />
      </section>
      <section className="grid-2">
        <article className="card">
          <h2>Últimas facturas</h2>
          <ul className="lista">
            {facturas.slice(0, 4).map((f) => (
              <li key={f.numero}>
                <div><strong>{f.cliente}</strong><small className="num">{f.numero}</small></div>
                <div className="num"><strong>{pesos(f.total)}</strong><br /><span className={'tag ' + (f.estado === 'pagada' ? 'ok' : 'warn')}>{f.estado}</span></div>
              </li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2><Icono nombre="alertas" />Alertas de stock</h2>
          <ul className="lista">
            {bajos.slice(0, 4).map((p) => (
              <li key={p.codigo}>
                <div><strong>{p.nombre}</strong><small>{p.codigo} · {p.categoria}</small></div>
                <div className="num orange"><strong>{p.stock} u.</strong><small>mín {p.minimo}</small></div>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </>
  )
}
