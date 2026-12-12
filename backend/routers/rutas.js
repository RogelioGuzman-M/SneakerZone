const express = require('express');
const { registrarUsuario, iniciarSesion } = require('../control/usuarioControl');
const { decodeToken, verificarAdministrador } = require('../middleware/auth');

const productoControl = require('../control/productoControl');
const proveedorControl = require('../control/proveedorControl');

const router = express.Router();
const multiparty = require('connect-multiparty');
const multipartyMiddleware = multiparty();
// ---------------------------------------------------------------------------
// Rutas publicas de autenticacion (unicas sin decodeToken)
// ---------------------------------------------------------------------------
// router.post('/usuarios/registro', registrarUsuario);
router.post(
  '/usuarios/registro',
  decodeToken,
  verificarAdministrador,
  registrarUsuario
);
router.post('/login', iniciarSesion);

// ---------------------------------------------------------------------------
// Rutas de productos (lectura: cualquier JWT válido; escritura: administrador)
// ---------------------------------------------------------------------------
router.get('/productos/obtenerVarios', decodeToken, productoControl.obtenerVarios);
router.get('/productos/obtenerUno/:id', decodeToken, productoControl.obtenerUno);
router.post('/productos/alta', decodeToken, verificarAdministrador, productoControl.crear);
router.put('/productos/actualizar/:id', decodeToken, verificarAdministrador, productoControl.actualizar);
router.delete('/productos/baja/:id', decodeToken, verificarAdministrador, productoControl.eliminar);
// ---------------------------------------------------------------------------
// Rutas de imágenes de productos
// ---------------------------------------------------------------------------

// Subir imagen: solamente administrador
router.post(
  '/productos/subirImagen/:id',
  decodeToken,
  verificarAdministrador,
  multipartyMiddleware,
  productoControl.subirImagen
);

// Consultar imagen: cualquier usuario autenticado
router.get(
  '/productos/obtenerImagen/:id',
  decodeToken,
  productoControl.obtenerImagen
);

// ---------------------------------------------------------------------------
// Rutas de proveedores (todo el CRUD requiere JWT + administrador)
// ---------------------------------------------------------------------------
router.post('/proveedores/alta', decodeToken, verificarAdministrador, proveedorControl.crear);
router.get('/proveedores/obtenerVarios', decodeToken, verificarAdministrador, proveedorControl.obtenerVarios);
router.get('/proveedores/obtenerUno/:id', decodeToken, verificarAdministrador, proveedorControl.obtenerUno);
router.put('/proveedores/actualizar/:id', decodeToken, verificarAdministrador, proveedorControl.actualizar);
router.delete('/proveedores/baja/:id', decodeToken, verificarAdministrador, proveedorControl.eliminar);

module.exports = router;
