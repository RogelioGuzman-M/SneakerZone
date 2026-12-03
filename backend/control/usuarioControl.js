const bcrypt = require('bcrypt');
const Usuario = require('../modelo/usuario');
const { crearError } = require('../middleware/errores');

const registrarUsuario = async (req, res, next) => {
  try {
    const datos = req.body;
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      throw crearError(422, 'Envía nombre, correo y contraseña.', 'DATOS_INVALIDOS');
    }

    const { nombre, correo, password } = datos;
    const detalles = {};
    if (typeof nombre !== 'string' || !nombre.trim()) {
      detalles.nombre = 'El nombre es obligatorio.';
    }
    if (typeof correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      detalles.correo = 'Escribe un correo válido.';
    }
    // bcrypt solo distingue los primeros 72 bytes; no aceptar truncamientos.
    if (typeof password !== 'string' || password.trim().length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      detalles.password = 'La contraseña debe tener al menos 8 caracteres y como máximo 72 bytes UTF-8.';
    }
    if (Object.keys(detalles).length) {
      throw crearError(422, 'Revisa los datos del registro.', 'DATOS_INVALIDOS', detalles);
    }

    const correoNormalizado = correo.trim().toLowerCase();
    if (await Usuario.exists({ correo: correoNormalizado })) {
      throw crearError(409, 'El correo ya está registrado.', 'CORREO_DUPLICADO');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    // Lista explícita: rol, activo, _id y passwordHash del cliente se ignoran.
    const cuenta = await Usuario.create({
      nombre: nombre.trim(), correo: correoNormalizado, passwordHash, rol: 'cliente'
    });
    const usuario = {
      id: cuenta._id.toString(), nombre: cuenta.nombre,
      correo: cuenta.correo, rol: cuenta.rol, createdAt: cuenta.createdAt
    };
    res.status(201).json({ mensaje: 'Cuenta creada correctamente.', usuario });
  } catch (error) {
    // El índice único resuelve también dos registros simultáneos.
    if (error.code === 11000) {
      return next(crearError(409, 'El correo ya está registrado.', 'CORREO_DUPLICADO'));
    }
    next(error);
  }
};

module.exports = { registrarUsuario };
