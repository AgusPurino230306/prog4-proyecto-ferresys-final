import { Router } from 'express';
import express from 'express';
import {
  listarProveedores, crearProveedor, modificarProveedor, eliminarProveedor,
  leerLista, vistaPrevia, aplicarLista, listarImportaciones, deshacerImportacion,
} from '../controllers/importaciones.controller.js';

// Rutas de la carga de listas de proveedores. En index.js se montan en /api/importaciones.
const router = Router();

// El archivo CSV llega tal cual (bytes) en el cuerpo: no es JSON, por eso se lee con express.raw
const archivoCsv = express.raw({ type: () => true, limit: '10mb' });

router.get('/proveedores', listarProveedores);
router.post('/proveedores', crearProveedor);
router.put('/proveedores/:id', modificarProveedor);
router.delete('/proveedores/:id', eliminarProveedor);

router.post('/leer', archivoCsv, leerLista);               // 1. ver las primeras filas
router.post('/vista-previa', archivoCsv, vistaPrevia);     // 2. qué cambiaría (no guarda nada)
router.post('/', archivoCsv, aplicarLista);                // 3. cargar la lista
router.get('/', listarImportaciones);                      // historial
router.post('/:id/deshacer', deshacerImportacion);         // 4. deshacer una carga

export default router;
