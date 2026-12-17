import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Pruebas de punta a punta de la API: se levanta el servidor en un puerto libre y se le hacen
// pedidos HTTP de verdad. Los datos van a una carpeta temporal (DATOS_DIR), así los datos
// de la aplicación no se tocan. Cada ejecución arranca con los datos de ejemplo.
const carpeta = mkdtempSync(path.join(tmpdir(), 'ferresys-pruebas-'));
process.env.DATOS_DIR = carpeta;
const { crearApp } = await import('../src/app.js');
const { prepararDatos } = await import('../src/data/archivoJson.js');

let servidor, base;
before(async () => {
  await prepararDatos();
  servidor = crearApp({ registro: false }).listen(0);
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});
after(() => { servidor.close(); rmSync(carpeta, { recursive: true, force: true }); });

// Hace un pedido y devuelve { status, datos }
async function pedir(metodo, ruta, cuerpo, { crudo } = {}) {
  const r = await fetch(base + ruta, {
    method: metodo,
    headers: cuerpo !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: crudo ?? (cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined),
  });
  const texto = await r.text();
  return { status: r.status, datos: texto ? JSON.parse(texto) : null };
}
const stockDe = async (codigo) => (await pedir('GET', '/productos/' + codigo)).datos.stock;

const NUEVO = { codigo: 'LLA-010', nombre: 'Llave francesa 10"', categoria: 'Herramientas manuales', marca: 'Bahco', proveedor: 'Distribuidora Norte', stock: 6, minimo: 2, costo: 9000, precio: 14500 };

// ---------- Base ----------

test('salud, ruta inexistente y JSON inválido responden en JSON', async () => {
  assert.deepEqual(await pedir('GET', '/salud'), { status: 200, datos: { estado: 'ok' } });
  const r = await pedir('GET', '/no-existe');
  assert.equal(r.status, 404);
  assert.ok(r.datos.error);
  const malo = await pedir('POST', '/productos', undefined, { crudo: '{"nombre": ' });
  assert.equal(malo.status, 400);
});

// ---------- Productos ----------

test('productos: listado y filtros', async () => {
  const todos = await pedir('GET', '/productos');
  assert.equal(todos.status, 200);
  assert.equal(todos.datos.length, 10);
  const plomeria = await pedir('GET', '/productos?categoria=plomeria');   // sin acento ni mayúscula
  assert.deepEqual(plomeria.datos.map((p) => p.codigo), ['PLO-001']);
  const bajos = await pedir('GET', '/productos?bajoStock=true');
  assert.ok(bajos.datos.every((p) => p.stock < p.minimo));
  assert.equal((await pedir('GET', '/productos?q=martillo')).datos[0].codigo, 'HEM-001');
});

test('productos: alta, código repetido y validación por campo', async () => {
  const r = await pedir('POST', '/productos', NUEVO);
  assert.equal(r.status, 201);
  assert.equal(r.datos.codigo, 'LLA-010');
  assert.ok(r.datos.actualizado);

  const repetido = await pedir('POST', '/productos', NUEVO);
  assert.equal(repetido.status, 400);
  assert.ok(repetido.datos.campos.codigo);

  const malo = await pedir('POST', '/productos', { ...NUEVO, codigo: 'mal', precio: 100, categoria: 'Otra' });
  assert.equal(malo.status, 400);
  assert.deepEqual(Object.keys(malo.datos.campos).sort(), ['categoria', 'codigo', 'precio']);
});

test('productos: modificar, eliminar y 404', async () => {
  const r = await pedir('PUT', '/productos/LLA-010', { ...NUEVO, precio: 15000 });
  assert.equal(r.status, 200);
  assert.equal(r.datos.precio, 15000);
  assert.equal((await pedir('PUT', '/productos/NOO-000', NUEVO)).status, 404);
  assert.equal((await pedir('DELETE', '/productos/LLA-010')).status, 204);
  assert.equal((await pedir('GET', '/productos/LLA-010')).status, 404);
  assert.equal((await pedir('DELETE', '/productos/LLA-010')).status, 404);
});

test('stock: todo o nada', async () => {
  const antes = await stockDe('HEM-001');
  const r = await pedir('PATCH', '/productos/stock', { movimientos: [{ codigo: 'HEM-001', cantidad: -1 }, { codigo: 'PLO-001', cantidad: -999 }] });
  assert.equal(r.status, 400);
  assert.equal(await stockDe('HEM-001'), antes);   // el primero tampoco se aplicó
});

// ---------- Ventas ----------

test('ventas: cobrar descuenta stock y usa el precio del servidor', async () => {
  const antes = await stockDe('HEM-001');   // 18 en los datos de ejemplo
  const r = await pedir('POST', '/ventas', { items: [{ codigo: 'HEM-001', cant: 2, precio: 1 }], pago: 'Efectivo', descuento: 10 });
  assert.equal(r.status, 201);
  assert.equal(r.datos.venta.id, 'T-00001');
  assert.equal(r.datos.venta.items[0].precio, 6500);          // no el "precio: 1" que mandó el navegador
  assert.equal(r.datos.venta.total, Math.round(6500 * 2 * 0.9));
  assert.equal(r.datos.venta.cliente, 'Consumidor final');
  assert.equal(r.datos.productos[0].stock, antes - 2);
  assert.equal(await stockDe('HEM-001'), antes - 2);
  assert.equal((await pedir('GET', '/ventas')).datos.length, 1);
});

test('ventas: sin stock, fiado sin cliente y datos inválidos no registran nada', async () => {
  const sinStock = await pedir('POST', '/ventas', { items: [{ codigo: 'PLO-001', cant: 999 }], pago: 'Efectivo' });
  assert.equal(sinStock.status, 400);
  assert.match(sinStock.datos.error, /stock suficiente/);
  const fiado = await pedir('POST', '/ventas', { items: [{ codigo: 'HEM-001', cant: 1 }], pago: 'Fiado' });
  assert.equal(fiado.status, 400);
  assert.ok(fiado.datos.campos.cliente);
  const malo = await pedir('POST', '/ventas', { items: [], pago: 'Cheque', descuento: 200 });
  assert.deepEqual(Object.keys(malo.datos.campos).sort(), ['descuento', 'items', 'pago']);
  assert.equal((await pedir('POST', '/ventas', { items: [{ codigo: 'NOO-000', cant: 1 }], pago: 'Efectivo' })).status, 404);
  assert.equal((await pedir('GET', '/ventas')).datos.length, 1);
});

test('ventas: devolución parcial y anulación devuelven el stock', async () => {
  const antes = await stockDe('HEM-001');
  const dev = await pedir('POST', '/ventas/T-00001/devolucion', { items: { 'HEM-001': 1 } });
  assert.equal(dev.status, 200);
  assert.equal(dev.datos.monto, Math.round(6500 * 0.9));
  assert.equal(await stockDe('HEM-001'), antes + 1);

  const deMas = await pedir('POST', '/ventas/T-00001/devolucion', { items: { 'HEM-001': 5 } });
  assert.equal(deMas.status, 400);
  assert.match(deMas.datos.error, /como máximo 1/);

  const an = await pedir('POST', '/ventas/T-00001/anular');
  assert.equal(an.status, 200);
  assert.equal(an.datos.venta.estado, 'anulada');
  assert.equal(an.datos.restante, Math.round(6500 * 0.9));
  assert.equal(an.datos.venta.anulacion.monto, an.datos.restante);
  assert.match(an.datos.venta.anulacion.dia, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(await stockDe('HEM-001'), antes + 2);

  assert.equal((await pedir('POST', '/ventas/T-00001/anular')).status, 400);
  assert.equal((await pedir('POST', '/ventas/T-99999/anular')).status, 404);
});
