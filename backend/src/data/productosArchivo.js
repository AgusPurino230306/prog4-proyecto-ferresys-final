import { readFile, writeFile, rename } from 'node:fs/promises';

// Único lugar que lee y escribe el archivo de datos (productos.json).
// Los controladores no tocan el archivo: usan estas dos funciones.
const ARCHIVO = new URL('./productos.json', import.meta.url);
const TEMPORAL = new URL('./productos.json.tmp', import.meta.url);

export async function leerProductos() {
  const texto = await readFile(ARCHIVO, 'utf8');
  return JSON.parse(texto);
}

async function guardarProductos(productos) {
  // Primero se escribe un archivo temporal y después se renombra: si el servidor se corta
  // a mitad de la escritura, productos.json nunca queda escrito por la mitad.
  await writeFile(TEMPORAL, JSON.stringify(productos, null, 2) + '\n', 'utf8');
  await rename(TEMPORAL, ARCHIVO);
}

// Lee la lista, le aplica "cambio" y guarda el resultado. Devuelve lo que devuelva "cambio".
// Si "cambio" lanza un error (por ejemplo, 404), no se guarda nada.
// Los cambios se ejecutan de a uno, en fila: así dos pedidos que llegan juntos
// (dos ventas al mismo tiempo) no se pisan al escribir el archivo.
let fila = Promise.resolve();
export function modificarProductos(cambio) {
  const tarea = fila.then(async () => {
    const productos = await leerProductos();
    const resultado = await cambio(productos);
    await guardarProductos(productos);
    return resultado;
  });
  fila = tarea.catch(() => {}); // si una tarea falla, la fila sigue funcionando para las siguientes
  return tarea;
}
