import express from 'express';
import cors from 'cors';
import productosRouter from './routes/productos.routes.js';
import ventasRouter from './routes/ventas.routes.js';
import importacionesRouter from './routes/importaciones.routes.js';
import { registrarPedido } from './middlewares/registro.js';
import { rutaNoEncontrada } from './middlewares/noEncontrada.js';
import { manejarErrores } from './middlewares/errores.js';

// Arma la aplicación de Express sin ponerla a escuchar: index.js la inicia
// y las pruebas (test/) la levantan en un puerto libre.
export function crearApp({ registro = true } = {}) {
  const app = express();

  // ---- Middlewares de base ----
  app.use(cors());                          // permite que el frontend (otro puerto u otro dominio) use la API
  app.use(express.json({ limit: '1mb' }));  // lee el cuerpo JSON de los pedidos (1 MB alcanza para una foto reducida)
  if (registro) app.use(registrarPedido);   // middleware propio: muestra cada pedido en la consola

  // ---- Rutas ----
  app.get('/api/salud', (req, res) => {
    res.json({ estado: 'ok' });
  });
  app.use('/api/productos', productosRouter);
  app.use('/api/ventas', ventasRouter);
  app.use('/api/importaciones', importacionesRouter);

  // ---- Siempre al final: ruta inexistente y errores ----
  app.use(rutaNoEncontrada);
  app.use(manejarErrores);
  return app;
}
