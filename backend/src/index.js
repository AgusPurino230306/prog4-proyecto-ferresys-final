import express from 'express';
import cors from 'cors';
import productosRouter from './routes/productos.routes.js';
import importacionesRouter from './routes/importaciones.routes.js';
import { registrarPedido } from './middlewares/registro.js';
import { rutaNoEncontrada } from './middlewares/noEncontrada.js';
import { manejarErrores } from './middlewares/errores.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

// ---- Middlewares de base ----
app.use(cors());                          // permite que el frontend (otro puerto u otro dominio) use la API
app.use(express.json({ limit: '1mb' }));  // lee el cuerpo JSON de los pedidos (1 MB alcanza para una foto reducida)
app.use(registrarPedido);                 // middleware propio: muestra cada pedido en la consola

// ---- Rutas ----
app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok' });
});
app.use('/api/productos', productosRouter);
app.use('/api/importaciones', importacionesRouter);

// ---- Siempre al final: ruta inexistente y errores ----
app.use(rutaNoEncontrada);
app.use(manejarErrores);

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
