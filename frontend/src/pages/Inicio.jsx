import { useState } from 'react'
import Icono from '../components/Icono.jsx'
import EtiquetaPrecio from '../components/EtiquetaPrecio.jsx'
import Cajonera from '../components/Cajonera.jsx'
import { pesos } from '../utils/formato.js'
import { ventasNetas } from '../utils/cierre.js'

// Acciones del mostrador, en el orden en que se usan durante el día
const ACCIONES = [
  { id: 'pos', icono: 'pos', texto: 'Vender', ayuda: 'Armar el carrito y cobrar', principal: true },
  { id: 'devoluciones', icono: 'devoluciones', texto: 'Devolver', ayuda: 'Devoluciones y anulaciones' },
  { id: 'fiados', icono: 'fiados', texto: 'Fiados', ayuda: 'Libreta de cuentas corrientes' },
  { id: 'cierre', icono: 'cierre', texto: 'Cierre de caja', ayuda: 'Cuánto entró y por qué medio' },
  { id: 'inventario', icono: 'inventario', texto: 'Inven\u00ADtario', ayuda: 'Buscar, editar y eliminar artículos' },
  { id: 'alertas', icono: 'alertas', texto: 'Reponer', ayuda: 'Artículos bajo el mínimo', alerta: true },
  { id: 'recepcion', icono: 'cajon', texto: 'Recibir mercadería', ayuda: 'Sumar al stock lo que llegó' },
  { id: 'aumento', icono: 'aumento', texto: 'Subir precios', ayuda: 'Aumento masivo por categoría' },
  { id: 'listas', icono: 'importar', texto: 'Lista de proveedor', ayuda: 'Cargar precios desde un CSV' },
  { id: 'nuevo', icono: 'nuevo', texto: 'Nuevo artículo', ayuda: 'Cargar un producto' },
  { id: 'panel', icono: 'panel', texto: 'Resumen', ayuda: 'Gráficos de ventas y stock' },
  { id: 'facturacion', icono: 'facturacion', texto: 'Factu\u00ADración', ayuda: 'Facturas emitidas y pendientes' },
  { id: 'presupuestos', icono: 'presupuestos', texto: 'Presu\u00ADpuestos', ayuda: 'Presupuestos para clientes' },
]

const saludo = () => { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches' }

// Agrupa los productos por categoría para dibujar los cajones de stock
function porCategoria(productos) {
  const grupos = {}
  productos.forEach((p) => {
    const c = grupos[p.categoria] ??= { nombre: p.categoria, articulos: 0, stock: 0, minimo: 0, bajos: 0 }
    c.articulos += 1; c.stock += p.stock; c.minimo += p.minimo
    if (p.stock < p.minimo) c.bajos += 1
  })
  return Object.values(grupos).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

// Pantalla de inicio: qué es FerreSys, buscador grande, acciones del mostrador y estado del stock
export default function Inicio({ productos, ventas, fiados, alIr, alVender }) {
  const [texto, setTexto] = useState('')
  const q = texto.trim().toLowerCase()
  const palabras = q.split(/\s+/).filter(Boolean)
  const resultados = q
    ? productos.filter((p) => palabras.every((w) => (p.nombre + ' ' + p.codigo + ' ' + p.marca).toLowerCase().includes(w)))
    : []

  const bajos = productos.filter((p) => p.stock < p.minimo).length
  const hoy = ventasNetas(ventas, 'Hoy')
  const deuda = fiados.reduce((s, f) => s + f.deuda, 0)

  // Código exacto (o un único resultado) + Enter: va directo al punto de venta con el artículo cargado
  function alEnter(e) {
    if (e.key !== 'Enter' || !resultados.length) return
    e.preventDefault()
    const exacto = resultados.find((p) => p.codigo.toLowerCase() === q)
    if (exacto || resultados.length === 1) alVender((exacto || resultados[0]).codigo)
  }

  return (
    <>
      <section className="inicio-cabeza">
        <p className="sub">{saludo()} · <strong>FerreSys</strong>, el mostrador de la ferretería de barrio</p>
        <h1>¿Qué necesita el cliente?</h1>
        <p className="sub">Vendé rápido, controlá el stock y sabé qué reponer antes de quedarte sin artículos.</p>
      </section>

      <section aria-label="Buscar un artículo">
        <div className="buscador-grande">
          <Icono nombre="buscar" tam={28} />
          <label htmlFor="busca-inicio" className="solo-lectores">Buscar artículo por nombre, código o marca</label>
          <input id="busca-inicio" type="search" autoComplete="off" placeholder="Buscar por nombre o código…  (Enter lo lleva al carrito)"
            value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={alEnter} />
        </div>
        {q && (
          <div className="resultados-inicio" role="region" aria-live="polite" aria-label="Resultados de la búsqueda">
            {resultados.length === 0
              ? <p className="sub">No hay artículos que coincidan con “{texto}”.</p>
              : <>
                  <div className="etiquetas">{resultados.slice(0, 6).map((p) => <EtiquetaPrecio key={p.codigo} producto={p} alElegir={(x) => alVender(x.codigo)} />)}</div>
                  {resultados.length > 6 && <p className="sub">{resultados.length - 6} resultados más. <button type="button" className="enlace" onClick={() => alIr('inventario')}>Ver todos en el inventario</button></p>}
                </>}
          </div>
        )}
      </section>

      <section aria-label="Acciones del mostrador">
        <ul className="acciones-grandes">
          {ACCIONES.map((a) => (
            <li key={a.id} className={a.principal ? 'principal' : undefined}>
              <button type="button" className="accion-grande" onClick={() => alIr(a.id)}>
                <Icono nombre={a.icono} tam={a.principal ? 44 : 34} />
                <span className="accion-texto"><strong>{a.texto}</strong><small>{a.ayuda}</small></span>
                {a.alerta && bajos > 0 && <span className="accion-aviso" aria-label={bajos + ' para reponer'}>{bajos}</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="tablero" aria-label="Cómo viene el día">
        <h2>Cómo viene el día</h2>
        <dl>
          <div><dt>Ventas de hoy</dt><dd>{pesos(hoy.total)}</dd><small>{hoy.cantidad} {hoy.cantidad === 1 ? 'venta' : 'ventas'}</small></div>
          <div><dt>Fiados por cobrar</dt><dd>{pesos(deuda)}</dd><small>{fiados.length} {fiados.length === 1 ? 'cliente' : 'clientes'}</small></div>
          <div className={bajos ? 'alerta-celda' : undefined}><dt>Para reponer</dt><dd>{bajos}</dd><small>{bajos === 1 ? 'artículo bajo mínimo' : 'artículos bajo mínimo'}</small></div>
        </dl>
      </section>

      <section className="card" aria-labelledby="t-cajones">
        <h2 id="t-cajones">Cajones de stock</h2>
        <p className="sub">Cada cajón es una categoría. Los rojos tienen artículos bajo el mínimo.</p>
        {productos.length === 0
          ? <p className="sub">Todavía no hay artículos cargados. <button type="button" className="enlace" onClick={() => alIr('nuevo')}>Cargar el primero</button></p>
          : <Cajonera categorias={porCategoria(productos)} alElegir={() => alIr('inventario')} />}
      </section>
    </>
  )
}
