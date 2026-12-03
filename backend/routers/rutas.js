
const express = require('express');
const { registrarUsuario, iniciarSesion } = require('../control/usuarioControl');

const router = express.Router();

// ---------------------------------------------------------------------------
// Rutas publicas de autenticacion (unicas sin decodeToken)
// ---------------------------------------------------------------------------
router.post('/usuarios/registro', registrarUsuario);
router.post('/login', iniciarSesion);



module.exports = router;
