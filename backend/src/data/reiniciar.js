import { copyFile } from 'node:fs/promises';

// Vuelve los datos a los de ejemplo (útil antes de una demostración).
// Uso:  npm run reiniciar-datos
for (const nombre of ['productos', 'proveedores', 'importaciones']) {
  await copyFile(new URL(`./${nombre}.inicial.json`, import.meta.url), new URL(`./${nombre}.json`, import.meta.url));
}
console.log('Listo: productos, proveedores e importaciones volvieron a los datos iniciales.');
