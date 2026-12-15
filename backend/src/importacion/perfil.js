import { aNumero } from './numero.js';
import { CATEGORIAS } from '../controllers/productos.validacion.js';

// El "perfil" de un proveedor dice cómo leer su lista de precios: cada proveedor manda un CSV distinto.
// Se arma una vez en pantalla y se guarda para las próximas listas de ese proveedor.
export const PERFIL_BASE = {
  codificacion: 'auto',          // 'auto' | 'utf-8' | 'iso-8859-1' (Excel de Windows)
  separador: 'auto',             // 'auto' | ';' | ',' | '\t'
  fila_inicial: 2,               // primera fila con artículos (1 = la lista no tiene títulos)
  modo_codigo: 'columna',        // 'nombre': la lista no trae código y se genera uno desde el nombre
  col_codigo: 0,
  col_nombre: 1,
  col_precio: 2,
  formato_numero: 'auto',        // 'auto' | 'ar' (1.234,56) | 'us' (1,234.56)
  margen_pct: 0,                 // 80 = la lista trae el costo y se vende al costo + 80 %
  solo_codigo_numerico: false,   // ignora filas cuyo código no sea solo números (títulos de rubro, subtotales)
  categoria: CATEGORIAS[0],      // categoría con la que entran los artículos nuevos
};

const OPCIONES = {
  codificacion: ['auto', 'utf-8', 'iso-8859-1'],
  separador: ['auto', ';', ',', '\t'],
  modo_codigo: ['columna', 'nombre'],
  formato_numero: ['auto', 'ar', 'us'],
};
const esColumna = (v) => Number.isInteger(v) && v >= 0 && v <= 80;

// Revisa el perfil que manda el formulario. Devuelve { errores, perfil } (perfil completo, con los valores por defecto).
export function validarPerfil(cuerpo) {
  const p = { ...PERFIL_BASE, ...(cuerpo ?? {}) };
  const errores = {};
  for (const [campo, valores] of Object.entries(OPCIONES)) {
    if (!valores.includes(p[campo])) errores[campo] = `Valor no válido para ${campo}.`;
  }
  if (!Number.isInteger(p.fila_inicial) || p.fila_inicial < 1 || p.fila_inicial > 500) errores.fila_inicial = 'La primera fila debe ser un número entre 1 y 500.';
  if (p.modo_codigo === 'columna' && !esColumna(p.col_codigo)) errores.col_codigo = 'Indicá la columna del código.';
  if (!esColumna(p.col_nombre)) errores.col_nombre = 'Indicá la columna del nombre.';
  if (!esColumna(p.col_precio)) errores.col_precio = 'Indicá la columna del precio.';
  if (typeof p.margen_pct !== 'number' || !(p.margen_pct >= 0 && p.margen_pct <= 1000)) errores.margen_pct = 'El margen debe estar entre 0 y 1000 %.';
  if (typeof p.solo_codigo_numerico !== 'boolean') errores.solo_codigo_numerico = 'Debe ser verdadero o falso.';
  if (!CATEGORIAS.includes(p.categoria)) errores.categoria = 'Elegí la categoría de los artículos nuevos.';
  if (p.modo_codigo === 'nombre') p.col_codigo = null;
  // solo los campos conocidos
  const perfil = Object.fromEntries(Object.keys(PERFIL_BASE).map((k) => [k, p[k]]));
  return { errores, perfil };
}

export const MAX_CODIGO = 50;
export const MAX_NOMBRE = 150;

const limpiar = (t) => String(t ?? '').replace(/^"+|"+$/g, '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

// Código estable generado desde el nombre: no depende del orden de la lista
export function codigoDesdeNombre(nombre) {
  return nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
}

// Aplica el perfil a las filas ya separadas. Devuelve los artículos válidos, los errores con su motivo y cuántas filas se ignoraron.
// "precioLista" es lo que dice la lista; "precio" es el de venta (precioLista + margen).
export function aplicarPerfil(filas, perfil, prefijo) {
  const items = [], errores = [];
  let ignoradas = 0;
  const necesarias = Math.max(perfil.col_nombre, perfil.col_precio, perfil.col_codigo ?? 0) + 1;

  for (let i = perfil.fila_inicial - 1; i < filas.length; i++) {
    const f = filas[i];
    const nroFila = i + 1;
    const vista = f.join(';').slice(0, 120);
    if (f.every((c) => !c.trim())) { ignoradas++; continue; }                    // fila vacía

    const nombre = limpiar(f[perfil.col_nombre]);
    const codigoCrudo = perfil.modo_codigo === 'columna' ? limpiar(f[perfil.col_codigo]) : codigoDesdeNombre(nombre);
    if (!codigoCrudo || !nombre) { ignoradas++; continue; }                      // títulos, separadores, subtotales
    if (perfil.solo_codigo_numerico && perfil.modo_codigo === 'columna' && !/^\d+$/.test(codigoCrudo)) { ignoradas++; continue; }

    if (f.length < necesarias) { errores.push({ fila: nroFila, motivo: 'Faltan columnas en esta fila', texto: vista }); continue; }
    const precioLista = aNumero(f[perfil.col_precio], perfil.formato_numero);
    if (precioLista === null) { errores.push({ fila: nroFila, motivo: `El precio "${limpiar(f[perfil.col_precio]).slice(0, 30)}" no es un número`, texto: vista }); continue; }
    if (precioLista <= 0) { errores.push({ fila: nroFila, motivo: 'Precio en cero o negativo', texto: vista }); continue; }
    const precio = Math.round(precioLista * (1 + perfil.margen_pct / 100) * 100) / 100;
    if (precio >= 1e10) { errores.push({ fila: nroFila, motivo: 'Precio demasiado grande', texto: vista }); continue; }
    if (nombre.length < 3) { errores.push({ fila: nroFila, motivo: 'El nombre es demasiado corto', texto: vista }); continue; }

    const codigo = prefijo + codigoCrudo;
    if (codigo.length > MAX_CODIGO) { errores.push({ fila: nroFila, motivo: `Código demasiado largo (máx. ${MAX_CODIGO})`, texto: vista }); continue; }
    items.push({ fila: nroFila, codigo, nombre: nombre.slice(0, MAX_NOMBRE), nombreCortado: nombre.length > MAX_NOMBRE, precioLista, precio });
  }
  return { items, errores, ignoradas };
}
