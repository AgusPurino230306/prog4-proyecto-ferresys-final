import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analizar } from '../src/importacion/analisis.js';
import { validarPerfil, PERFIL_BASE } from '../src/importacion/perfil.js';

const productos = [
  { codigo: 'BRE-100', nombre: 'Clavo 2"', precio: 100, costo: 60 },
  { codigo: 'BRE-101', nombre: 'Tuerca 1/4', precio: 50, costo: 30 },
  { codigo: 'BRE-102', nombre: 'Arandela', precio: 20, costo: 10 },
];
// Lista como la exporta Excel en Windows: punto y coma, CRLF y Latin-1 (con ñ)
const lista = (filas) => Buffer.from(['Código;Detalle;Precio', ...filas].join('\r\n'), 'latin1');
const perfil = { ...PERFIL_BASE, formato_numero: 'ar' };

test('vista previa: separa nuevos, cambios de precio, sin cambio, errores y repetidos', () => {
  const a = analizar(lista(['100;Clavo 2";110', '101;Tuerca 1/4;50', '102;Arandela;40', '200;Caño ñandú;1.500,50', '201;Pinza;consultar', '200;Repetido;9']), perfil, 'BRE-', productos);
  assert.deepEqual(a.nuevos.map((n) => [n.codigo, n.nombre, n.precio]), [['BRE-200', 'Caño ñandú', 1500.5]]);
  assert.deepEqual(a.cambios.map((c) => [c.codigo, c.anterior, c.precio, c.pct, c.sospechoso]), [['BRE-100', 100, 110, 10, false], ['BRE-102', 20, 40, 100, true]]);
  assert.equal(a.iguales.length, 1);
  assert.deepEqual(a.errores.map((e) => e.fila), [6, 7]);
  assert.match(a.errores[1].motivo, /repetido/);
});

test('vista previa: el código se compara sin importar mayúsculas y el margen se aplica', () => {
  const a = analizar(lista(['bre-100;Clavo;50']), { ...perfil, margen_pct: 100 }, '', productos);
  assert.equal(a.cambios.length, 0);   // 50 × 2 = 100: mismo precio
  assert.equal(a.iguales.length, 1);
});

test('perfil: valores por defecto, columnas obligatorias y categoría', () => {
  assert.deepEqual(validarPerfil({}).errores, {});
  const { errores } = validarPerfil({ col_codigo: null, col_precio: -1, categoria: 'Otra', margen_pct: '10' });
  assert.deepEqual(Object.keys(errores).sort(), ['categoria', 'col_codigo', 'col_precio', 'margen_pct']);
  const sinCodigo = validarPerfil({ modo_codigo: 'nombre', col_codigo: 3, extra: 'x' });
  assert.equal(sinCodigo.perfil.col_codigo, null);
  assert.equal('extra' in sinCodigo.perfil, false);
});
