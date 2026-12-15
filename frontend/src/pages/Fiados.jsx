import Icono from '../components/Icono.jsx'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import BarraProgreso from '../components/BarraProgreso.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import { pesos } from '../utils/formato.js'

export default function Fiados({ fiados, alNuevo }) {
  const total = fiados.reduce((s, f) => s + f.deuda, 0)
  return (
    <>
      <EncabezadoPagina titulo="Libreta de Fiados" subtitulo={fiados.length + ' clientes con deuda · Total: ' + pesos(total)} boton="+ Nueva deuda" alClick={alNuevo} />
      <section className="grid-3" aria-label="Clientes con deuda">
        {fiados.map((f) => {
          const color = f.deuda >= 25000 ? 'red' : f.deuda >= 10000 ? 'orange' : 'purple'
          return (
            <article className="card item-alerta" key={f.cliente}>
              <div className="fila-sp">
                <div><strong>{f.cliente}</strong><br /><small className="sub"><Icono nombre="telefono" tam={14} />{f.tel}</small></div>
                <strong className={'num ' + color}>{pesos(f.deuda)}</strong>
              </div>
              <BarraProgreso pct={(f.deuda / 35000) * 100} color={color} />
              <div className="fila-sp">
                <small className="sub">Última compra: {f.compra}</small>
                <Etiqueta tipo="pur">{f.cuotas} {f.cuotas === 1 ? 'cuota' : 'cuotas'}</Etiqueta>
              </div>
              {f.nota && <small className="sub"><Icono nombre="nota" tam={14} />{f.nota}</small>}
            </article>
          )
        })}
      </section>
    </>
  )
}
