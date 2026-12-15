import { Router } from 'express';
import { listarVentas, obtenerVenta, crearVenta, devolver, anular } from '../controllers/ventas.controller.js';

// Rutas de las ventas. En app.js se montan en /api/ventas.
const router = Router();

router.get('/', listarVentas);
router.post('/', crearVenta);                   // cobrar en el punto de venta
router.get('/:id', obtenerVenta);
router.post('/:id/devolucion', devolver);       // devolver algunos artículos
router.post('/:id/anular', anular);             // anular la venta completa

export default router;
