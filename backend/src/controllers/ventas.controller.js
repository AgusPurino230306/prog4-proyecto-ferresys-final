import { archivo, enFila } from '../data/archivoJson.js';
import { productosJson } from '../data/productosArchivo.js';
import { ErrorApi } from '../middlewares/errores.js';

// Ventas del punto de venta. Cada operación cambia DOS archivos (ventas y stock de productos):
// se hacen dentro de la misma tarea de la fila, así la venta y el stock nunca quedan desparejos.

const ventasJson = archivo('ventas.json');
export const MEDIOS = ['Efectivo', 'Tarjeta débito', 'Tarjeta crédito', 'Transferencia', 'Fiado'];
const hoy = () => new Date().toLocaleDateString('sv-SE');
const conDescuento = (monto, descuento) => Math.round(monto * (1 - descuento / 100));

function buscarVenta(ventas, id) {
  const venta = ventas.find((v) => v.id === id);
  if (!venta) throw new ErrorApi(404, 'Venta no encontrada');
  return venta;
}

// Revisa el cuerpo de POST /api/ventas. Devuelve { cantidades: Map(codigo → cantidad), pago, descuento, cliente }
function validarVenta(b) {
  const errores = {};
  if (!Array.isArray(b?.items) || b.items.length === 0) errores.items = 'Agregá al menos un producto.';
  else if (b.items.some((i) => typeof i?.codigo !== 'string' || !Number.isInteger(i.cant) || i.cant < 1)) errores.items = 'Cada producto necesita un "codigo" y una "cant" entera de 1 o más.';
  if (!MEDIOS.includes(b?.pago)) errores.pago = 'El medio de pago debe ser uno de: ' + MEDIOS.join(', ') + '.';
  const descuento = b?.descuento ?? 0;
  if (typeof descuento !== 'number' || descuento < 0 || descuento > 100) errores.descuento = 'El descuento va de 0 a 100 %.';
  const cliente = typeof b?.cliente === 'string' ? b.cliente.trim().slice(0, 80) : '';
  if (b?.pago === 'Fiado' && !cliente) errores.cliente = 'Para vender en fiado hace falta el nombre del cliente.';
  if (Object.keys(errores).length) throw new ErrorApi(400, 'Datos inválidos: ' + Object.values(errores).join(' '), errores);

  const cantidades = new Map();   // si un código viene dos veces, se suman
  for (const i of b.items) cantidades.set(i.codigo, (cantidades.get(i.codigo) ?? 0) + i.cant);
  return { cantidades, pago: b.pago, descuento, cliente: cliente || 'Consumidor final' };
}

// GET /api/ventas  →  200 con todas las ventas (la más vieja primero)
export async function listarVentas(req, res) {
  res.json(await ventasJson.leer());
}

// GET /api/ventas/:id  →  200 o 404
export async function obtenerVenta(req, res) {
  res.json(buscarVenta(await ventasJson.leer(), req.params.id));
}

// POST /api/ventas  →  201 con { venta, productos } (los productos con el stock ya descontado)
// Cuerpo: { "items": [{ "codigo": "HEM-001", "cant": 2 }], "pago": "Efectivo", "descuento": 10, "cliente": "" }
// El precio lo pone el servidor (el de productos.json), no el que mande el navegador.
export async function crearVenta(req, res) {
  const { cantidades, pago, descuento, cliente } = validarVenta(req.body);

  const resultado = await enFila(async () => {
    const [productos, ventas] = await Promise.all([productosJson.leer(), ventasJson.leer()]);
    // Primero se revisa todo; recién después se cambia
    const lineas = [...cantidades].map(([codigo, cant]) => {
      const p = productos.find((x) => x.codigo === codigo);
      if (!p) throw new ErrorApi(404, 'Producto no encontrado: ' + codigo);
      if (p.stock < cant) throw new ErrorApi(400, `No hay stock suficiente de ${p.nombre} (quedan ${p.stock}).`);
      return { p, cant };
    });
    for (const { p, cant } of lineas) p.stock -= cant;

    const numero = ventas.reduce((m, v) => Math.max(m, Number(v.id.slice(2)) || 0), 0) + 1;
    const venta = {
      id: 'T-' + String(numero).padStart(5, '0'),
      fecha: new Date().toLocaleString('es-AR', { hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }),
      dia: hoy(), cliente, pago, descuento, estado: 'completada', devoluciones: [],
      items: lineas.map(({ p, cant }) => ({ codigo: p.codigo, nombre: p.nombre, precio: p.precio, cant, devuelto: 0 })),
    };
    venta.total = conDescuento(venta.items.reduce((s, i) => s + i.precio * i.cant, 0), descuento);
    ventas.push(venta);
    await productosJson.guardar(productos);
    await ventasJson.guardar(ventas);
    return { venta, productos: lineas.map(({ p }) => p) };
  });
  res.status(201).json(resultado);
}

// POST /api/ventas/:id/devolucion  →  200 con { venta, productos, monto }
// Cuerpo: { "items": { "HEM-001": 1 } }  (cuántas unidades de cada artículo vuelven)
// El monto se reintegra el día de la devolución, con el mismo descuento de la venta.
export async function devolver(req, res) {
  const pedidos = req.body?.items;
  const entradas = pedidos && typeof pedidos === 'object' && !Array.isArray(pedidos) ? Object.entries(pedidos).filter(([, n]) => n !== 0) : [];
  if (!entradas.length || entradas.some(([, n]) => !Number.isInteger(n) || n < 1)) {
    throw new ErrorApi(400, 'Enviá "items": { codigo: cantidad } con cantidades enteras de 1 o más.');
  }

  const resultado = await enFila(async () => {
    const [productos, ventas] = await Promise.all([productosJson.leer(), ventasJson.leer()]);
    const venta = buscarVenta(ventas, req.params.id);
    if (venta.estado === 'anulada') throw new ErrorApi(400, 'La venta está anulada.');
    const lineas = entradas.map(([codigo, n]) => {
      const item = venta.items.find((i) => i.codigo === codigo);
      if (!item) throw new ErrorApi(400, `El artículo ${codigo} no está en la venta ${venta.id}.`);
      if (n > item.cant - item.devuelto) throw new ErrorApi(400, `De ${item.nombre} se pueden devolver como máximo ${item.cant - item.devuelto}.`);
      return { item, n, p: productos.find((x) => x.codigo === codigo) };   // p puede no existir si se eliminó del inventario
    });
    for (const { item, n, p } of lineas) { item.devuelto += n; if (p) p.stock += n; }
    const monto = conDescuento(lineas.reduce((s, { item, n }) => s + item.precio * n, 0), venta.descuento);
    venta.devoluciones.push({ dia: hoy(), monto });

    await productosJson.guardar(productos);
    await ventasJson.guardar(ventas);
    return { venta, productos: lineas.map(({ p }) => p).filter(Boolean), monto };
  });
  res.json(resultado);
}

// POST /api/ventas/:id/anular  →  200 con { venta, productos, restante }
// Todo lo que no se había devuelto vuelve al stock. El reintegro queda anotado con el día en que se hizo,
// para que la caja de ese día lo descuente (aunque la venta sea de otro día).
export async function anular(req, res) {
  const resultado = await enFila(async () => {
    const [productos, ventas] = await Promise.all([productosJson.leer(), ventasJson.leer()]);
    const venta = buscarVenta(ventas, req.params.id);
    if (venta.estado === 'anulada') throw new ErrorApi(400, 'La venta ya estaba anulada.');
    const cambiados = [];
    let pendiente = 0;
    for (const item of venta.items) {
      const n = item.cant - item.devuelto;
      if (!n) continue;
      pendiente += item.precio * n;
      const p = productos.find((x) => x.codigo === item.codigo);
      if (p) { p.stock += n; cambiados.push(p); }
      item.devuelto = item.cant;
    }
    const restante = conDescuento(pendiente, venta.descuento);
    venta.estado = 'anulada';
    venta.anulacion = { dia: hoy(), monto: restante };
    await productosJson.guardar(productos);
    await ventasJson.guardar(ventas);
    return { venta, productos: cambiados, restante };
  });
  res.json(resultado);
}
