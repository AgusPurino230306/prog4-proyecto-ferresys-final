// Grupo de botones de selección. Marca cuál está activo con aria-pressed.
export default function Filtros({ opciones, actual, alElegir, etiqueta = 'Filtrar por categoría' }) {
  return (
    <div className="chips" role="group" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button key={o} type="button" className="btn chip" aria-pressed={o === actual} onClick={() => alElegir(o)}>{o}</button>
      ))}
    </div>
  )
}
