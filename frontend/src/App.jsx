import { useEffect, useRef, useState } from 'react'
import Barra from './components/Barra.jsx'
import MenuCompleto from './components/MenuCompleto.jsx'
import Cargable from './components/Cargable.jsx'
import Inicio from './pages/Inicio.jsx'
import Panel from './pages/Panel.jsx'
import PuntoDeVenta from './pages/PuntoDeVenta.jsx'
import Devoluciones from './pages/Devoluciones.jsx'
import Inventario from './pages/Inventario.jsx'
import NuevoProducto from './pages/NuevoProducto.jsx'
import AumentoPrecios from './pages/AumentoPrecios.jsx'
import ListasProveedores from './pages/ListasProveedores.jsx'
import Alertas from './pages/Alertas.jsx'
import Cierre from './pages/Cierre.jsx'
import Facturacion from './pages/Facturacion.jsx'
import Presupuestos from './pages/Presupuestos.jsx'
import Fiados from './pages/Fiados.jsx'
import Empleados from './pages/Empleados.jsx'
import useDatos from './hooks/useDatos.js'
import useProductos from './hooks/useProductos.js'
import { crearProducto, modificarProducto, eliminarProducto, moverStock, actualizarPrecios } from './api/productos.js'
import useAlmacenado from './hooks/useAlmacenado.js'
import { hoyISO } from './utils/formato.js'
import { fiadosActuales } from './utils/fiados.js'

// Todas las pantallas de la aplicación. "oculta" = no aparece en el menú (se llega desde otra pantalla).
const PANTALLAS = [
  { id: 'inicio', icono: 'mostrador', texto: 'Inicio', grupo: '' },
  { id: 'panel', icono: 'panel', texto: 'Resumen y gráficos', grupo: '' },
  { id: 'pos', icono: 'pos', texto: 'Punto de venta', grupo: 'Ventas' },
  { id: 'devoluciones', icono: 'devoluciones', texto: 'Devoluciones', grupo: 'Ventas' },
  { id: 'facturacion', icono: 'facturacion', texto: 'Facturación', grupo: 'Ventas' },
  { id: 'presupuestos', icono: 'presupuestos', texto: 'Presupuestos', grupo: 'Ventas' },
  { id: 'fiados', icono: 'fiados', texto: 'Libreta de fiados', grupo: 'Ventas' },
  { id: 'inventario', icono: 'inventario', texto: 'Inventario', grupo: 'Stock' },
  { id: 'alertas', icono: 'alertas', texto: 'Alertas de stock', grupo: 'Stock' },
  { id: 'aumento', icono: 'aumento', texto: 'Aumento de precios', grupo: 'Stock' },
  { id: 'listas', icono: 'importar', texto: 'Listas de proveedores', grupo: 'Stock' },
  { id: 'nuevo', icono: 'nuevo', texto: 'Nuevo producto', grupo: 'Stock', oculta: true },
  { id: 'editar', icono: 'nuevo', texto: 'Editar producto', grupo: 'Stock', oculta: true },
  { id: 'cierre', icono: 'cierre', texto: 'Cierre de caja', grupo: 'Administración' },
  { id: 'empleados', icono: 'empleados', texto: 'Empleados', grupo: 'Administración' },
]

// La pantalla actual va en la dirección (#/inventario, #/editar/HEM-001): así funcionan el botón
// "atrás" del navegador y del celular, recargar la página y guardar el enlace a una pantalla.
function leerDireccion() {
  const [, id, codigo] = window.location.hash.split('/')
  const existe = PANTALLAS.some((p) => p.id === id)
  return { pantalla: existe ? id : 'inicio', editando: id === 'editar' && codigo ? decodeURIComponent(codigo) : null }
}

export default function App() {
  // ---- Estado de la interfaz ----
  const [direccion, setDireccion] = useState(leerDireccion)
  const { pantalla, editando } = direccion
  const [agregarInicial, setAgregarInicial] = useState(null)   // código elegido en el Inicio para abrir el punto de venta con él
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [tema, setTema] = useAlmacenado('tema', 'light')
  const [aviso, setAviso] = useState('')
  const temporizador = useRef(null)


  // ---- Productos: vienen de la API propia (backend/) y cada cambio se guarda en el servidor ----
  const apiProductos = useProductos()
  const productos = apiProductos.datos

  // ---- Estado del negocio que todavía se guarda en el navegador ----
  const [ventas, setVentas] = useAlmacenado('ferresys_ventas', [])
  const [movimientos, setMovimientos] = useAlmacenado('ferresys_fiados', [])   // fiados y pagos hechos desde el punto de venta
  const [cierresPropios, setCierresPropios] = useAlmacenado('ferresys_cierres', [])           // cierres de caja hechos en esta computadora
  const [preciosPrevios, setPreciosPrevios] = useAlmacenado('ferresys_precios_prev', null)   // { codigo: precio } antes del último aumento

  // ---- Datos de ejemplo de solo lectura (public/data) ----
  const apiFacturas = useDatos('data/facturas.json')
  const apiPresupuestos = useDatos('data/presupuestos.json')
  const apiFiados = useDatos('data/fiados.json')
  const apiEmpleados = useDatos('data/empleados.json')
  const apiCierres = useDatos('data/cierres.json')

  const alertas = productos.filter((p) => p.stock < p.minimo).length

  useEffect(() => () => clearTimeout(temporizador.current), [])
  function avisar(mensaje) {
    setAviso(mensaje); clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => setAviso(''), 3500)
  }
  // Cambiar de pantalla = cambiar la dirección. El evento "hashchange" actualiza el estado
  // (también cuando el usuario toca "atrás" o "adelante").
  const ir = (id, codigo) => { window.location.hash = '/' + id + (codigo ? '/' + encodeURIComponent(codigo) : ''); setMenuAbierto(false) }
  useEffect(() => {
    const alCambiar = () => { setDireccion(leerDireccion()); setMenuAbierto(false); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  // ---- Operaciones sobre productos (cada una es un pedido a la API) ----
  // Si la API responde con error, la función lanza ese error y la pantalla muestra su mensaje.
  async function guardarNuevo(producto) {                    // POST /api/productos
    apiProductos.agregar(await crearProducto(producto))
  }
  async function guardarEdicion(producto) {                  // PUT /api/productos/:codigo
    apiProductos.actualizar([await modificarProducto(producto.codigo, producto)])
  }
  async function eliminar(codigo) {                          // DELETE /api/productos/:codigo
    await eliminarProducto(codigo)
    apiProductos.quitar(codigo)
  }
  async function cambiarFoto(codigo, imagen) {               // PUT con la foto nueva (o sin foto)
    const p = productos.find((x) => x.codigo === codigo)
    apiProductos.actualizar([await modificarProducto(codigo, { ...p, imagen })])
  }
  // Suma o resta stock en el servidor (PATCH /api/productos/stock). pedidos = { codigo: cantidad }
  async function mover(pedidos) {
    const lista = Object.entries(pedidos).filter(([, n]) => n !== 0).map(([codigo, cantidad]) => ({ codigo, cantidad }))
    if (lista.length) apiProductos.actualizar(await moverStock(lista))
  }

  // ---- Operaciones de ventas ----
  // Primero se descuenta el stock en el servidor: si no alcanza, la venta no se registra.
  async function vender(venta) {
    await mover(Object.fromEntries(venta.items.map((i) => [i.codigo, -i.cant])))
    setVentas((v) => [...v, venta])
    if (venta.pago === 'Fiado') setMovimientos((m) => [...m, { cliente: venta.cliente, monto: venta.total, dia: venta.dia }])
  }
  async function devolver(id, pedidos) {
    await mover(pedidos)
    // Se guarda cuánto se reintegró y qué día, para que el cierre de caja lo reste ese día
    const original = ventas.find((v) => v.id === id)
    const bruto = Object.entries(pedidos).reduce((s, [codigo, n]) => s + n * original.items.find((i) => i.codigo === codigo).precio, 0)
    const monto = Math.round(bruto * (1 - original.descuento / 100))
    if (original.pago === 'Fiado') setMovimientos((m) => [...m, { cliente: original.cliente, monto: -monto, dia: hoyISO() }])
    setVentas((lista) => lista.map((v) => (v.id !== id ? v : {
      ...v,
      devoluciones: [...(v.devoluciones || []), { dia: hoyISO(), monto }],
      items: v.items.map((i) => (pedidos[i.codigo] ? { ...i, devuelto: i.devuelto + pedidos[i.codigo] } : i)),
    })))
  }
  async function anular(id) {
    const v = ventas.find((x) => x.id === id)
    await mover(Object.fromEntries(v.items.map((i) => [i.codigo, i.cant - i.devuelto])))
    if (v.pago === 'Fiado') {
      const restante = Math.round(v.items.reduce((s, i) => s + (i.cant - i.devuelto) * i.precio, 0) * (1 - v.descuento / 100))
      setMovimientos((m) => [...m, { cliente: v.cliente, monto: -restante, dia: hoyISO() }])
    }
    setVentas((lista) => lista.map((x) => (x.id !== id ? x : { ...x, estado: 'anulada', items: x.items.map((i) => ({ ...i, devuelto: i.cant })) })))
  }
  // Aumento masivo: se guardan los precios anteriores para poder volver atrás (PATCH /api/productos/precios)
  async function aplicarAumento(nuevos) {
    const anteriores = Object.fromEntries(Object.keys(nuevos).map((c) => [c, productos.find((p) => p.codigo === c).precio]))
    apiProductos.actualizar(await actualizarPrecios(nuevos))
    setPreciosPrevios(anteriores)
  }
  async function deshacerAumento() {
    if (!preciosPrevios) return
    // Solo los que todavía existen (alguno pudo haberse eliminado después del aumento)
    const vigentes = Object.fromEntries(Object.entries(preciosPrevios).filter(([c]) => productos.some((p) => p.codigo === c)))
    if (Object.keys(vigentes).length) apiProductos.actualizar(await actualizarPrecios(vigentes))
    setPreciosPrevios(null)
  }

  const actual = PANTALLAS.find((p) => p.id === pantalla)
  // El título de la pestaña dice en qué pantalla está (también lo leen los lectores de pantalla)
  useEffect(() => { document.title = actual.texto + ' · FerreSys' }, [actual])
  const cargandoPanel = apiProductos.cargando || apiFacturas.cargando || apiFiados.cargando || apiCierres.cargando
  const errorPanel = apiProductos.error || apiFacturas.error || apiFiados.error || apiCierres.error
  const fiados = fiadosActuales(apiFiados.datos, movimientos)
  const nuevoMovimiento = (m) => setMovimientos((lista) => [...lista, m])
  // Cierres propios primero (más nuevos), después los de ejemplo
  const cierres = [...cierresPropios].reverse().concat(apiCierres.datos)
  const nombresEmpleados = apiEmpleados.datos.map((e) => e.nombre.split(' ')[0])
  const cambiarTema = () => setTema(tema === 'dark' ? 'light' : 'dark')

  // Renderizado condicional: solo se muestra la pantalla elegida
  const vistas = {
    inicio: <Cargable api={apiProductos}>{(prods) => <Inicio productos={prods} ventas={ventas} fiados={fiados} alIr={ir}
      alVender={(codigo) => { setAgregarInicial(codigo); ir('pos') }} />}</Cargable>,
    panel: <Panel productos={productos} facturas={apiFacturas.datos} cierres={cierres} fiados={fiados} ventas={ventas} cargando={cargandoPanel} error={errorPanel} />,
    pos: <Cargable api={apiProductos}>{(prods) => <PuntoDeVenta productos={prods} ventas={ventas} alVender={vender} avisar={avisar}
      agregarInicial={agregarInicial} alUsarInicial={() => setAgregarInicial(null)} />}</Cargable>,
    devoluciones: <Devoluciones ventas={ventas} alDevolver={devolver} alAnular={anular} avisar={avisar} />,
    facturacion: <Cargable api={apiFacturas}>{(d) => <Facturacion facturas={d} />}</Cargable>,
    presupuestos: <Cargable api={apiPresupuestos}>{(d) => <Presupuestos presupuestos={d} />}</Cargable>,
    fiados: <Cargable api={apiFiados}>{(d) => <Fiados fiados={fiadosActuales(d, movimientos)} alMovimiento={nuevoMovimiento} avisar={avisar} />}</Cargable>,
    inventario: <Cargable api={apiProductos}>{(prods) => <Inventario productos={prods} alIrNuevo={() => ir('nuevo')}
      alEditar={(codigo) => ir('editar', codigo)} alEliminar={eliminar} alCambiarFoto={cambiarFoto} avisar={avisar} />}</Cargable>,
    alertas: <Cargable api={apiProductos}>{(prods) => <Alertas productos={prods} />}</Cargable>,
    aumento: <Cargable api={apiProductos}>{(prods) => <AumentoPrecios productos={prods} hayPrevio={Boolean(preciosPrevios)} alAplicar={aplicarAumento} alDeshacer={deshacerAumento} avisar={avisar} />}</Cargable>,
    listas: <ListasProveedores avisar={avisar} alCambiarProductos={apiProductos.recargar} />,
    nuevo: <Cargable api={apiProductos}>{(prods) => <NuevoProducto key="nuevo" productos={prods} alGuardar={guardarNuevo} />}</Cargable>,
    editar: <Cargable api={apiProductos}>{(prods) => <NuevoProducto key={editando} productos={prods} inicial={prods.find((p) => p.codigo === editando)}
      alGuardar={guardarEdicion} alVolver={() => ir('inventario')} />}</Cargable>,
    cierre: <Cargable api={apiCierres}>{() => <Cierre cierres={cierres} ventas={ventas} empleados={nombresEmpleados}
      alCerrar={(c) => setCierresPropios((lista) => [...lista, c])} avisar={avisar} />}</Cargable>,
    empleados: <Cargable api={apiEmpleados}>{(d) => <Empleados empleados={d} />}</Cargable>,
  }

  return (
    <div className="app" data-theme={tema}>
      <Barra titulo={actual.texto} enInicio={actual.id === 'inicio'} alertas={alertas} tema={tema} alCambiarTema={cambiarTema}
        alInicio={() => ir('inicio')} alMenu={() => setMenuAbierto(true)} alIrAlertas={() => ir('alertas')} />
      <div className="content">
        <main>{vistas[pantalla]}</main>
        {aviso && <p className="alerta aviso-fijo" role="status">{aviso}</p>}
        <footer>FerreSys · Gestión ferretera</footer>
      </div>
      {menuAbierto && <MenuCompleto pantallas={PANTALLAS} actual={pantalla} alIr={ir} alCerrar={() => setMenuAbierto(false)}
        tema={tema} alCambiarTema={cambiarTema} />}
    </div>
  )
}
