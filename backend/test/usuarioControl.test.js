const { test } = require('node:test');
const assert = require('node:assert/strict');

const Usuario = require('../modelo/usuario');
const usuarioControl = require('../control/usuarioControl');

test('Usuario: rechaza registrar un correo que ya existe', async (t) => {
  t.mock.method(Usuario, 'exists', async () => true);

  let errorRecibido;

  await usuarioControl.registrarUsuario(
    {
      body: {
        nombre: 'Usuario de prueba',
        correo: 'existente@ejemplo.com',
        password: 'Password123'
      }
    },
    {},
    (error) => {
      errorRecibido = error;
    }
  );

  assert.equal(errorRecibido.status, 409);
  assert.equal(errorRecibido.codigo, 'CORREO_DUPLICADO');
});

test('Usuario: rechaza un cuerpo de registro malformado', async () => {
  let errorRecibido;

  await usuarioControl.registrarUsuario(
    { body: [] },
    {},
    (error) => {
      errorRecibido = error;
    }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
});