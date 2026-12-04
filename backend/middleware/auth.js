const jwt = require('jwt-simple');
const Usuario = require('../modelo/usuario');
const { crearError } = require('./errores');

const extraerToken = (req) => {
  const cabecera = req.headers.authorization || req.headers.Authorization;
  if (!cabecera || typeof cabecera !== 'string') {
    return null;
  }

  const partes = cabecera.trim().split(/\s+/);
  if (partes.length === 2 && partes[0].toLowerCase() === 'bearer') {
    return partes[1];
  }

  return cabecera.trim();
};

const decodeToken = async (req, _res, next) => {
  try {
    const secreto = process.env.JWT_SECRET;
    if (!secreto || !secreto.trim()) {
      return next(crearError(500, 'JWT_SECRET no está configurado.', 'CONFIGURACION_FALTANTE'));
    }

    const token = extraerToken(req);
    if (!token) {
      return next(crearError(401, 'Token de autenticación requerido.', 'NO_AUTORIZADO'));
    }

    const payload = jwt.decode(token, secreto, false, 'HS256');
    const usuarioId = payload && payload.sub;

    if (!usuarioId) {
      return next(crearError(401, 'Token inválido.', 'TOKEN_INVALIDO'));
    }

    const cuenta = await Usuario.findById(usuarioId).select('_id nombre correo rol activo');
    if (!cuenta || cuenta.activo === false) {
      return next(
        crearError(401, 'La cuenta asociada al token no existe o no está activa.', 'CUENTA_NO_EXISTE')
      );
    }

    req.usuario = {
      id: cuenta._id.toString(),
      nombre: cuenta.nombre,
      correo: cuenta.correo,
      rol: cuenta.rol,
    };

    return next();
  } catch (error) {
    const mensaje = (error && error.message ? error.message : '').toLowerCase();
    if (mensaje.includes('expired')) {
      return next(crearError(401, 'El token ha expirado.', 'TOKEN_EXPIRADO'));
    }
    return next(crearError(401, 'Token inválido o manipulado.', 'TOKEN_INVALIDO'));
  }
};

const verificarAdministrador = (req, _res, next) => {
  if (!req.usuario) {
    return next(crearError(401, 'Token de autenticación requerido.', 'NO_AUTORIZADO'));
  }

  if (req.usuario.rol !== 'administrador') {
    return next(
      crearError(
        403,
        'Acceso denegado: se requieren permisos de administrador.',
        'PROHIBIDO'
      )
    );
  }

  return next();
};

module.exports = {
  decodeToken,
  verificarAdministrador,
};