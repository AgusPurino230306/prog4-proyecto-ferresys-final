import { readFile, writeFile, rename } from 'node:fs/promises';

// Lectura y escritura de los archivos de datos (productos.json, proveedores.json, importaciones.json).
// Todas las escrituras pasan por una sola fila: así dos pedidos que llegan juntos
// (dos ventas, o una venta mientras se carga una lista de precios) no se pisan.

export function archivo(nombre) {
  const ruta = new URL('./' + nombre, import.meta.url);
  const temporal = new URL('./' + nombre + '.tmp', import.meta.url);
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

// Ejecuta "tarea" cuando terminan las anteriores. Si falla, la fila sigue funcionando para las siguientes.
let fila = Promise.resolve();
export function enFila(tarea) {
  const resultado = fila.then(tarea);
  fila = resultado.catch(() => {});
  return resultado;
}
