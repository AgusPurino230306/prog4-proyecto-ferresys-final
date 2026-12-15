import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parsearCSV, detectarSeparador, decodificar } from '../src/importacion/csv.js'
import { aNumero } from '../src/importacion/numero.js'
import { aplicarPerfil, codigoDesdeNombre } from '../src/importacion/perfil.js'

test('números argentinos y de Excel', () => {
  const casos = [['1.234,56', 1234.56], ['$ 1.234,56', 1234.56], ['1234,5', 1234.5], ['1234.5', 1234.5], ['1,234.56', 1234.56],
    ['u$s 12,50', 12.5], ['1.234', 1234], ['12,5', 12.5], ['1.234.567,8', 1234567.8], ['0,99', 0.99], ['  850 ', 850]]
  for (const [t, esperado] of casos) assert.equal(aNumero(t), esperado, t)
  for (const t of ['', 'abc', '$', '-', null, 'Consultar', '1,2,3x']) assert.equal(aNumero(t), null, String(t))
})

test('formato fijo manda sobre la deducción', () => {
  assert.equal(aNumero('1.234', 'ar'), 1234)
  assert.equal(aNumero('1.234', 'us'), 1.234)
  assert.equal(aNumero('1,234', 'us'), 1234)
})

test('CSV con comillas, separador dentro de texto, comillas dobles y CRLF', () => {
  const t = 'cod;nombre;precio\r\n1;"Tornillo 3/4; zincado";"1.200,50"\r\n2;"Mecha ""Pro"" 8mm";90\r\n\r\n'
  const f = parsearCSV(t, ';')
  assert.deepEqual(f[1], ['1', 'Tornillo 3/4; zincado', '1.200,50'])
  assert.deepEqual(f[2], ['2', 'Mecha "Pro" 8mm', '90'])
  assert.equal(f[3].length, 1) // fila vacía, se ignora después
})

test('detecta separador y codificación', () => {
  assert.equal(detectarSeparador('a;b;c\n1;2;3'), ';')
  assert.equal(detectarSeparador('a,b,c\n1,2,3'), ',')
  assert.equal(detectarSeparador('a\tb\tc\n1\t2\t3'), '\t')
  assert.equal(detectarSeparador('"a,b";c;d\n"1,2";3;4'), ';')
  assert.equal(decodificar(Buffer.from('Martillo ñandú', 'utf8')), 'Martillo ñandú')
  assert.equal(decodificar(Buffer.from('Martillo ñandú', 'latin1')), 'Martillo ñandú') // no es UTF-8 válido → Windows-1252
})

const perfil = { fila_inicial: 2, modo_codigo: 'columna', col_codigo: 0, col_nombre: 1, col_precio: 2, formato_numero: 'ar', margen_pct: 0, solo_codigo_numerico: false }

test('perfil: aplica margen, descarta títulos y explica los errores', () => {
  const filas = [['Código', 'Detalle', 'Precio'], ['', '', ''], ['A1', 'Martillo', '1.000,00'], ['A2', 'Pinza', 'consultar'], ['A3', 'Serrucho', '0'], ['A4', 'Corta', ''], ['LINEA', '', ''], ['A5', 'Sin precio col']]
  const r = aplicarPerfil(filas, { ...perfil, margen_pct: 50 }, 'BRE-')
  assert.deepEqual(r.items.map((i) => [i.codigo, i.precio]), [['BRE-A1', 1500]])
  assert.equal(r.errores.length, 4)
  assert.match(r.errores[0].motivo, /no es un número/)
  assert.match(r.errores[1].motivo, /cero/)
  assert.match(r.errores[3].motivo, /Faltan columnas/)
  assert.equal(r.errores[0].fila, 4) // número de fila tal como lo ve quien abre el Excel
  assert.equal(r.ignoradas, 2)
})

test('perfil: solo código numérico ignora subtotales y títulos', () => {
  const filas = [['h'], ['100', 'Clavo', '5'], ['TOTAL', 'Rubro clavos', '9'], ['101', 'Tuerca', '7']]
  const r = aplicarPerfil(filas, { ...perfil, solo_codigo_numerico: true }, 'X-')
  assert.deepEqual(r.items.map((i) => i.codigo), ['X-100', 'X-101'])
})

test('perfil: listas sin código usan un código estable sacado del nombre', () => {
  assert.equal(codigoDesdeNombre('Tornillo ñandú 3/4"'), 'TORNILLO-NANDU-3-4')
  const a = aplicarPerfil([['h'], ['', 'Pinza 8"', '10']], { ...perfil, modo_codigo: 'nombre', col_codigo: null }, 'P-')
  const b = aplicarPerfil([['h'], ['', 'Pinza 8"', '10']], { ...perfil, modo_codigo: 'nombre', col_codigo: null }, 'P-')
  assert.equal(a.items[0].codigo, b.items[0].codigo)
  assert.equal(a.items[0].codigo, 'P-PINZA-8')
})

test('perfil: códigos largos y nombres largos', () => {
  const r = aplicarPerfil([['h'], ['X'.repeat(60), 'a', '1'], ['1', 'N'.repeat(200), '1']], perfil, '')
  assert.equal(r.errores.length, 1)
  assert.equal(r.items[0].nombre.length, 150)
  assert.equal(r.items[0].nombreCortado, true)
})
