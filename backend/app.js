
require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');

const conectarDB = require('./config/db');


const rutas = require('./routers/rutas');
const { crearError, manejadorErrores } = require('./middleware/errores');

const app = express();

const PORT = process.env.PORT || 3000;

// Middlewares generales
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Publicar imágenes de productos
app.use('/imagenes', express.static(path.join(__dirname, 'imagenes')));

// Rutas principales
app.use('/api', rutas);

// Middleware para rutas no encontradas
app.use((req, res, next) => {
  next(crearError(404, 'Ruta no encontrada', 'RUTA_NO_ENCONTRADA'));
});

// Middleware de errores de la T3
app.use(manejadorErrores);

// Conectar MongoDB antes de iniciar Express
const iniciarServidor = async () => {
  try {
    await conectarDB();

    app.listen(PORT, () => {
      console.log(`Servidor SneakerZone en puerto ${PORT}`);
    });

  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  iniciarServidor();
}

module.exports = app;
