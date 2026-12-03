
const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true
    },

    correo: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true
    },

    passwordHash: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      select: false
    },

    rol: {
      type: String,
      enum: ['administrador', 'cliente'],
      default: 'cliente',
      required: true
    },

    activo: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: 'usuarios'
  }
);

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;
