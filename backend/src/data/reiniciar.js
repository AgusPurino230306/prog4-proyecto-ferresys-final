import { prepararDatos, NOMBRES } from './archivoJson.js';

// Vuelve los datos a los de ejemplo (útil antes de una demostración o antes de hacer un commit).
// Uso:  npm run reiniciar-datos
await prepararDatos({ reiniciar: true });
console.log(`Listo: ${NOMBRES.join(', ')} volvieron a los datos de ejemplo.`);
