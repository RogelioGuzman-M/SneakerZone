// T7: crea la primera cuenta de administrador desde la terminal.
// Uso: configurar ADMIN_NOMBRE, ADMIN_CORREO y ADMIN_PASSWORD en .env
// y ejecutar "npm run crear-admin" dentro de la carpeta backend.
require('dotenv').config();

const mongoose = require('mongoose');
const conectarDB = require('./config/db');
const { crearAdministradorInicial } = require('./control/usuarioControl');

const ejecutar = async () => {
  try {
    await conectarDB();

    const resultado = await crearAdministradorInicial({
      nombre: process.env.ADMIN_NOMBRE,
      correo: process.env.ADMIN_CORREO,
      password: process.env.ADMIN_PASSWORD
    });

    console.log(resultado.mensaje);
    if (resultado.usuario) {
      console.log(resultado.usuario);
    }
  } catch (error) {
    console.error('No se pudo crear el administrador:', error.message);
    if (error.detalles) {
      console.error(error.detalles);
    }
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

ejecutar();
