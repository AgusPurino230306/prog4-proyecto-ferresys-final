import { useState } from 'react'
import Buscador from '../components/Buscador.jsx'
import Filtros from '../components/Filtros.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import ImagenProducto from '../components/ImagenProducto.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import TarjetaKpi from '../components/TarjetaKpi.jsx'
import Icono from '../components/Icono.jsx'
import CambiarFoto from '../components/CambiarFoto.jsx'
import Confirmar from '../components/Confirmar.jsx'
import { pesos } from '../utils/formato.js'

// Color de la insignia de stock: verde si alcanza el mínimo, amarillo si está por debajo, rojo si es crítico
const stockTipo = (p) => (p.stock >= p.minimo ? 'ok' : p.stock / p.minimo < 0.3 ? 'bad' : 'warn')

const columnas = (alFoto, alEditar, alBorrar) => [
  { titulo: 'Código', num: true, orden: (p) => p.codigo, ver: (p) => p.codigo },
  { titulo: 'Producto', orden: (p) => p.nombre, ver: (p) => (
    <div className="persona">
      <button type="button" className="thumb-boton" aria-label={'Cambiar la foto de ' + p.nombre} onClick={() => alFoto(p)}><ImagenProducto producto={p} clase="thumb" /></button>
      <strong>{p.nombre}</strong>
    </div>) },
  { titulo: 'Marca', orden: (p) => p.marca ?? '', ver: (p) => p.marca ?? '—' },
  { titulo: 'Proveedor', orden: (p) => p.proveedor ?? '', ver: (p) => <Etiqueta tipo="">{p.proveedor ?? '—'}</Etiqueta> },
  { titulo: 'Categoría', orden: (p) => p.categoria, ver: (p) => p.categoria },
  { titulo: 'Stock', num: true, orden: (p) => p.stock, ver: (p) => (
    <Etiqueta tipo={stockTipo(p)}>{p.stock < p.minimo && <Icono nombre="alertas" tam={14} />}{p.stock}</Etiqueta>) },
  { titulo: 'Costo', num: true, orden: (p) => p.costo, ver: (p) => pesos(p.costo) },
  { titulo: 'Precio', num: true, orden: (p) => p.precio, ver: (p) => pesos(p.precio) },
  { titulo: 'Actualizado', num: true, orden: (p) => p.actualizado ?? '', ver: (p) => p.actualizado ?? '—' },
  { titulo: 'Acciones', ver: (p) => (
    <div className="acciones-fila">
      <button className="btn btn-chico" type="button" onClick={() => alEditar(p.codigo)} aria-label={'Editar ' + p.nombre}>Editar</button>
      <button className="btn btn-chico btn-peligro" type="button" onClick={() => alBorrar(p)} aria-label={'Eliminar ' + p.nombre}>Eliminar</button>
    </div>) },
]

// Descarga la lista visible como CSV (con ";" para que Excel en español lo abra bien)
function exportarCsv(productos) {
  const filas = [['Código', 'Producto', 'Marca', 'Proveedor', 'Categoría', 'Stock', 'Mínimo', 'Costo', 'Precio', 'Actualizado'],
    ...productos.map((p) => [p.codigo, p.nombre, p.marca ?? '', p.proveedor ?? '', p.categoria, p.stock, p.minimo, p.costo, p.precio, p.actualizado ?? ''])]
  const csv = '\ufeff' + filas.map((f) => f.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url; a.download = 'inventario.csv'; a.click()
  URL.revokeObjectURL(url)
}

export default function Inventario({ productos, alIrNuevo, alEditar, alEliminar, alCambiarFoto, avisar }) {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [editando, setEditando] = useState(null)   // producto al que se le cambia la foto
  const [borrando, setBorrando] = useState(null)   // producto que se va a eliminar (pide confirmación)
  const [ocupado, setOcupado] = useState(false)    // evita mandar dos veces el mismo pedido

  // Ejecuta un pedido a la API y avisa el resultado (o el mensaje de error que devolvió el servidor)
  async function ejecutar(accion, mensajeOk) {
    setOcupado(true)
    try { await accion(); avisar(mensajeOk) } catch (e) { avisar(e.message) } finally { setOcupado(false) }
  }
  async function confirmarBorrado() {
    const p = borrando
    setBorrando(null)
    await ejecutar(() => alEliminar(p.codigo), p.nombre + ' se eliminó del inventario.')
  }

  const categorias = ['Todas', ...new Set(productos.map((p) => p.categoria))]
  const q = busqueda.trim().toLowerCase()
  const visibles = productos.filter((p) =>
    (categoria === 'Todas' || p.categoria === categoria) &&
    (p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q)))
  const bajos = productos.filter((p) => p.stock < p.minimo).length
  const unidades = productos.reduce((s, p) => s + p.stock, 0)
  const valor = productos.reduce((s, p) => s + p.stock * p.precio, 0)
  const costo = productos.reduce((s, p) => s + p.stock * p.costo, 0)

  return (
    <>
      <section className="page-head">
        <div><h1>Inventario</h1><p className="sub">{productos.length} productos registrados · {bajos} con stock bajo · tocá una miniatura para cambiar su foto</p></div>
        <div className="acciones">
          <button className="btn" type="button" onClick={() => exportarCsv(visibles)}><Icono nombre="exportar" />Exportar CSV</button>
          <button className="btn btn-primary" type="button" onClick={alIrNuevo}><Icono nombre="nuevo" />Nuevo producto</button>
        </div>
      </section>
      <section className="grid-kpi" aria-label="Resumen del inventario">
        <TarjetaKpi icono="inventario" titulo="En stock" valor={unidades} color="purple" detalle="unidades" />
        <TarjetaKpi icono="cierre" titulo="Valor en stock" valor={pesos(valor)} color="teal" detalle="a precio de venta" />
        <TarjetaKpi icono="facturacion" titulo="Costo de stock" valor={pesos(costo)} color="orange" detalle="a precio de compra" />
        <TarjetaKpi icono="aumento" titulo="Ganancia estimada" valor={pesos(valor - costo)} color="teal" detalle="valor menos costo" />
      </section>
      <section className="tools" aria-label="Búsqueda y filtros">
        <Buscador valor={busqueda} alCambiar={setBusqueda} />
        <Filtros opciones={categorias} actual={categoria} alElegir={setCategoria} />
      </section>
      <section aria-label="Listado de productos">
        <TablaDatos columnas={columnas(setEditando, alEditar, setBorrando)} filas={visibles} clave={(p) => p.codigo} porPagina={50} />
        {visibles.length === 0 && <p className="sub">No hay productos que coincidan. Probá con otro nombre o categoría.</p>}
      </section>
      {editando && (
        <CambiarFoto producto={editando} alCancelar={() => setEditando(null)}
          alGuardar={(img) => { const p = editando; setEditando(null); ejecutar(() => alCambiarFoto(p.codigo, img ?? ''), img ? 'Foto guardada.' : 'Se quitó la foto.') }} />
      )}
      {borrando && (
        <Confirmar titulo={'Eliminar ' + borrando.nombre} textoAceptar={ocupado ? 'Eliminando…' : 'Eliminar producto'}
          alAceptar={confirmarBorrado} alCancelar={() => setBorrando(null)}>
          <p>Se va a eliminar <strong>{borrando.codigo} · {borrando.nombre}</strong> ({borrando.stock} unidades en stock).</p>
          <p className="sub">Esta acción no se puede deshacer.</p>
        </Confirmar>
      )}
    </>
  )
}
