import { useState } from 'react'

// Gráfico de dona en SVG propio. datos = [{ nombre, valor }]. Los colores son --serie-1..5 (ver app.css).
// Cada porción separada por un espacio de 2px; la leyenda escribe nombre, valor y % (no depende solo del color).
export default function Dona({ datos, formato, titulo, centro }) {
  const [activo, setActivo] = useState(null)
  const total = datos.reduce((s, d) => s + d.valor, 0)
  if (!total) return <p className="sub">Sin datos para mostrar.</p>

  const R = 70, C = 2 * Math.PI * R, HUECO = 2
  let acumulado = 0
  const porciones = datos.map((d, i) => {
    const largo = (d.valor / total) * C
    const p = { ...d, i, largo, desde: acumulado, pct: Math.round((d.valor / total) * 100) }
    acumulado += largo
    return p
  })
  const sel = activo !== null ? porciones[activo] : null

  return (
    <div className="dona">
      <div className="dona-grafico">
        <svg viewBox="0 0 200 200" role="img" aria-label={titulo}>
          <g transform="rotate(-90 100 100)" fill="none" strokeWidth="26">
            {porciones.map((p) => (
              <circle key={p.nombre} cx="100" cy="100" r={R} stroke={`var(--serie-${p.i + 1})`}
                strokeDasharray={`${Math.max(p.largo - HUECO, 0.5)} ${C}`} strokeDashoffset={-p.desde}
                className={'dona-porcion' + (activo === p.i ? ' activa' : '')} tabIndex={0}
                aria-label={`${p.nombre}: ${formato(p.valor)} (${p.pct}%)`}
                onMouseEnter={() => setActivo(p.i)} onMouseLeave={() => setActivo(null)}
                onFocus={() => setActivo(p.i)} onBlur={() => setActivo(null)} />
            ))}
          </g>
        </svg>
        <div className="dona-centro" aria-hidden="true">
          <small>{sel ? sel.nombre : centro}</small>
          <strong>{formato(sel ? sel.valor : total)}</strong>
        </div>
      </div>
      <ul className="leyenda">
        {porciones.map((p) => (
          <li key={p.nombre} className={activo === p.i ? 'activa' : undefined} onMouseEnter={() => setActivo(p.i)} onMouseLeave={() => setActivo(null)}>
            <span className="punto" style={{ background: `var(--serie-${p.i + 1})` }} aria-hidden="true" />
            <span className="leyenda-nombre">{p.nombre}</span>
            <span className="num">{formato(p.valor)}</span>
            <span className="num sub">{p.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
