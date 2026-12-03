
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const conectarDB = require('./config/db');


const rutas = require('./routers/rutas');
const { manejadorErrores } = require('./middleware/errores');

const app = express();

const PORT = process.env.PORT || 3000;

// Middlewares generales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta de prueba
app.get('/', (req, res) => {
  res.status(200).json({
    mensaje: 'API SneakerZone funcionando correctamente'
  });
});

// Rutas principales
app.use('/api', rutas);

// Middleware para rutas no encontradas
app.use((req, res, next) => {
  res.status(404).json({
    mensaje: 'Ruta no encontrada'
  });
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

iniciarServidor();

module.exports = app;
