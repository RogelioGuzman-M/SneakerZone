const jwt = require('jwt-simple');

// El ejercicio de clase utiliza cinco días, expresados en segundos Unix.
const DURACION_SEGUNDOS = 5 * 24 * 60 * 60;

const encodeToken = (usuario) => {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || !secreto.trim()) {
    throw new Error('JWT_SECRET no está configurado.');
  }
  if (!usuario || !usuario._id || !['cliente', 'administrador'].includes(usuario.rol)) {
    throw new Error('encodeToken requiere un usuario autenticado con identificador y rol válidos.');
  }

  // JWT_EXPIRES_IN se expresa en segundos; por defecto conserva los cinco días de clase.
  const duracion = process.env.JWT_EXPIRES_IN === undefined
    ? DURACION_SEGUNDOS : Number(process.env.JWT_EXPIRES_IN);
  if (!Number.isSafeInteger(duracion) || duracion <= 0) {
    throw new Error('JWT_EXPIRES_IN debe ser un entero positivo en segundos.');
  }

  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + duracion;
  if (!Number.isSafeInteger(exp) || exp > 8640000000000) {
    throw new Error('JWT_EXPIRES_IN supera el rango de fechas permitido.');
  }
  const payload = { sub: String(usuario._id), rol: usuario.rol, iat, exp };
  return jwt.encode(payload, secreto, 'HS256');
};

module.exports = encodeToken;
module.exports.encodeToken = encodeToken;
module.exports.DURACION_SEGUNDOS = DURACION_SEGUNDOS;
