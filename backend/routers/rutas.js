
const express = require('express');
const { registrarUsuario } = require('../control/usuarioControl');

const router = express.Router();

// ---------------------------------------------------------------------------
// Rutas publicas de autenticacion (unicas sin decodeToken)
// ---------------------------------------------------------------------------
router.post('/usuarios/registro', registrarUsuario);



module.exports = router;
