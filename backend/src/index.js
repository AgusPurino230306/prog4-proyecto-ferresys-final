import { crearApp } from './app.js';
import { prepararDatos } from './data/archivoJson.js';

const PORT = process.env.PORT ?? 3000;

// La primera vez crea los archivos de datos a partir de los de ejemplo (src/data/*.inicial.json)
await prepararDatos();

crearApp().listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
