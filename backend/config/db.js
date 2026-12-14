const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
const mongoose = require('mongoose');
require('dotenv').config();
const Usuario = require('../modelo/usuario');
const Proveedor = require('../modelo/proveedor');
const Producto = require('../modelo/producto');

const conectarDB = async () => {
  const uriAtlas = (process.env.MONGODB_ATLAS_URI || '').trim();
  const uriAlternativa = (process.env.MONGODB_URI || '').trim();

  if (!uriAtlas && !uriAlternativa) {
    throw new Error(
      'No hay ninguna URI de MongoDB configurada en .env'
    );
  }

  // Intentar primero MongoDB Atlas
  if (uriAtlas) {
    try {
      console.log('Conectando SneakerZone con MongoDB Atlas...');

      await mongoose.connect(uriAtlas, {
        serverSelectionTimeoutMS: 10000
      });

      await Promise.all([Usuario.init(), Proveedor.init(), Producto.init()]);

      console.log('MongoDB Atlas conectado correctamente');
      console.log(`Base de datos: ${mongoose.connection.name}`);

      return;
    } catch (errorAtlas) {
      console.error(
        `Error al conectar con Atlas: ${errorAtlas.message}`
      );

      if (!uriAlternativa) {
        throw errorAtlas;
      }

      console.log('Intentando conexión alternativa...');
    }
  }

  // Conexión alternativa únicamente si está configurada
  try {
    await mongoose.connect(uriAlternativa, {
      serverSelectionTimeoutMS: 10000
    });

    await Promise.all([Usuario.init(), Proveedor.init(), Producto.init()]);

    console.log('MongoDB conectado correctamente');
    console.log(`Base de datos: ${mongoose.connection.name}`);

  } catch (error) {
    console.error(
      `Error al conectar con MongoDB: ${error.message}`
    );

    throw error;
  }
};

module.exports = conectarDB;
