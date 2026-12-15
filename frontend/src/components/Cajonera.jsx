import Icono from './Icono.jsx'

const SEGMENTOS = 10

// Una categoría de stock dibujada como un cajón de ferretería: etiqueta, manija y medidor de nivel.
// El nivel compara el stock total con el doble del mínimo; si algún artículo está bajo el mínimo, el cajón se marca en rojo.
export default function Cajonera({ categorias, alElegir }) {
  return (
    <ul className="cajonera" aria-label="Stock por categoría">
      {categorias.map((c) => {
        const nivel = Math.min(1, c.stock / Math.max(1, c.minimo * 2))
        const llenos = Math.max(c.stock > 0 ? 1 : 0, Math.round(nivel * SEGMENTOS))
        return (
          <li key={c.nombre}>
            <button type="button" className={'cajon' + (c.bajos ? ' cajon-bajo' : '')} onClick={() => alElegir(c.nombre)}
              aria-label={`${c.nombre}: ${c.articulos} artículos, ${c.stock} unidades${c.bajos ? ', ' + c.bajos + ' bajo el mínimo' : ''}`}>
              <span className="cajon-etiqueta"><strong>{c.nombre}</strong></span>
              <span className="cajon-medidor" aria-hidden="true">
                {Array.from({ length: SEGMENTOS }, (_, i) => <i key={i} className={i < llenos ? 'lleno' : undefined} />)}
              </span>
              <span className="cajon-pie">
                <span className="num">{c.stock} u.</span>
                {c.bajos ? <span className="cajon-aviso"><Icono nombre="alertas" tam={14} />{c.bajos} bajo mínimo</span> : <span className="sub">{c.articulos} {c.articulos === 1 ? 'artículo' : 'artículos'}</span>}
              </span>
              <span className="cajon-asa" aria-hidden="true" />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
