const bcrypt = require('bcryptjs');
const jwt = require('jwt-simple');
const Usuario = require('../modelo/usuario');
const { crearError } = require('../middleware/errores');
const { encodeToken } = require('../middleware/encodeToken');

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
    // Lista explícita: rol, activo, _id y passwordHash del cliente se ignoran;
    // el registro público nunca permite elegir rol ni crear administradores.
    const cuenta = new Usuario({
      nombre: nombre.trim(), correo: correoNormalizado, passwordHash, rol: 'cliente'
    });
    await cuenta.save();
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

// POST /login: consulta interna del usuario, sin exponer un CRUD de cuentas.
const iniciarSesion = async (req, res, next) => {
  try {
    const { correo, password } = req.body || {};
    const credencialesIncorrectas = () => crearError(
      401, 'Credenciales incorrectas.', 'CREDENCIALES_INVALIDAS'
    );

    if (typeof correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()) ||
        typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf8') > 72) {
      throw credencialesIncorrectas();
    }

    const cuenta = await Usuario.findOne({ correo: correo.trim().toLowerCase() })
      .select('+passwordHash');

    let coincide = false;
    if (cuenta) {
      try {
        coincide = await bcrypt.compare(password, cuenta.passwordHash);
      } catch (error) {
        coincide = false;
      }
    }
    if (!coincide || cuenta.activo === false) {
      throw credencialesIncorrectas();
    }

    const token = encodeToken(cuenta);
    // Lee la expiración exacta del token firmado, igual que el ejercicio de clase.
    const payload = jwt.decode(token, process.env.JWT_SECRET, false, 'HS256');
    res.status(200).json({
      mensaje: 'Inicio de sesión exitoso.',
      usuario: { id: cuenta._id.toString(), nombre: cuenta.nombre, correo: cuenta.correo, rol: cuenta.rol },
      tipo: 'Bearer',
      token,
      expira_en_segundos: payload.exp - payload.iat,
      fecha_expiracion: new Date(payload.exp * 1000).toISOString()
    });
  } catch (error) {
    next(error);
  }
};

HEAD
// T7: alta inicial del administrador.
// Solo la usa el script crearAdmin.js con los datos del .env.
// No tiene ruta en rutas.js, por eso no es un endpoint público.
const crearAdministradorInicial = async ({ nombre, correo, password }) => {
  const detalles = {};
  if (typeof nombre !== 'string' || !nombre.trim()) {
    detalles.ADMIN_NOMBRE = 'El nombre es obligatorio.';
  }
  if (typeof correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
    detalles.ADMIN_CORREO = 'Escribe un correo válido.';
  }
  if (typeof password !== 'string' || password.trim().length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    detalles.ADMIN_PASSWORD = 'La contraseña debe tener al menos 8 caracteres y como máximo 72 bytes UTF-8.';
  }
  if (Object.keys(detalles).length) {
    throw crearError(422, 'Revisa los datos del administrador en el archivo .env.', 'DATOS_INVALIDOS', detalles);
  }

  const correoNormalizado = correo.trim().toLowerCase();

  // Si el correo ya existe no se cambia nada: no se duplica ni se asciende a un cliente.
  const existente = await Usuario.findOne({ correo: correoNormalizado });
  if (existente) {
    if (existente.rol === 'administrador') {
      return { creado: false, mensaje: 'Ya existe un administrador con ese correo. No se hizo ningún cambio.' };
    }
    return { creado: false, mensaje: 'Ese correo pertenece a una cuenta de cliente. No se convierte en administrador.' };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = new Usuario({
    nombre: nombre.trim(), correo: correoNormalizado, passwordHash, rol: 'administrador'
  });
  await admin.save();

  return {
    creado: true,
    mensaje: 'Administrador creado correctamente.',
    usuario: { id: admin._id.toString(), nombre: admin.nombre, correo: admin.correo, rol: admin.rol }
  };
};

module.exports = { registrarUsuario, iniciarSesion, crearAdministradorInicial };

module.exports = { registrarUsuario, iniciarSesion };
3aa2f01 (SNK-22 T7: alta inicial segura de administrador y documentacion)
