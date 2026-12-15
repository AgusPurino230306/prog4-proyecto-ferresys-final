import { decodificar, detectarSeparador, parsearCSV } from './csv.js';
import { aplicarPerfil } from './perfil.js';
import { ErrorApi } from '../middlewares/errores.js';

export const UMBRAL_SOSPECHOSO = 40; // % de cambio a partir del cual se avisa antes de confirmar
export const MAX_FILAS = 20000;

// Convierte los bytes del archivo en filas y columnas
export function leerArchivo(bytes, perfil) {
  const texto = perfil.codificacion === 'iso-8859-1' ? new TextDecoder('windows-1252').decode(bytes) : decodificar(bytes, perfil.codificacion);
  const separador = perfil.separador === 'auto' ? detectarSeparador(texto) : perfil.separador;
  return { separador, filas: parsearCSV(texto, separador) };
}

// Compara lo que trae la lista con los productos actuales. No escribe nada.
// Devuelve: nuevos (no existen), cambios (cambia el precio), iguales, errores e ignoradas.
export function analizar(bytes, perfil, prefijo, productos) {
  const { filas } = leerArchivo(bytes, perfil);
  if (filas.length > MAX_FILAS) throw new ErrorApi(400, `La lista tiene demasiadas filas (máx. ${MAX_FILAS}).`);
  const { items: crudos, errores, ignoradas } = aplicarPerfil(filas, perfil, prefijo);

  // un mismo código dos veces en la lista: se toma el primero y se avisa
  const vistos = new Map(), items = [];
  for (const it of crudos) {
    const clave = it.codigo.toLowerCase();
    if (vistos.has(clave)) { errores.push({ fila: it.fila, motivo: `Código repetido en la lista (ya estaba en la fila ${vistos.get(clave)})`, texto: `${it.codigo};${it.nombre}` }); continue; }
    vistos.set(clave, it.fila); items.push(it);
  }

  const existentes = new Map(productos.map((p) => [p.codigo.toLowerCase(), p]));
  const nuevos = [], cambios = [], iguales = [];
  for (const it of items) {
    const ex = existentes.get(it.codigo.toLowerCase());
    if (!ex) { nuevos.push(it); continue; }
    if (ex.precio === it.precio) { iguales.push(it); continue; }
    const pct = ex.precio > 0 ? Math.round(((it.precio - ex.precio) / ex.precio) * 1000) / 10 : null;
    cambios.push({ ...it, codigo: ex.codigo, anterior: ex.precio, pct, sospechoso: pct === null || Math.abs(pct) >= UMBRAL_SOSPECHOSO });
  }
  return { nuevos, cambios, iguales, errores, ignoradas, totalFilas: filas.length };
}
