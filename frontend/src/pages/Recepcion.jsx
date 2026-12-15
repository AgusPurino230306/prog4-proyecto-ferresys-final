import { useState } from 'react'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import MensajeError from '../components/MensajeError.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import { pesos } from '../utils/formato.js'

// Lo mismo que calcula Alertas: llevar el stock al doble del mínimo
const sugerido = (p) => Math.max(1, 2 * p.minimo - p.stock)
const esCantidadValida = (texto) => /^\d+$/.test(String(texto)) && Number(texto) >= 1 && Number(texto) <= 100000

// Recepción de mercadería: llegó el pedido del proveedor y se suma al stock.
// Es el "punto de venta al revés": se buscan los artículos, se indica cuántos llegaron y se ingresan
// todos juntos (PATCH /api/productos/stock con cantidades positivas, todo o nada).
export default function Recepcion({ productos, alIngresar, avisar }) {
  const [proveedor, setProveedor] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [lineas, setLineas] = useState({})          // { codigo: cantidad (texto, como está en el campo) }
  const [enviado, setEnviado] = useState(false)     // se muestran los errores recién después de intentar ingresar
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [ultimo, setUltimo] = useState(null)

  const proveedores = [...new Set(productos.map((p) => p.proveedor).filter(Boolean))].sort()
  const delProveedor = (p) => !proveedor || p.proveedor === proveedor
  const palabras = busqueda.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const resultados = palabras.length
    ? productos.filter((p) => delProveedor(p) && palabras.every((w) => (p.codigo + ' ' + p.nombre + ' ' + (p.marca ?? '')).toLowerCase().includes(w))).slice(0, 8)
    : []
  const bajos = productos.filter((p) => delProveedor(p) && p.stock < p.minimo && !(p.codigo in lineas))
  const elegidos = Object.keys(lineas).map((codigo) => productos.find((p) => p.codigo === codigo)).filter(Boolean)
  const invalidas = elegidos.filter((p) => !esCantidadValida(lineas[p.codigo]))
  const unidades = elegidos.reduce((s, p) => s + (esCantidadValida(lineas[p.codigo]) ? Number(lineas[p.codigo]) : 0), 0)
  const costo = elegidos.reduce((s, p) => s + (esCantidadValida(lineas[p.codigo]) ? Number(lineas[p.codigo]) * p.costo : 0), 0)

  const agregar = (p, cant = 1) => { setLineas((l) => ({ ...l, [p.codigo]: String(Number(l[p.codigo] ?? 0) + cant) })); setBusqueda(''); setUltimo(null) }
  const quitar = (codigo) => setLineas(({ [codigo]: _, ...resto }) => resto)

  // Código + Enter (o lector de códigos de barras) agrega una unidad
  function alEnter(e) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const q = busqueda.trim().toLowerCase()
    const p = productos.find((x) => x.codigo.toLowerCase() === q) ?? (resultados.length === 1 ? resultados[0] : null)
    if (p) agregar(p)
    else if (q) avisar('Hay varios resultados: elegí uno de la lista o escribí el código completo.')
  }

  async function ingresar(e) {
    e.preventDefault()
    setEnviado(true); setError('')
    if (!elegidos.length) { setError('Agregá al menos un artículo.'); return }
    if (invalidas.length) { document.getElementById('cant-' + invalidas[0].codigo)?.focus(); return }
    setOcupado(true)
    try {
      await alIngresar(elegidos.map((p) => ({ codigo: p.codigo, cantidad: Number(lineas[p.codigo]) })))
      const resumen = { articulos: elegidos.length, unidades, costo, proveedor }
      setUltimo(resumen); setLineas({}); setEnviado(false)
      avisar(`Ingresaron ${unidades} unidades de ${elegidos.length} artículos al stock.`)
    } catch (err) {
      setError('No se pudo ingresar la mercadería: ' + err.message)
    } finally {
      setOcupado(false)
    }
  }

  return (
    <>
      <EncabezadoPagina titulo="Recepción de mercadería" subtitulo="Llegó un pedido: buscá cada artículo, indicá cuántas unidades llegaron y sumalas al stock." />

      <section className="card" aria-labelledby="t-buscar">
        <h2 id="t-buscar">1. Qué llegó</h2>
        <div className="grilla-campos">
          <div className="field">
            <label htmlFor="rec-prov">Proveedor (opcional, filtra la búsqueda)</label>
            <select id="rec-prov" value={proveedor} onChange={(e) => setProveedor(e.target.value)}>
              <option value="">Todos los proveedores</option>
              {proveedores.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="rec-buscar">Artículo (código o nombre, Enter agrega)</label>
            <input id="rec-buscar" type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={alEnter} autoComplete="off" placeholder="HEM-001 o martillo" />
          </div>
        </div>
        {resultados.length > 0 && (
          <ul className="lista-simple" aria-label="Resultados">
            {resultados.map((p) => (
              <li key={p.codigo} className="fila-sp">
                <span><code>{p.codigo}</code> {p.nombre} <small className="sub">· stock {p.stock}</small></span>
                <button className="btn btn-chico" type="button" onClick={() => agregar(p)}>Agregar</button>
              </li>))}
          </ul>
        )}
        {palabras.length > 0 && resultados.length === 0 && <p className="sub">No hay artículos que coincidan{proveedor ? ' con ' + proveedor : ''}.</p>}
        {bajos.length > 0 && (
          <p className="sub">{bajos.length} {bajos.length === 1 ? 'artículo está' : 'artículos están'} bajo el mínimo{proveedor ? ' en ' + proveedor : ''}.{' '}
            <button className="btn btn-chico" type="button" onClick={() => { bajos.forEach((p) => agregar(p, sugerido(p))) }}>Agregar los faltantes con la cantidad sugerida</button></p>
        )}
      </section>

      <section className="card" aria-labelledby="t-ingreso">
        <h2 id="t-ingreso">2. Cantidades</h2>
        {elegidos.length === 0
          ? <p className="sub">Todavía no agregaste artículos.</p>
          : (
            <form className="form-lista" onSubmit={ingresar} noValidate>
              <div className="table-wrap">
                <table>
                  <thead><tr><th scope="col">Artículo</th><th scope="col" className="num">Stock actual</th><th scope="col">Llegaron</th><th scope="col" className="num">Queda en</th><th scope="col"><span className="sr-only">Quitar</span></th></tr></thead>
                  <tbody>
                    {elegidos.map((p) => {
                      const valida = esCantidadValida(lineas[p.codigo])
                      return (
                        <tr key={p.codigo}>
                          <td data-label="Artículo"><span className="celda-articulo"><code>{p.codigo}</code> {p.nombre}</span></td>
                          <td data-label="Stock actual" className="num">{p.stock}</td>
                          <td data-label="Llegaron">
                            <label className="sr-only" htmlFor={'cant-' + p.codigo}>Unidades de {p.nombre} que llegaron</label>
                            <input id={'cant-' + p.codigo} className="cant-recepcion" type="number" min="1" step="1" inputMode="numeric" value={lineas[p.codigo]}
                              onChange={(e) => setLineas({ ...lineas, [p.codigo]: e.target.value })}
                              aria-invalid={enviado && !valida} aria-describedby={'err-cant-' + p.codigo} />
                            <p className="error" id={'err-cant-' + p.codigo} role="alert">{enviado && !valida ? 'Poné un número entero de 1 o más.' : ''}</p>
                          </td>
                          <td data-label="Queda en" className="num">{valida ? <Etiqueta tipo={p.stock + Number(lineas[p.codigo]) >= p.minimo ? 'ok' : 'warn'}>{p.stock + Number(lineas[p.codigo])}</Etiqueta> : '—'}</td>
                          <td data-label="Quitar"><button className="btn btn-chico btn-peligro" type="button" onClick={() => quitar(p.codigo)} aria-label={'Quitar ' + p.nombre}>Quitar</button></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className="sub">{elegidos.length} {elegidos.length === 1 ? 'artículo' : 'artículos'} · {unidades} unidades · costo estimado {pesos(costo)}</p>
              {error && <MensajeError mensaje={error} />}
              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={ocupado}>{ocupado ? 'Ingresando…' : `Ingresar ${unidades} unidades al stock`}</button>
                <button className="btn" type="button" onClick={() => { setLineas({}); setEnviado(false); setError('') }}>Vaciar</button>
              </div>
            </form>
          )}
        {elegidos.length === 0 && error && <MensajeError mensaje={error} />}
      </section>

      {ultimo && <p className="alerta" role="status">Listo: ingresaron {ultimo.unidades} unidades de {ultimo.articulos} artículos{ultimo.proveedor ? ' de ' + ultimo.proveedor : ''} (costo estimado {pesos(ultimo.costo)}). El stock ya está actualizado en el inventario y en las alertas.</p>}
    </>
  )
}
