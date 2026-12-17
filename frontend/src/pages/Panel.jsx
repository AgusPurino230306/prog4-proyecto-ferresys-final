import Icono from '../components/Icono.jsx'
import TarjetaKpi from '../components/TarjetaKpi.jsx'
import Cargando from '../components/Cargando.jsx'
import MensajeError from '../components/MensajeError.jsx'
import Dona from '../components/Dona.jsx'
import GraficoArea from '../components/GraficoArea.jsx'
import BarraProgreso from '../components/BarraProgreso.jsx'
import { pesos } from '../utils/formato.js'
import { ventasNetas, ventasPorDia } from '../utils/cierre.js'

const fechaLarga = () => {
  const t = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return t.charAt(0).toUpperCase() + t.slice(1)
}

// Valor del inventario a precio de costo: las 4 categorías más grandes y el resto agrupado (máx. 5 colores)
function inventarioPorCategoria(productos) {
  const por = {}
  productos.forEach((p) => { por[p.categoria] = (por[p.categoria] || 0) + p.stock * p.costo })
  const orden = Object.entries(por).map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor)
  const otras = orden.slice(4).reduce((s, d) => s + d.valor, 0)
  return otras ? [...orden.slice(0, 4), { nombre: 'Otras categorías', valor: otras }] : orden
}

// Puntos del gráfico: las ventas reales (de la API) de los últimos 7 días
const puntosVentas = (ventas) => ventasPorDia(ventas, 7).map((d) => ({
  etiqueta: new Date(d.dia + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }),
  valor: d.total,
}))

export default function Panel({ productos, facturas, fiados = [], ventas = [], cargando, error }) {
  if (cargando) return <Cargando />
  if (error) return <MensajeError mensaje={error} />

  const bajos = productos.filter((p) => p.stock < p.minimo)
  const pendientes = facturas.filter((f) => f.estado === 'pendiente')
  const totalPendiente = pendientes.reduce((suma, f) => suma + f.total, 0)
  const hoy = ventasNetas(ventas, 'Hoy')
  const totalFiados = fiados.reduce((suma, f) => suma + f.deuda, 0)
  const semana = puntosVentas(ventas)
  const totalSemana = semana.reduce((s, p) => s + p.valor, 0)
  const nivel = [...productos].sort((a, b) => a.stock / a.minimo - b.stock / b.minimo).slice(0, 5)

  return (
    <>
      <section className="page-head">
        <div><h1>Panel de control</h1><p className="sub">{fechaLarga()}</p></div>
      </section>
      <section className="grid-kpi" aria-label="Indicadores del día">
        <TarjetaKpi icono="cierre" titulo="Ventas de hoy" valor={pesos(hoy.total)} color="teal" detalle={hoy.cantidad + ' ventas (neto de devoluciones)'} />
        <TarjetaKpi icono="facturacion" titulo="Facturas pendientes" valor={pesos(totalPendiente)} color="orange" detalle={pendientes.length + ' facturas'} />
        <TarjetaKpi icono="fiados" titulo="Total fiados" valor={pesos(totalFiados)} color="purple" detalle={fiados.length + ' clientes'} />
        <TarjetaKpi icono="alertas" titulo="Alertas de stock" valor={bajos.length} color="red" detalle="productos bajo mínimo" />
      </section>

      <section className="grid-graficos">
        <article className="card">
          <h2>Ventas por día</h2>
          <p className="sub">Últimos 7 días, neto de devoluciones · Total: {pesos(totalSemana)}</p>
          {semana.some((p) => p.valor !== 0)
            ? <GraficoArea puntos={semana} formato={pesos} titulo="Ventas por día, últimos 7 días" />
            : <p className="sub">Todavía no hay ventas en los últimos 7 días. Cuando cobres en el Punto de venta, aparecen acá.</p>}
        </article>
        <article className="card">
          <h2>Inventario por categoría</h2>
          <p className="sub">Valor a precio de costo</p>
          <Dona datos={inventarioPorCategoria(productos)} formato={pesos} titulo="Valor del inventario por categoría" centro="Total" />
        </article>
      </section>

      <section className="grid-2">
        <article className="card">
          <h2>Nivel de stock</h2>
          <p className="sub">Los 5 artículos más cerca de su mínimo</p>
          <ul className="lista lista-barras">
            {nivel.map((p) => {
              const bajo = p.stock < p.minimo
              return (
                <li key={p.codigo}>
                  <div className="fila-barra"><strong>{p.nombre}</strong><span className={'num ' + (bajo ? 'orange' : 'teal')}>{p.stock} / {p.minimo} u.</span></div>
                  <BarraProgreso pct={(p.stock / p.minimo) * 100} color={bajo ? 'orange' : 'teal'} />
                </li>
              )
            })}
          </ul>
        </article>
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
      </section>
    </>
  )
}
