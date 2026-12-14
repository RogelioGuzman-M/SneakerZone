
const mongoose = require('mongoose');
const Proveedor = require('../modelo/proveedor');
const Producto = require('../modelo/producto');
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

// ---------------------------------------------------------------------------
// PUT /api/proveedores/actualizar/:id (T10 · H7 · RF-17, RF-20, RF-29, RF-30)
// ---------------------------------------------------------------------------
// Solo se pueden modificar estos campos. El _id nunca cambia, así que los
// productos que apuntan al proveedor (producto.proveedorId) siguen ligados.
const CAMPOS_ACTUALIZABLES = ['nombreComercial', 'correoContacto', 'telefono', 'direccion'];
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const esIdValido = (id) =>
  mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;

const actualizar = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Id con formato inválido: 400 sin consultar MongoDB.
    if (!esIdValido(id)) {
      throw crearError(400, 'El identificador enviado no tiene un formato válido.', 'ID_INVALIDO');
    }

    const datos = req.body;
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      throw crearError(422, 'Envía los datos del proveedor.', 'DATOS_INVALIDOS');
    }

    const detalles = {};
    const cambios = {};

    // Rechazar campos que no se pueden modificar (_id, id, activo, fechas, etc.).
    for (const campo of Object.keys(datos)) {
      if (!CAMPOS_ACTUALIZABLES.includes(campo)) {
        detalles[campo] = 'Este campo no se puede modificar.';
      }
    }

    // PUT exige los tres campos obligatorios, aunque solo cambie uno.
    {
      const { nombreComercial } = datos;
      if (typeof nombreComercial !== 'string' || !nombreComercial.trim()) {
        detalles.nombreComercial = 'El nombre comercial es obligatorio.';
      } else {
        cambios.nombreComercial = nombreComercial.trim();
      }
    }

    {
      const { correoContacto } = datos;
      if (typeof correoContacto !== 'string' || !FORMATO_CORREO.test(correoContacto.trim())) {
        detalles.correoContacto = 'Ingresa un correo electrónico válido.';
      } else {
        cambios.correoContacto = correoContacto.trim().toLowerCase();
      }
    }

    {
      const { telefono } = datos;
      if (typeof telefono !== 'string' || !telefono.trim()) {
        detalles.telefono = 'El teléfono es obligatorio.';
      } else {
        cambios.telefono = telefono.trim();
      }
    }

    if (Object.hasOwn(datos, 'direccion')) {
      const { direccion } = datos;
      if (typeof direccion !== 'string') {
        detalles.direccion = 'La dirección debe ser un texto válido.';
      } else {
        cambios.direccion = direccion.trim();
      }
    }

    // RF-20: si algo es inválido no se guarda nada (sin cambios parciales).
    if (Object.keys(detalles).length > 0) {
      throw crearError(422, 'Revisa los datos del proveedor.', 'DATOS_INVALIDOS', detalles);
    }

    if (Object.keys(cambios).length === 0) {
      throw crearError(422, 'Envía al menos un campo para actualizar.', 'DATOS_INVALIDOS');
    }

    // Una sola operación atómica: se aplican todos los cambios o ninguno.
    const proveedor = await Proveedor.findOneAndUpdate(
      { _id: id },
      { $set: cambios },
      { new: true, runValidators: true }
    )
      .select(CAMPOS_PROVEEDOR)
      .lean();

    // RF-29: proveedor inexistente → 404
    if (!proveedor) {
      throw crearError(404, 'Proveedor no encontrado.', 'PROVEEDOR_NO_ENCONTRADO');
    }

    return res.status(200).json({
      mensaje: 'Proveedor actualizado correctamente.',
      proveedor: formatearProveedor(proveedor)
    });
  } catch (error) {
    return next(error);
  }
};

// ---------------------------------------------------------------------------
// DELETE /api/proveedores/baja/:id (T11 · H8 · RF-18, RF-19, RF-27, RF-29, RF-30)
// ---------------------------------------------------------------------------
// La comprobación de productos asociados y el borrado se hacen en UNA misma
// transacción y con la misma sesión. El alta (T13) y la actualización (T14) de
// productos escriben el documento del proveedor dentro de su transacción, así
// que un alta concurrente y esta baja chocan (WriteConflict): MongoDB aborta una
// de las dos y mongoose reintenta la transacción. Así nunca queda un producto
// huérfano (RNF-06). No hay borrado en cascada.
const eliminar = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Id con formato inválido: 400 sin consultar MongoDB.
    if (!esIdValido(id)) {
      throw crearError(400, 'El identificador enviado no tiene un formato válido.', 'ID_INVALIDO');
    }

    const eliminado = await mongoose.connection.transaction(async (session) => {
      const proveedor = await Proveedor.findById(id)
        .select(CAMPOS_PROVEEDOR)
        .session(session)
        .lean();

      // RF-29: proveedor inexistente → 404
      if (!proveedor) {
        throw crearError(404, 'Proveedor no encontrado.', 'PROVEEDOR_NO_ENCONTRADO');
      }

      // RF-19 / RF-27: si tiene productos asociados se bloquea con 409.
      const productosAsociados = await Producto.countDocuments({ proveedorId: id })
        .session(session);

      if (productosAsociados > 0) {
        throw crearError(
          409,
          'No se puede eliminar el proveedor porque tiene productos asociados. ' +
            'Primero elimina esos productos o reasígnalos a otro proveedor existente.',
          'PROVEEDOR_CON_PRODUCTOS',
          { productosAsociados }
        );
      }

      // RF-18: proveedor libre → se elimina con la misma sesión.
      const resultado = await Proveedor.deleteOne({ _id: id }, { session });
      if (resultado.deletedCount !== 1) {
        throw crearError(404, 'Proveedor no encontrado.', 'PROVEEDOR_NO_ENCONTRADO');
      }

      return proveedor;
    }, { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } });

    return res.status(200).json({
      mensaje: 'Proveedor eliminado correctamente.',
      proveedor: formatearProveedor(eliminado)
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  crear,
  obtenerVarios,
  obtenerUno,
  actualizar,
  eliminar
};
