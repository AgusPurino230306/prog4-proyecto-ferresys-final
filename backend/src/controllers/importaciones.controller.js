import { archivo, enFila } from '../data/archivoJson.js';
import { productosJson } from '../data/productosArchivo.js';
import { ErrorApi } from '../middlewares/errores.js';
import { validarPerfil, PERFIL_BASE } from '../importacion/perfil.js';
import { analizar, leerArchivo } from '../importacion/analisis.js';

// Carga de listas de precios de proveedores (archivos CSV).
// Flujo: 1) leer el archivo para elegir las columnas, 2) vista previa (no escribe nada),
// 3) aplicar (todo o nada) y 4) deshacer desde el historial si algo salió mal.

const proveedoresJson = archivo('proveedores.json');
const importacionesJson = archivo('importaciones.json');
const hoy = () => new Date().toLocaleDateString('sv-SE');

// "bre" → "BRE-". Vacío = los códigos de la lista ya son los del sistema (no se les agrega nada).
const normalizarPrefijo = (p) => (p ? p.trim().toUpperCase().replace(/-+$/, '') + '-' : '');

function validarProveedor(cuerpo) {
  const b = cuerpo ?? {};
  const { errores, perfil } = validarPerfil(b.perfil);
  if (!(typeof b.nombre === 'string' && b.nombre.trim().length >= 2 && b.nombre.trim().length <= 80)) errores.nombre = 'El nombre del proveedor es obligatorio (2 a 80 letras).';
  const prefijo = typeof b.prefijo === 'string' ? b.prefijo.trim() : '';
  if (prefijo && !/^[A-Za-z0-9]{1,8}-?$/.test(prefijo)) errores.prefijo = 'El prefijo lleva hasta 8 letras o números (ej.: BRE), o se deja vacío.';
  if (Object.keys(errores).length) throw new ErrorApi(400, 'Datos inválidos: ' + Object.values(errores).join(' '), errores);
  return { nombre: b.nombre.trim(), prefijo: normalizarPrefijo(prefijo), perfil };
}

function revisarDuplicado(proveedores, datos, id) {
  const otro = proveedores.find((p) => p.id !== id && (p.nombre.toLowerCase() === datos.nombre.toLowerCase() || (datos.prefijo && p.prefijo === datos.prefijo)));
  if (otro) throw new ErrorApi(400, 'Ya existe un proveedor con ese nombre o ese prefijo.', otro.nombre.toLowerCase() === datos.nombre.toLowerCase() ? { nombre: 'Ya existe un proveedor con ese nombre.' } : { prefijo: 'Otro proveedor ya usa ese prefijo.' });
}

// ---------- Proveedores ----------

// GET /api/importaciones/proveedores  →  200 con cada proveedor y la fecha de su última lista
export async function listarProveedores(req, res) {
  const [proveedores, importaciones] = await Promise.all([proveedoresJson.leer(), importacionesJson.leer()]);
  res.json(proveedores.map((p) => ({
    ...p,
    ultima: importaciones.filter((i) => i.proveedorId === p.id && !i.deshecha).map((i) => i.fecha).sort().at(-1) ?? null,
  })));
}

// POST /api/importaciones/proveedores  →  201 con el proveedor creado
export async function crearProveedor(req, res) {
  const datos = validarProveedor(req.body);
  const nuevo = await enFila(async () => {
    const proveedores = await proveedoresJson.leer();
    revisarDuplicado(proveedores, datos, null);
    const proveedor = { id: proveedores.reduce((m, p) => Math.max(m, p.id), 0) + 1, ...datos };
    proveedores.push(proveedor);
    await proveedoresJson.guardar(proveedores);
    return proveedor;
  });
  res.status(201).json(nuevo);
}

// PUT /api/importaciones/proveedores/:id  →  200, 400 o 404
export async function modificarProveedor(req, res) {
  const id = Number(req.params.id);
  const datos = validarProveedor(req.body);
  const actualizado = await enFila(async () => {
    const proveedores = await proveedoresJson.leer();
    const proveedor = proveedores.find((p) => p.id === id);
    if (!proveedor) throw new ErrorApi(404, 'Proveedor no encontrado');
    revisarDuplicado(proveedores, datos, id);
    // Si ya se cargaron artículos con un prefijo, cambiarlo los "desconectaría" de las listas nuevas
    if (datos.prefijo !== proveedor.prefijo && (await importacionesJson.leer()).some((i) => i.proveedorId === id && !i.deshecha)) {
      throw new ErrorApi(400, `No se puede cambiar el prefijo: ya hay artículos cargados con ${proveedor.prefijo || 'los códigos de la lista'}.`, { prefijo: 'No se puede cambiar: ya hay listas cargadas.' });
    }
    Object.assign(proveedor, datos);
    await proveedoresJson.guardar(proveedores);
    return proveedor;
  });
  res.json(actualizado);
}

// DELETE /api/importaciones/proveedores/:id  →  204 (los artículos ya cargados no se borran)
export async function eliminarProveedor(req, res) {
  const id = Number(req.params.id);
  await enFila(async () => {
    const proveedores = await proveedoresJson.leer();
    const resto = proveedores.filter((p) => p.id !== id);
    if (resto.length === proveedores.length) throw new ErrorApi(404, 'Proveedor no encontrado');
    await proveedoresJson.guardar(resto);
  });
  res.status(204).end();
}

// ---------- Archivo ----------

function exigirArchivo(req) {
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new ErrorApi(400, 'Falta el archivo de la lista.');
  return req.body;
}

async function proveedorDe(req) {
  const id = Number(req.query.proveedor);
  const proveedor = (await proveedoresJson.leer()).find((p) => p.id === id);
  if (!proveedor) throw new ErrorApi(404, 'Elegí un proveedor.');
  return proveedor;
}

// POST /api/importaciones/leer?separador=;&codificacion=auto  (cuerpo: el archivo)
// Devuelve las primeras filas para que en pantalla se elija qué columna es cada dato.
export function leerLista(req, res) {
  const bytes = exigirArchivo(req);
  const separador = [';', ',', '\t'].includes(req.query.separador) ? req.query.separador : 'auto';
  const codificacion = ['utf-8', 'iso-8859-1'].includes(req.query.codificacion) ? req.query.codificacion : 'auto';
  const { separador: usado, filas } = leerArchivo(bytes, { ...PERFIL_BASE, codificacion, separador });
  const columnas = filas.slice(0, 50).reduce((m, f) => Math.max(m, f.length), 0);
  res.json({ separador: usado, columnas, totalFilas: filas.length, muestra: filas.slice(0, 15).map((f) => f.map((c) => c.slice(0, 60))) });
}

// POST /api/importaciones/vista-previa?proveedor=1  (cuerpo: el archivo)  →  qué cambiaría, sin guardar nada
export async function vistaPrevia(req, res) {
  const bytes = exigirArchivo(req);
  const proveedor = await proveedorDe(req);
  const a = analizar(bytes, proveedor.perfil, proveedor.prefijo, await productosJson.leer());
  const porVariacion = (x, y) => Number(y.sospechoso) - Number(x.sospechoso) || Math.abs(y.pct ?? 999) - Math.abs(x.pct ?? 999);
  res.json({
    proveedor: proveedor.nombre,
    totales: { nuevos: a.nuevos.length, cambios: a.cambios.length, sin_cambio: a.iguales.length, errores: a.errores.length, ignoradas: a.ignoradas, sospechosos: a.cambios.filter((c) => c.sospechoso).length, filas: a.totalFilas },
    nuevos: a.nuevos.slice(0, 50).map(({ fila, codigo, nombre, precio, nombreCortado }) => ({ fila, codigo, nombre, precio, nombreCortado })),
    cambios: [...a.cambios].sort(porVariacion).slice(0, 100).map(({ fila, codigo, nombre, precio, anterior, pct, sospechoso }) => ({ fila, codigo, nombre, precio, anterior, pct, sospechoso })),
    errores: a.errores.slice(0, 100),
  });
}

// POST /api/importaciones?proveedor=1&archivo=lista.csv  (cuerpo: el archivo)  →  201
// Aplica todo o nada: los productos y el historial se guardan juntos.
export async function aplicarLista(req, res) {
  const bytes = exigirArchivo(req);
  const proveedor = await proveedorDe(req);
  const nombreArchivo = String(req.query.archivo ?? '').slice(0, 150);

  const resumen = await enFila(async () => {
    const [productos, importaciones] = await Promise.all([productosJson.leer(), importacionesJson.leer()]);
    const a = analizar(bytes, proveedor.perfil, proveedor.prefijo, productos);
    if (!a.nuevos.length && !a.cambios.length) throw new ErrorApi(400, 'No hay nada para cargar: la lista no trae artículos nuevos ni cambios de precio.');
    const conMargen = proveedor.perfil.margen_pct > 0;   // con margen, la lista trae el costo
    const detalle = [];

    for (const n of a.nuevos) {
      productos.push({
        codigo: n.codigo, nombre: n.nombre, categoria: proveedor.perfil.categoria,
        stock: 0, minimo: 0,                       // entran sin stock hasta que se cuenten
        costo: n.precioLista, precio: n.precio,
        marca: 'Sin marca', proveedor: proveedor.nombre, actualizado: hoy(),
      });
      detalle.push({ codigo: n.codigo, accion: 'alta', antes: null, despues: { precio: n.precio, costo: n.precioLista } });
    }
    const porCodigo = new Map(productos.map((p) => [p.codigo, p]));
    for (const c of a.cambios) {
      const p = porCodigo.get(c.codigo);
      const antes = { precio: p.precio, costo: p.costo };
      p.precio = c.precio;
      p.costo = conMargen ? c.precioLista : Math.min(p.costo, c.precio);   // el precio nunca queda por debajo del costo
      p.actualizado = hoy();
      detalle.push({ codigo: p.codigo, accion: 'precio', antes, despues: { precio: p.precio, costo: p.costo } });
    }

    const registro = {
      id: importaciones.reduce((m, i) => Math.max(m, i.id), 0) + 1,
      fecha: new Date().toISOString(), proveedorId: proveedor.id, proveedor: proveedor.nombre, archivo: nombreArchivo,
      nuevos: a.nuevos.length, actualizados: a.cambios.length, sin_cambio: a.iguales.length, errores: a.errores.length,
      deshecha: false, detalle,
    };
    importaciones.push(registro);
    await productosJson.guardar(productos);
    await importacionesJson.guardar(importaciones);
    return { id: registro.id, nuevos: registro.nuevos, actualizados: registro.actualizados, sin_cambio: registro.sin_cambio, errores: registro.errores };
  });
  res.status(201).json(resumen);
}

// ---------- Historial ----------

// GET /api/importaciones  →  200 con las últimas 50 listas cargadas (sin el detalle)
export async function listarImportaciones(req, res) {
  const importaciones = await importacionesJson.leer();
  res.json(importaciones.slice(-50).reverse().map(({ detalle, ...resto }) => resto));
}

// POST /api/importaciones/:id/deshacer  →  200 con cuántos se revirtieron
// Vuelve atrás solo lo que nadie tocó después: si un precio ya cambió de nuevo, se respeta el cambio más reciente.
export async function deshacerImportacion(req, res) {
  const id = Number(req.params.id);
  const resultado = await enFila(async () => {
    const [productos, importaciones] = await Promise.all([productosJson.leer(), importacionesJson.leer()]);
    const imp = importaciones.find((i) => i.id === id);
    if (!imp) throw new ErrorApi(404, 'Importación no encontrada');
    if (imp.deshecha) throw new ErrorApi(400, 'Esta importación ya fue deshecha.');
    let revertidos = 0, omitidos = 0;
    const borrar = new Set();
    for (const d of imp.detalle) {
      const p = productos.find((x) => x.codigo === d.codigo);
      if (!p || p.precio !== d.despues.precio) { omitidos++; continue; }
      if (d.accion === 'alta') {
        if (p.stock > 0) { omitidos++; continue; }      // ya se le cargó stock: se deja
        borrar.add(p.codigo);
      } else { p.precio = d.antes.precio; p.costo = d.antes.costo; p.actualizado = hoy(); }
      revertidos++;
    }
    imp.deshecha = true;
    await productosJson.guardar(productos.filter((p) => !borrar.has(p.codigo)));
    await importacionesJson.guardar(importaciones);
    return { revertidos, omitidos };
  });
  res.json(resultado);
}
