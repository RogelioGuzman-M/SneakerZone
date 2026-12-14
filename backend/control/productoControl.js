
const mongoose = require('mongoose');
const Producto = require('../modelo/producto');
const Proveedor = require('../modelo/proveedor');
const { crearError } = require('../middleware/errores');
const path = require('path');
const fs = require('fs').promises;

const CARPETA_IMAGENES = path.join(__dirname, '..', 'imagenes');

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
        : texto
          ? 'No se encontraron productos para esa búsqueda.'
          : 'No hay productos registrados.',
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

    return res.status(200).json({
      mensaje: 'Producto consultado correctamente.',
      producto
    });
  } catch (error) {
    return next(error);
  }
};

// Validación compartida por alta y actualización completa del producto.
const validarDatosProducto = (datos) => {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw crearError(422, 'Envía los datos del producto.', 'DATOS_INVALIDOS');
  }

  const detalles = {};

  for (const campo of ['nombre', 'marca', 'modelo', 'talla']) {
    if (typeof datos[campo] !== 'string' || !datos[campo].trim()) {
      detalles[campo] = 'Este campo es obligatorio y debe ser un texto no vacío.';
    }
  }

  if (
    typeof datos.precio !== 'number' ||
    !Number.isFinite(datos.precio) ||
    datos.precio < 0
  ) {
    detalles.precio = 'El precio debe ser un número no negativo.';
  }

  if (!Number.isSafeInteger(datos.existencias) || datos.existencias < 0) {
    detalles.existencias = 'Las existencias deben ser un entero no negativo dentro del rango seguro.';
  }

  if (
    typeof datos.proveedorId !== 'string' ||
    !mongoose.isObjectIdOrHexString(datos.proveedorId)
  ) {
    detalles.proveedorId = 'Selecciona un proveedor con identificador válido.';
  }

  for (const campo of ['descripcion', 'imagen']) {
    if (datos[campo] !== undefined && typeof datos[campo] !== 'string') {
      detalles[campo] = 'Este campo debe ser un texto.';
    }
  }

  if (Object.keys(detalles).length) {
    throw crearError(422, 'Revisa los datos del producto.', 'DATOS_INVALIDOS', detalles);
  }

    const productoValidado = {
    nombre: datos.nombre.trim(),
    marca: datos.marca.trim(),
    modelo: datos.modelo.trim(),
    talla: datos.talla.trim(),
    precio: datos.precio,
    existencias: datos.existencias,
    proveedorId: datos.proveedorId,
    descripcion: datos.descripcion === undefined ? '' : datos.descripcion.trim()
  };

  // Solo incluir la imagen si fue enviada.
  // Así, al actualizar sin una imagen nueva, se conserva la anterior.
  if (datos.imagen !== undefined) {
    productoValidado.imagen = datos.imagen.trim();
  }

  return productoValidado;
};

// POST /api/productos/alta (T13)
const crear = async (req, res, next) => {
  try {
    const datos = validarDatosProducto(req.body);

    const producto = await mongoose.connection.transaction(async (session) => {
      const proveedor = await Proveedor.findOneAndUpdate(
        { _id: datos.proveedorId },
        { $inc: { __v: 1 } },
        { session, returnDocument: 'after', timestamps: false }
      );

      if (!proveedor) {
        throw crearError(422, 'El proveedor seleccionado no existe.', 'PROVEEDOR_NO_EXISTE', {
          proveedorId: 'Selecciona un proveedor existente.'
        });
      }

      const nuevoProducto = new Producto(datos);
      await nuevoProducto.save({ session });

      return nuevoProducto;
    }, {
      readConcern: { level: 'snapshot' },
      writeConcern: { w: 'majority' }
    });

    return res.status(201).json({
      mensaje: 'Producto registrado correctamente.',
      producto
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/productos/actualizar/:id (T14)
const actualizar = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      throw crearError(400, 'El identificador del producto no es válido.', 'ID_INVALIDO');
    }

    const datos = validarDatosProducto(req.body);

    const producto = await mongoose.connection.transaction(async (session) => {
      const existente = await Producto.findById(id).session(session);

      if (!existente) {
        throw crearError(404, 'Producto no encontrado.', 'PRODUCTO_NO_ENCONTRADO');
      }

      const proveedor = await Proveedor.findOneAndUpdate(
        { _id: datos.proveedorId },
        { $inc: { __v: 1 } },
        { session, returnDocument: 'after', timestamps: false }
      );

      if (!proveedor) {
        throw crearError(422, 'El proveedor seleccionado no existe.', 'PROVEEDOR_NO_EXISTE', {
          proveedorId: 'Selecciona un proveedor existente.'
        });
      }

      existente.set(datos);
      await existente.save({ session });

      return existente;
    }, {
      readConcern: { level: 'snapshot' },
      writeConcern: { w: 'majority' }
    });

    return res.status(200).json({
      mensaje: 'Producto actualizado correctamente.',
      producto
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/productos/baja/:id (T15)
const eliminar = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      throw crearError(400, 'El identificador del producto no es válido.', 'ID_INVALIDO');
    }

    const producto = await Producto.findByIdAndDelete(id);

    if (!producto) {
      throw crearError(404, 'Producto no encontrado.', 'PRODUCTO_NO_ENCONTRADO');
    }

    return res.status(200).json({
      mensaje: 'Producto eliminado correctamente.',
      producto
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/productos/subirImagen/:id
const subirImagen = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      throw crearError(400, 'El identificador del producto no es válido.', 'ID_INVALIDO');
    }

    const producto = await Producto.findById(id);

    if (!producto) {
      throw crearError(404, 'Producto no encontrado.', 'PRODUCTO_NO_ENCONTRADO');
    }

    if (!req.files || !req.files.imagen) {
      throw crearError(400, 'No se envió ningún archivo. Utiliza el campo imagen.', 'IMAGEN_NO_ENVIADA');
    }

    const archivo = req.files.imagen;
    const extension = path.extname(archivo.name).toLowerCase();

    const extensionesPermitidas = ['.jpg', '.jpeg', '.png', '.webp'];

    if (!extensionesPermitidas.includes(extension)) {
      throw crearError(422, 'Formato de imagen no permitido. Utiliza JPG, JPEG, PNG o WEBP.', 'FORMATO_IMAGEN_INVALIDO');
    }

    const nombreUnico = `${id}_${Date.now()}${extension}`;
    const rutaDestino = path.join(CARPETA_IMAGENES, nombreUnico);

    await fs.copyFile(archivo.path, rutaDestino);

    const rutaRelativa = `imagenes/${nombreUnico}`;

    producto.imagen = rutaRelativa;
    await producto.save();

    return res.status(200).json({
      mensaje: 'Imagen guardada correctamente.',
      imagen: rutaRelativa,
      rutaCompleta: `${req.protocol}://${req.get('host')}/${rutaRelativa}`,
      producto
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/productos/obtenerImagen/:id
const obtenerImagen = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      throw crearError(400, 'El identificador del producto no es válido.', 'ID_INVALIDO');
    }

    const producto = await Producto.findById(id);

    if (!producto) {
      throw crearError(404, 'Producto no encontrado.', 'PRODUCTO_NO_ENCONTRADO');
    }

    if (!producto.imagen) {
      throw crearError(404, 'El producto no tiene una imagen registrada.', 'IMAGEN_NO_ENCONTRADA');
    }

    const rutaAbsoluta = path.join(
      CARPETA_IMAGENES,
      path.basename(producto.imagen)
    );

    try {
      await fs.access(rutaAbsoluta);
    } catch {
      throw crearError(404, 'El archivo de imagen no existe en el servidor.', 'ARCHIVO_IMAGEN_NO_ENCONTRADO');
    }

    return res.status(200).json({
      mensaje: 'Imagen encontrada correctamente.',
      imagen: producto.imagen,
      rutaCompleta: `${req.protocol}://${req.get('host')}/${producto.imagen}`
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  obtenerVarios,
  obtenerUno,
  crear,
  actualizar,
  eliminar,
  subirImagen,
  obtenerImagen
};
