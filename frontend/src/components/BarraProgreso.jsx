// Barra de progreso decorativa (el dato también está escrito en texto)
export default function BarraProgreso({ pct, color }) {
  return <div className={'barra ' + color} aria-hidden="true"><span style={{ width: Math.min(100, pct) + '%' }} /></div>
}
