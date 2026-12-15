import { leerProductos, modificarProductos } from '../data/productosArchivo.js';
import { validarProducto } from './productos.validacion.js';
import { ErrorApi } from '../middlewares/errores.js';

// Pasa a minúsculas y quita acentos, para buscar "plomeria" y encontrar "Plomería"
const normalizar = (texto) => String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Lanza un 400 si la validación encontró problemas
function exigirValido(errores) {
  const campos = Object.keys(errores);
  if (campos.length) {
    throw new ErrorApi(400, 'Datos inválidos: ' + Object.values(errores).join(' '), errores);
  }
}

// GET /api/productos  →  200 con un array
// Filtros opcionales (query string), se pueden combinar:
//   ?categoria=Pinturas   solo esa categoría
//   ?q=martillo           busca en código, nombre y marca
//   ?bajoStock=true       solo los que están por debajo del stock mínimo
export async function listarProductos(req, res) {
  const { categoria, q, bajoStock } = req.query;
  let productos = await leerProductos();

  if (categoria) productos = productos.filter((p) => normalizar(p.categoria) === normalizar(categoria));
  if (q) {
    const buscado = normalizar(q);
    productos = productos.filter((p) =>
      [p.codigo, p.nombre, p.marca].some((campo) => normalizar(campo).includes(buscado)));
  }
  if (bajoStock === 'true') productos = productos.filter((p) => p.stock < p.minimo);

  res.json(productos);
}

// GET /api/productos/:codigo  →  200 con el producto, o 404
export async function obtenerProducto(req, res) {
  const productos = await leerProductos();
  const producto = productos.find((p) => p.codigo === req.params.codigo);
  if (!producto) throw new ErrorApi(404, 'Producto no encontrado');
  res.json(producto);
}

// POST /api/productos  →  201 con el producto creado, 400 si los datos son inválidos o el código ya existe
export async function crearProducto(req, res) {
  const { errores, producto } = validarProducto(req.body, { conCodigo: true });
  exigirValido(errores);
  const nuevo = { codigo: req.body.codigo, ...producto };

  await modificarProductos((productos) => {
    if (productos.some((p) => p.codigo === nuevo.codigo)) {
      throw new ErrorApi(400, 'Ya existe un producto con el código ' + nuevo.codigo + '.', { codigo: 'Ya existe un producto con ese código.' });
    }
    productos.push(nuevo);
  });
  res.status(201).json(nuevo);
}

// PUT /api/productos/:codigo  →  200 con el producto modificado, 400 o 404
// Reemplaza todos los datos del producto (el código no cambia: es el de la URL).
export async function modificarProducto(req, res) {
  const { codigo } = req.params;
  const { errores, producto } = validarProducto(req.body, { conCodigo: false });
  exigirValido(errores);

  const modificado = await modificarProductos((productos) => {
    const i = productos.findIndex((p) => p.codigo === codigo);
    if (i === -1) throw new ErrorApi(404, 'Producto no encontrado');
    productos[i] = { codigo, ...producto };
    return productos[i];
  });
  res.json(modificado);
}

// DELETE /api/productos/:codigo  →  204 sin contenido, o 404
export async function eliminarProducto(req, res) {
  const { codigo } = req.params;
  await modificarProductos((productos) => {
    const i = productos.findIndex((p) => p.codigo === codigo);
    if (i === -1) throw new ErrorApi(404, 'Producto no encontrado');
    productos.splice(i, 1);
  });
  res.status(204).end();
}

// PATCH /api/productos/stock  →  200 con los productos modificados
// Cuerpo: { "movimientos": [ { "codigo": "HEM-001", "cantidad": -2 }, ... ] }
// cantidad negativa = sale del stock (venta); positiva = vuelve al stock (devolución o anulación).
// Es todo o nada: si un movimiento es inválido, no se aplica ninguno.
export async function moverStock(req, res) {
  const movimientos = req.body?.movimientos;
  if (!Array.isArray(movimientos) || movimientos.length === 0) {
    throw new ErrorApi(400, 'Enviá "movimientos": una lista con { codigo, cantidad }.');
  }
  for (const m of movimientos) {
    if (typeof m?.codigo !== 'string' || !Number.isInteger(m.cantidad) || m.cantidad === 0) {
      throw new ErrorApi(400, 'Cada movimiento necesita un "codigo" y una "cantidad" entera distinta de 0.');
    }
  }

  const modificados = await modificarProductos((productos) => {
    // Primero se revisa todo y recién después se cambia: así no queda nada a medias
    const nuevoStock = new Map();
    for (const { codigo, cantidad } of movimientos) {
      const p = productos.find((x) => x.codigo === codigo);
      if (!p) throw new ErrorApi(404, 'Producto no encontrado: ' + codigo);
      const stock = (nuevoStock.get(p) ?? p.stock) + cantidad;
      if (stock < 0) throw new ErrorApi(400, `No hay stock suficiente de ${p.nombre} (quedan ${p.stock}).`);
      nuevoStock.set(p, stock);
    }
    for (const [p, stock] of nuevoStock) p.stock = stock;
    return [...nuevoStock.keys()];
  });
  res.json(modificados);
}

// PATCH /api/productos/precios  →  200 con los productos modificados
// Cuerpo: { "precios": { "HEM-001": 7150, "PIN-001": 67100 } }   (aumento masivo y "volver al precio anterior")
export async function actualizarPrecios(req, res) {
  const precios = req.body?.precios;
  const entradas = precios && typeof precios === 'object' && !Array.isArray(precios) ? Object.entries(precios) : [];
  if (entradas.length === 0) throw new ErrorApi(400, 'Enviá "precios": un objeto { codigo: precioNuevo }.');
  if (entradas.some(([, precio]) => typeof precio !== 'number' || !(precio > 0))) {
    throw new ErrorApi(400, 'Todos los precios deben ser números mayores a 0.');
  }

  const hoy = new Date().toLocaleDateString('sv-SE');
  const modificados = await modificarProductos((productos) => {
    const lista = entradas.map(([codigo, precio]) => {
      const p = productos.find((x) => x.codigo === codigo);
      if (!p) throw new ErrorApi(404, 'Producto no encontrado: ' + codigo);
      return [p, precio];
    });
    for (const [p, precio] of lista) { p.precio = precio; p.actualizado = hoy; }
    return lista.map(([p]) => p);
  });
  res.json(modificados);
}
