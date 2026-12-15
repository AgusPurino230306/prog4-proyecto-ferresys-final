import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import BarraProgreso from '../components/BarraProgreso.jsx'
import ImagenProducto from '../components/ImagenProducto.jsx'
import { pesos } from '../utils/formato.js'

export default function Alertas({ productos }) {
  const bajos = productos.filter((p) => p.stock < p.minimo)
  const sinStock = bajos.filter((p) => p.stock === 0).length
  return (
    <>
      <EncabezadoPagina titulo="Alertas de Stock" subtitulo={sinStock + ' sin stock · ' + bajos.length + ' bajo mínimo'} />
      <h2 className="orange">● Stock bajo mínimo — reponer pronto</h2>
      {bajos.length === 0 && <p className="sub">Todo el stock está por encima del mínimo.</p>}
      <section className="grid-3" style={{ gridTemplateColumns: '1fr' }} aria-label="Productos bajo mínimo">
        {bajos.map((p) => {
          const pct = Math.round((p.stock / p.minimo) * 100)
          const reponer = 2 * p.minimo - p.stock
          const color = pct < 30 ? 'red' : 'orange'
          return (
            <article className="card item-alerta" key={p.codigo}>
              <div className="fila-sp">
                <div className="persona">
                  <ImagenProducto producto={p} clase="thumb" />
                  <div><strong>{p.nombre}</strong><small>{p.codigo} · {p.categoria}</small></div>
                </div>
                <div className={'num ' + color}><strong>{p.stock} u.</strong><br /><small className="sub">de {p.minimo} mín. ({pct}%)</small></div>
              </div>
              <BarraProgreso pct={pct} color={color} />
              <div className="fila-sp sub"><small>Costo unitario: {pesos(p.costo)}</small><small>Reponer {reponer} u. ≈ {pesos(reponer * p.costo)}</small></div>
            </article>
          )
        })}
      </section>
    </>
  )
}
