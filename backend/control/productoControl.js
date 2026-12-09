const mongoose = require('mongoose');
const Producto = require('../modelo/producto');
require('../modelo/proveedor');
const { crearError } = require('../middleware/errores');

// GET /api/productos/obtenerVarios?buscar=
const obtenerVarios = async (req, res, next) => {
  try {
    const { buscar } = req.query;
    if (buscar !== undefined && typeof buscar !== 'string') {
      throw crearError(422, 'La búsqueda debe ser un texto.', 'DATOS_INVALIDOS');
    }

    const texto = (buscar || '').trim();
    const filtro = {};
    if (texto) {
      // Tratar la búsqueda como texto literal, aunque contenga símbolos de regex.
      const textoEscapado = texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filtro.$or = [
        { nombre: { $regex: textoEscapado, $options: 'i' } },
        { marca: { $regex: textoEscapado, $options: 'i' } }
      ];
    }

    const productos = await Producto.find(filtro)
      .populate('proveedorId', 'nombreComercial');

    return res.status(200).json({
      mensaje: productos.length
        ? 'Productos consultados correctamente.'
        : texto ? 'No se encontraron productos para esa búsqueda.' : 'No hay productos registrados.',
      productos
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/productos/obtenerUno/:id
const obtenerUno = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isObjectIdOrHexString(id)) {
      throw crearError(400, 'El identificador del producto no es válido.', 'ID_INVALIDO');
    }

    const producto = await Producto.findById(id)
      .populate('proveedorId', 'nombreComercial');
    if (!producto) {
      throw crearError(404, 'Producto no encontrado.', 'PRODUCTO_NO_ENCONTRADO');
    }

    return res.status(200).json({ mensaje: 'Producto consultado correctamente.', producto });
  } catch (error) {
    return next(error);
  }
};

module.exports = { obtenerVarios, obtenerUno };
