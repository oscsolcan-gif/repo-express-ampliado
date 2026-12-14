// RUTAS DE PRODUCTOS: solo traer todos. Hoy están desactivadas en app.js (línea comentada);
// al activarlas, se montan bajo /api/v1.

import express from 'express';
import { getAllProducts } from '../controllers/productosController.js';

const router = express.Router();

// GET ALL PRODUCTS
router.get('/productos', getAllProducts);

export default router;
