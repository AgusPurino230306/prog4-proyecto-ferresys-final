import { copyFile } from 'node:fs/promises';

// Vuelve productos.json a los datos de ejemplo (útil antes de una demostración).
// Uso:  npm run reiniciar-datos
await copyFile(new URL('./productos.inicial.json', import.meta.url), new URL('./productos.json', import.meta.url));
console.log('Listo: productos.json volvió a los datos iniciales.');
