
const mongoose = require('mongoose');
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

// Campos públicos del proveedor (no se exponen campos internos como __v).
const CAMPOS_PROVEEDOR = '_id nombreComercial correoContacto telefono direccion activo createdAt updatedAt';

const formatearProveedor = (p) => ({
  id: p._id,
  nombreComercial: p.nombreComercial,
  correoContacto: p.correoContacto,
  telefono: p.telefono,
  direccion: p.direccion,
  activo: p.activo,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt
});

// GET /api/proveedores/obtenerVarios (T9 · H6 · RF-16, RF-30)
const obtenerVarios = async (req, res, next) => {
  try {
    const proveedores = await Proveedor.find({})
      .select(CAMPOS_PROVEEDOR)
      .sort({ nombreComercial: 1 })
      .lean();

    return res.status(200).json({
      total: proveedores.length,
      proveedores: proveedores.map(formatearProveedor)
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/proveedores/obtenerUno/:id (T9 · H6 · RF-16, RF-29, RF-30)
const obtenerUno = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Id con formato inválido: 400 sin consultar MongoDB.
    if (!mongoose.Types.ObjectId.isValid(id) || String(new mongoose.Types.ObjectId(id)) !== id) {
      throw crearError(400, 'El identificador enviado no tiene un formato válido.', 'ID_INVALIDO');
    }

    const proveedor = await Proveedor.findById(id).select(CAMPOS_PROVEEDOR).lean();

    // RF-29: proveedor inexistente → 404
    if (!proveedor) {
      throw crearError(404, 'Proveedor no encontrado.', 'PROVEEDOR_NO_ENCONTRADO');
    }

    return res.status(200).json({ proveedor: formatearProveedor(proveedor) });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  crear,
  obtenerVarios,
  obtenerUno
};
