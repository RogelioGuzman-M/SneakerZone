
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
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo no tiene un formato válido']
    },

    passwordHash: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      select: false,
      match: [/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/, 'La contraseña debe almacenarse como hash bcrypt']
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

// Igual que en clase, la serialización del modelo tampoco debe exponer el hash.
usuarioSchema.set('toJSON', {
  transform: (documento, resultado) => {
    delete resultado.passwordHash;
    return resultado;
  }
});

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;
