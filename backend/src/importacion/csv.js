// Lector de CSV propio: respeta comillas ("a;b" y "" dentro de un texto), saltos de línea \r\n y distintos separadores.
// Las listas de los proveedores vienen de planillas de Excel y no siguen un estándar.

const CANDIDATOS = [';', ',', '\t']

// Elige el separador que más se repite en las primeras líneas (fuera de comillas)
export function detectarSeparador(texto) {
  const lineas = texto.split(/\r?\n/).filter((l) => l.trim()).slice(0, 30)
  let mejor = ';', mejorPuntaje = -1
  for (const sep of CANDIDATOS) {
    const cuentas = lineas.map((l) => contarFuera(l, sep))
    const total = cuentas.reduce((a, b) => a + b, 0)
    const constantes = cuentas.filter((c) => c === cuentas[0]).length // un buen separador da columnas parejas
    const puntaje = total > 0 ? total + constantes : 0
    if (puntaje > mejorPuntaje) { mejor = sep; mejorPuntaje = puntaje }
  }
  return mejor
}

function contarFuera(linea, sep) {
  let dentro = false, n = 0
  for (const c of linea) { if (c === '"') dentro = !dentro; else if (c === sep && !dentro) n++ }
  return n
}

export function parsearCSV(texto, separador) {
  const filas = []
  let fila = [], campo = '', dentro = false
  const cerrarCampo = () => { fila.push(campo); campo = '' }
  const cerrarFila = () => { cerrarCampo(); filas.push(fila); fila = [] }
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i]
    if (dentro) {
      if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++ } else dentro = false } else campo += c
    } else if (c === '"' && campo === '') dentro = true
    else if (c === separador) cerrarCampo()
    else if (c === '\n') cerrarFila()
    else if (c === '\r') { /* se ignora: \r\n cuenta como un solo salto */ }
    else campo += c
  }
  if (campo !== '' || fila.length) cerrarFila()
  return filas
}

// Decodifica los bytes del archivo. "auto" prueba UTF-8 y, si no es válido, usa ISO-8859-1 (lo habitual en Excel de Windows)
export function decodificar(buffer, codificacion = 'auto') {
  if (codificacion === 'utf-8' || codificacion === 'auto') {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buffer).replace(/^﻿/, '') } catch { if (codificacion === 'utf-8') return new TextDecoder('utf-8').decode(buffer) }
  }
  return new TextDecoder('windows-1252').decode(buffer)
}
