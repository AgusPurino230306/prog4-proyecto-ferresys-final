import { useState } from 'react'

// Tabla genérica: columnas = [{ titulo, num, orden(fila), clase(fila), ver(fila) }], filas = datos, clave(fila) = key única.
// - Si una columna tiene "orden", su encabezado es un botón que ordena la tabla.
// - Si se indica "porPagina", la tabla se divide en páginas (necesario con muchos productos).
// - Cada celda lleva data-label: en celulares la tabla se muestra como tarjetas (ver styles.css).
export default function TablaDatos({ columnas, filas, clave, porPagina }) {
  const [orden, setOrden] = useState({ col: null, asc: true })
  const [pagina, setPagina] = useState(0)
  const col = columnas.find((c) => c.titulo === orden.col)
  const ordenadas = col && col.orden
    ? [...filas].sort((a, b) => {
        const x = col.orden(a), y = col.orden(b)
        const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')
        return orden.asc ? r : -r
      })
    : filas
  const alternar = (c) => setOrden(orden.col === c.titulo ? { col: c.titulo, asc: !orden.asc } : { col: c.titulo, asc: true })

  const total = ordenadas.length
  const ultima = porPagina ? Math.max(0, Math.ceil(total / porPagina) - 1) : 0
  const actual = Math.min(pagina, ultima)
  const desde = porPagina ? actual * porPagina : 0
  const visibles = porPagina ? ordenadas.slice(desde, desde + porPagina) : ordenadas

  return (
    <div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columnas.map((c) => (
                <th key={c.titulo} scope="col" className={c.num ? 'num' : undefined}
                  aria-sort={orden.col === c.titulo ? (orden.asc ? 'ascending' : 'descending') : undefined}>
                  {c.orden
                    ? <button type="button" className="th-orden" onClick={() => alternar(c)}>{c.titulo}{orden.col === c.titulo ? (orden.asc ? ' ▲' : ' ▼') : ''}</button>
                    : c.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibles.map((f) => (
              <tr key={clave(f)}>
                {columnas.map((c) => (
                  <td key={c.titulo} data-label={c.titulo} className={[c.num && 'num', c.clase && c.clase(f)].filter(Boolean).join(' ') || undefined}>{c.ver(f)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {porPagina && total > porPagina && (
        <div className="paginacion">
          <span className="sub">Mostrando {desde + 1}–{Math.min(desde + porPagina, total)} de {total}</span>
          <div className="acciones">
            <button className="btn" type="button" disabled={actual === 0} onClick={() => setPagina(actual - 1)}>Anterior</button>
            <button className="btn" type="button" disabled={actual === ultima} onClick={() => setPagina(actual + 1)}>Siguiente</button>
          </div>
        </div>
      )}
    </div>
  )
}
