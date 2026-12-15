import Icono from './Icono.jsx'

// Tarjeta de indicador reutilizable, con ícono opcional en un cuadrado de color
export default function TarjetaKpi({ icono, titulo, valor, color, detalle }) {
  return (
    <article className="card kpi">
      {icono && <div className={'kpi-icono ' + color}><Icono nombre={icono} /></div>}
      <div>
        <h2>{titulo}</h2>
        <strong className={color}>{valor}</strong>
        <span className="sub">{detalle}</span>
      </div>
    </article>
  )
}
