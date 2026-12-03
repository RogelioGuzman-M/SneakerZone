
const mongoose = require('mongoose');

const proveedorSchema = new mongoose.Schema(
  {
    nombreComercial: {
      type: String,
      required: [true, 'El nombre comercial es obligatorio'],
      trim: true
    },

    correoContacto: {
      type: String,
      required: [true, 'El correo de contacto es obligatorio'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo de contacto no tiene un formato válido']
    },

    telefono: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true
    },

    direccion: {
      type: String,
      trim: true,
      default: ''
    },

    activo: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: 'proveedores'
  }
);

const Proveedor = mongoose.model(
  'Proveedor',
  proveedorSchema
);

module.exports = Proveedor;
