import { readFile, writeFile, rename, copyFile, access, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

// Lectura y escritura de los archivos de datos (productos, proveedores, importaciones, ventas).
//
// - Los datos de ejemplo están en src/data/*.inicial.json y se suben a GitHub.
// - Los datos "vivos" (los que cambia la aplicación) son copias de esos archivos que se crean
//   solas al iniciar el servidor. Git las ignora: así nunca se sube por error una lista real.
// - DATOS_DIR permite guardarlos en otra carpeta (lo usan las pruebas, para no tocar los datos reales).

export const NOMBRES = ['productos', 'proveedores', 'importaciones', 'ventas'];
const EJEMPLOS = new URL('./', import.meta.url);
export const CARPETA = process.env.DATOS_DIR ? pathToFileURL(path.resolve(process.env.DATOS_DIR) + path.sep) : EJEMPLOS;

const existe = (url) => access(url).then(() => true, () => false);

// Crea los archivos de datos que falten copiando los de ejemplo. "reiniciar" los pisa a todos.
export async function prepararDatos({ reiniciar = false } = {}) {
  await mkdir(CARPETA, { recursive: true });
  for (const nombre of NOMBRES) {
    const destino = new URL(nombre + '.json', CARPETA);
    if (reiniciar || !(await existe(destino))) await copyFile(new URL(nombre + '.inicial.json', EJEMPLOS), destino);
  }
}

export function archivo(nombre) {
  const ruta = new URL(nombre, CARPETA);
  const temporal = new URL(nombre + '.tmp', CARPETA);
  return {
    async leer() {
      return JSON.parse(await readFile(ruta, 'utf8'));
    },
    // Primero se escribe un archivo temporal y después se renombra: si el servidor se corta
    // a mitad de la escritura, el archivo nunca queda escrito por la mitad.
    async guardar(datos) {
      await writeFile(temporal, JSON.stringify(datos, null, 2) + '\n', 'utf8');
      await rename(temporal, ruta);
    },
  };
}

// Ejecuta "tarea" cuando terminan las anteriores. Así dos pedidos que llegan juntos
// (dos ventas, o una venta mientras se carga una lista de precios) no se pisan al escribir.
// Si una tarea falla, la fila sigue funcionando para las siguientes.
let fila = Promise.resolve();
export function enFila(tarea) {
  const resultado = fila.then(tarea);
  fila = resultado.catch(() => {});
  return resultado;
}
