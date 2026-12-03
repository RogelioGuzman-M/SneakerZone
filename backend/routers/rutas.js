
const express = require('express');

const router = express.Router();

// Ruta para verificar que la API funciona
router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;
