import { archivo, enFila } from './archivoJson.js';

// Único lugar que lee y escribe productos.json. Los controladores usan estas dos funciones.
export const productosJson = archivo('productos.json');

export const leerProductos = () => productosJson.leer();

// Lee la lista, le aplica "cambio" y guarda el resultado. Devuelve lo que devuelva "cambio".
// Si "cambio" lanza un error (por ejemplo, 404), no se guarda nada.
export function modificarProductos(cambio) {
  return enFila(async () => {
    const productos = await productosJson.leer();
    const resultado = await cambio(productos);
    await productosJson.guardar(productos);
    return resultado;
  });
}
