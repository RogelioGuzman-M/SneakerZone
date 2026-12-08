
const Proveedor = require('../modelo/proveedor');
const { crearError } = require('../middleware/errores');

// POST /api/proveedores/alta
const crear = async (req, res, next) => {
  try {
    const datos = req.body;

    // Verificar que se envíe un objeto
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      throw crearError(
        422,
        'Envía los datos del proveedor.',
        'DATOS_INVALIDOS'
      );
    }

    const {
      nombreComercial,
      correoContacto,
      telefono,
      direccion
    } = datos;

    const detalles = {};

    // Validar nombre comercial
    if (
      typeof nombreComercial !== 'string' ||
      !nombreComercial.trim()
    ) {
      detalles.nombreComercial =
        'El nombre comercial es obligatorio.';
    }

    // Validar correo
    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      typeof correoContacto !== 'string' ||
      !formatoCorreo.test(correoContacto.trim())
    ) {
      detalles.correoContacto =
        'Ingresa un correo electrónico válido.';
    }

    // Validar teléfono
    if (
      typeof telefono !== 'string' ||
      !telefono.trim()
    ) {
      detalles.telefono =
        'El teléfono es obligatorio.';
    }

    // Validar dirección si fue proporcionada
    if (
      direccion !== undefined &&
      typeof direccion !== 'string'
    ) {
      detalles.direccion =
        'La dirección debe ser un texto válido.';
    }

    // Rechazar datos inválidos
    if (Object.keys(detalles).length > 0) {
      throw crearError(
        422,
        'Revisa los datos del proveedor.',
        'DATOS_INVALIDOS',
        detalles
      );
    }

    // Crear proveedor con campos permitidos
    const nuevoProveedor = new Proveedor({
      nombreComercial: nombreComercial.trim(),
      correoContacto: correoContacto.trim().toLowerCase(),
      telefono: telefono.trim(),
      direccion: direccion ? direccion.trim() : ''
    });

    // Guardar en MongoDB
    await nuevoProveedor.save();

    // Respuesta exitosa
    return res.status(201).json({
      mensaje: 'Proveedor registrado correctamente.',
      proveedor: {
        id: nuevoProveedor._id,
        nombreComercial: nuevoProveedor.nombreComercial,
        correoContacto: nuevoProveedor.correoContacto,
        telefono: nuevoProveedor.telefono,
        direccion: nuevoProveedor.direccion,
        createdAt: nuevoProveedor.createdAt
      }
    });

  } catch (error) {
    return next(error);
  }
};

module.exports = {
  crear
};
