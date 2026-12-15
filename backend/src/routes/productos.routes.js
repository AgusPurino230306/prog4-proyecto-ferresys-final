import { Router } from 'express';
import {
  listarProductos,
  obtenerProducto,
  crearProducto,
  modificarProducto,
  eliminarProducto,
  moverStock,
  actualizarPrecios,
} from '../controllers/productos.controller.js';

// Rutas del recurso "productos". En index.js se montan en /api/productos,
// así que '/' equivale a /api/productos y '/:codigo' a /api/productos/HEM-001.
const router = Router();

router.get('/', listarProductos);           // ?categoria=Pinturas  ?q=martillo  ?bajoStock=true
router.post('/', crearProducto);

// Operaciones sobre varios productos a la vez (punto de venta y aumento de precios)
router.patch('/stock', moverStock);
router.patch('/precios', actualizarPrecios);

router.get('/:codigo', obtenerProducto);
router.put('/:codigo', modificarProducto);
router.delete('/:codigo', eliminarProducto);

export default router;
