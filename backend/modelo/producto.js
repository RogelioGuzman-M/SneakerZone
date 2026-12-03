
const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del producto es obligatorio'],
      trim: true
    },

    marca: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true
    },

    modelo: {
      type: String,
      required: [true, 'El modelo es obligatorio'],
      trim: true
    },

    talla: {
      type: String,
      required: [true, 'La talla es obligatoria'],
      trim: true
    },

    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo']
    },

    existencias: {
      type: Number,
      required: [true, 'Las existencias son obligatorias'],
      min: [0, 'Las existencias no pueden ser negativas'],
      validate: {
        validator: Number.isInteger,
        message: 'Las existencias deben ser un número entero'
      }
    },

    descripcion: {
      type: String,
      trim: true,
      default: ''
    },

    imagen: {
      type: String,
      trim: true,
      default: ''
    },

    proveedorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Proveedor',
      required: [true, 'El proveedor es obligatorio']
    },

    activo: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: 'productos'
  }
);

productoSchema.index({ proveedorId: 1 });
productoSchema.index({ nombre: 1 });
productoSchema.index({ marca: 1 });

const Producto = mongoose.model(
  'Producto',
  productoSchema
);

module.exports = Producto;
