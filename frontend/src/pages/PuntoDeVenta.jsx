import { useEffect, useMemo, useRef, useState } from 'react'
import Buscador from '../components/Buscador.jsx'
import Filtros from '../components/Filtros.jsx'
import ImagenProducto from '../components/ImagenProducto.jsx'
import Icono from '../components/Icono.jsx'
import Ticket from '../components/Ticket.jsx'
import { pesos, hoyISO } from '../utils/formato.js'

const POR_TANDA = 30   // cuántos productos se muestran por vez (con miles de productos, no se dibujan todos)

export default function PuntoDeVenta({ productos, ventas, alVender, avisar, agregarInicial, alUsarInicial }) {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('')
  const [limite, setLimite] = useState(POR_TANDA)
  // { codigo: cantidad }. Si se eligió un artículo en el buscador del Inicio, el carrito arranca con ese artículo.
  const [carrito, setCarrito] = useState(() => {
    const p = productos.find((x) => x.codigo === agregarInicial)
    return p && p.stock > 0 ? { [p.codigo]: 1 } : {}
  })
  const [pct, setPct] = useState(0)                   // descuento en %
  const [pago, setPago] = useState('Efectivo')
  const [cliente, setCliente] = useState('')
  const [error, setError] = useState('')
  const [ticket, setTicket] = useState(null)
  const [cobrando, setCobrando] = useState(false)   // mientras la API descuenta el stock
  const buscadorRef = useRef(null)
  const cobrarRef = useRef(null)

  // Los más vendidos primero: con muchos productos, lo habitual queda a mano sin buscar
  const ordenados = useMemo(() => {
    const vendidos = {}
    ventas.forEach((v) => v.items.forEach((i) => { vendidos[i.codigo] = (vendidos[i.codigo] || 0) + i.cant }))
    return [...productos].sort((a, b) => (vendidos[b.codigo] || 0) - (vendidos[a.codigo] || 0) || a.nombre.localeCompare(b.nombre, 'es'))
  }, [productos, ventas])
  const categorias = useMemo(() => [...new Set(productos.map((p) => p.categoria))].sort(), [productos])

  // Cada palabra escrita debe aparecer en el nombre, el código o la marca (ej.: "martillo 500")
  const palabras = busqueda.toLowerCase().split(/\s+/).filter(Boolean)
  const resultados = ordenados.filter((p) =>
    (!categoria || p.categoria === categoria) &&
    palabras.every((w) => (p.nombre + ' ' + p.codigo + ' ' + (p.marca ?? '')).toLowerCase().includes(w)))
  const mostrados = resultados.slice(0, limite)

  const lineas = Object.entries(carrito).map(([codigo, n]) => ({ p: productos.find((x) => x.codigo === codigo), n }))
  const articulos = lineas.reduce((s, l) => s + l.n, 0)
  const subtotal = lineas.reduce((s, l) => s + l.n * l.p.precio, 0)
  const total = Math.round(subtotal * (1 - pct / 100))

  function cambiar(p, delta) {
    const nuevo = (carrito[p.codigo] || 0) + delta
    if (nuevo > p.stock) { avisar('No hay más stock de ' + p.nombre + '.'); return }
    const copia = { ...carrito }
    if (nuevo <= 0) delete copia[p.codigo]; else copia[p.codigo] = nuevo
    setCarrito(copia)
  }
  function escribir(texto) { setBusqueda(texto); setLimite(POR_TANDA) }

  // Código + Enter (o lector de códigos de barras): agrega el producto y deja el buscador listo para el siguiente
  function alEnter(e) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const q = busqueda.trim().toLowerCase()
    if (!q) return
    const p = productos.find((x) => x.codigo.toLowerCase() === q) || (resultados.length === 1 ? resultados[0] : null)
    if (p) { cambiar(p, 1); escribir('') } else avisar('Hay varios resultados: elegí uno de la lista o escribí el código completo.')
  }

  async function cobrar() {
    if (cobrando) return
    setError('')
    const fallar = (m) => { setError(m); avisar(m) }
    if (!lineas.length) { fallar('Agregá al menos un producto antes de cobrar.'); return }
    if (pago === 'Fiado' && !cliente.trim()) { fallar('Para vender en fiado, escribí el nombre del cliente.'); return }
    const venta = {
      id: 'T-' + String(ventas.length + 1).padStart(5, '0'), fecha: new Date().toLocaleString('es-AR', { hour12: false }), dia: hoyISO(), devoluciones: [],
      cliente: cliente.trim() || 'Consumidor final', pago, descuento: pct, total, estado: 'completada',
      items: lineas.map(({ p, n }) => ({ codigo: p.codigo, nombre: p.nombre, precio: p.precio, cant: n, devuelto: 0 })),
    }
    // La venta se registra solo si el servidor pudo descontar el stock
    setCobrando(true)
    try {
      await alVender(venta)
      setTicket(venta); setCarrito({}); setCliente('')
    } catch (e) {
      fallar('No se pudo cobrar: ' + e.message)
    } finally {
      setCobrando(false)
    }
  }
  cobrarRef.current = cobrar

  // El artículo elegido en el Inicio ya se cargó en el carrito: se descarta para no volver a agregarlo
  useEffect(() => { if (agregarInicial) alUsarInicial() }, [agregarInicial, alUsarInicial])

  // Atajos de teclado: "/" va al buscador y F1 cobra (como en el sistema de escritorio)
  useEffect(() => {
    function atajo(e) {
      const escribiendo = ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)
      if (e.key === '/' && !escribiendo) { e.preventDefault(); buscadorRef.current.focus() }
      if (e.key === 'F1') { e.preventDefault(); cobrarRef.current() }
    }
    window.addEventListener('keydown', atajo)
    return () => window.removeEventListener('keydown', atajo)
  }, [])

  return (
    <>
      <section className="pos">
        <div className="pos-lista">
          <div>
            <h1>Punto de Venta</h1>
            <p className="sub">Escribí el código y Enter, o buscá por nombre. F1 cobra.</p>
          </div>
          <div className="pos-busqueda">
            <div className="tools">
              <Buscador etiqueta="Buscar por nombre o código (atajo: /)" inputRef={buscadorRef} valor={busqueda} alCambiar={escribir} alEnter={alEnter} />
            </div>
            <div className="field">
              <label htmlFor="cat-pos">Categoría</label>
              <select id="cat-pos" value={categoria} onChange={(e) => { setCategoria(e.target.value); setLimite(POR_TANDA) }}>
                <option value="">Todas</option>
                {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <p className="sub">{palabras.length || categoria ? resultados.length + ' resultados' : 'Más vendidos primero · ' + productos.length + ' productos'}</p>
          <ul className="pos-resultados" aria-label="Productos">
            {mostrados.map((p) => (
              <li key={p.codigo}>
                <button type="button" className="fila-prod" disabled={p.stock === 0} onClick={() => cambiar(p, 1)}>
                  <ImagenProducto producto={p} clase="thumb" />
                  <span className="fila-prod-texto"><strong>{p.nombre}</strong><small>{p.codigo} · Stock {p.stock}</small></span>
                  <span className="precio">{pesos(p.precio)}</span>
                  <Icono nombre="nuevo" />
                </button>
              </li>
            ))}
            {resultados.length > mostrados.length && (
              <li><button className="btn" type="button" onClick={() => setLimite(limite + POR_TANDA)}>Mostrar más ({resultados.length - mostrados.length} restantes)</button></li>
            )}
          </ul>
          {resultados.length === 0 && <p className="sub">No hay productos que coincidan. Probá con otra palabra.</p>}
        </div>

        <aside className="card cart" aria-label="Carrito">
          <h2>Carrito ({articulos} {articulos === 1 ? 'artículo' : 'artículos'})</h2>
          <ul className="lista cart-items">
            {lineas.map(({ p, n }) => (
              <li key={p.codigo}>
                <div><strong>{p.nombre}</strong><small className="num">{pesos(p.precio * n)}</small></div>
                <div className="qty">
                  <button className="btn" type="button" aria-label={'Quitar una unidad de ' + p.nombre} onClick={() => cambiar(p, -1)}>−</button>
                  <span className="num">{n}</span>
                  <button className="btn" type="button" aria-label={'Sumar una unidad de ' + p.nombre} onClick={() => cambiar(p, 1)}>+</button>
                </div>
              </li>
            ))}
            {lineas.length === 0 && <li className="sub">El carrito está vacío. Tocá un producto para sumarlo.</li>}
          </ul>
          <div className="cart-pie">
            <div className="fila-2">
              <div className="field">
                <label htmlFor="cliente">Cliente (opcional)</label>
                <input id="cliente" type="text" placeholder="Consumidor final" value={cliente} onChange={(e) => setCliente(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="desc">Descuento</label>
                <select id="desc" value={pct} onChange={(e) => setPct(Number(e.target.value))}>
                  {[0, 5, 10, 15, 20].map((d) => <option key={d} value={d}>{d === 0 ? 'Sin' : d + '%'}</option>)}
                </select>
              </div>
            </div>
            <Filtros etiqueta="Medio de pago" opciones={['Efectivo', 'Tarjeta débito', 'Tarjeta crédito', 'Transferencia', 'Fiado']} actual={pago} alElegir={setPago} />
            <div className="totales">
              <div><span className="sub">Subtotal</span><span className="num">{pesos(subtotal)}</span></div>
              <div><strong>TOTAL</strong><span className="total-grande">{pesos(total)}</span></div>
            </div>
            <p className="error" role="alert">{error}</p>
            <button className="btn btn-primary btn-cobrar" type="button" onClick={cobrar} disabled={cobrando}><Icono nombre="cierre" />{cobrando ? 'Cobrando…' : 'Cobrar (F1)'}</button>
          </div>
        </aside>
      </section>

      {/* En celulares el total y el botón de cobrar quedan siempre a la vista */}
      <div className="barra-cobro">
        <div><small className="sub">{articulos} {articulos === 1 ? 'artículo' : 'artículos'}</small><strong className="total-grande">{pesos(total)}</strong></div>
        <button className="btn btn-primary btn-cobrar" type="button" onClick={cobrar} disabled={cobrando}>{cobrando ? 'Cobrando…' : 'Cobrar'}</button>
      </div>
      {ticket && <Ticket venta={ticket} alCerrar={() => setTicket(null)} />}
    </>
  )
}
