import { useState } from 'react'

// Gráfico de área de una sola serie, en SVG propio, con guía y cuadro de datos al pasar el mouse.
// puntos = [{ etiqueta, valor }] en orden cronológico.
export default function GraficoArea({ puntos, formato, titulo }) {
  const [activo, setActivo] = useState(null)
  if (puntos.length < 2) return <p className="sub">Se necesitan al menos dos días para mostrar la evolución.</p>

  const W = 600, H = 380, ML = 62, MR = 16, MT = 16, MB = 32
  // Escala "redonda" (1, 2 o 5 por potencia de 10) para que haya unas 5 líneas guía, sea cual sea el monto
  const maximo = Math.max(1, ...puntos.map((p) => p.valor))
  const base = 10 ** Math.floor(Math.log10(maximo / 5))
  const paso = [1, 2, 5, 10].map((m) => m * base).find((p) => maximo / p <= 5)
  const tope = Math.ceil(maximo / paso) * paso
  const x = (i) => ML + (i * (W - ML - MR)) / (puntos.length - 1)
  const y = (v) => MT + (1 - Math.max(0, v) / tope) * (H - MT - MB)   // un día con más devoluciones que ventas se dibuja en 0
  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join(' ')
  const area = `${linea} L${x(puntos.length - 1)},${H - MB} L${x(0)},${H - MB} Z`
  const marcas = Array.from({ length: tope / paso + 1 }, (_, k) => k * paso)
  const corto = (n) => (n === 0 ? '0' : n >= 1e6 ? '$ ' + (n / 1e6).toLocaleString('es-AR') + ' M' : n >= 1000 ? '$ ' + (n / 1000).toLocaleString('es-AR') + ' mil' : '$ ' + n)

  function mover(e) {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    setActivo(Math.min(puntos.length - 1, Math.max(0, Math.round(((px - ML) / (W - ML - MR)) * (puntos.length - 1)))))
  }
  const sel = activo !== null ? puntos[activo] : null

  return (
    <div className="area-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={titulo} onMouseMove={mover} onMouseLeave={() => setActivo(null)}>
        <defs>
          <linearGradient id="relleno-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--teal)" stopOpacity=".28" /><stop offset="1" stopColor="var(--teal)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {marcas.map((m) => (
          <g key={m}>
            <line x1={ML} x2={W - MR} y1={y(m)} y2={y(m)} className="eje-linea" />
            <text x={ML - 8} y={y(m) + 4} textAnchor="end" className="eje-texto">{corto(m)}</text>
          </g>
        ))}
        {puntos.map((p, i) => <text key={p.etiqueta} x={x(i)} y={H - 10} textAnchor="middle" className="eje-texto">{p.etiqueta}</text>)}
        <path d={area} fill="url(#relleno-area)" />
        <path d={linea} fill="none" stroke="var(--teal)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {sel && (
          <g>
            <line x1={x(activo)} x2={x(activo)} y1={MT} y2={H - MB} className="guia" />
            <circle cx={x(activo)} cy={y(sel.valor)} r="5" fill="var(--teal)" stroke="var(--surface)" strokeWidth="2" />
          </g>
        )}
      </svg>
      {sel && (
        <div className="tooltip" style={{ left: `${(x(activo) / W) * 100}%` }} role="status">
          <small>{sel.etiqueta}</small><strong>{formato(sel.valor)}</strong>
        </div>
      )}
      <table className="solo-lectores">
        <caption>{titulo}</caption>
        <thead><tr><th>Día</th><th>Ventas</th></tr></thead>
        <tbody>{puntos.map((p) => <tr key={p.etiqueta}><td>{p.etiqueta}</td><td>{formato(p.valor)}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
