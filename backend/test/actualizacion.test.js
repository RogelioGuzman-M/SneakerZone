const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const jwt = require('jwt-simple');
const Producto = require('../modelo/producto');
const Proveedor = require('../modelo/proveedor');
const Usuario = require('../modelo/usuario');
const rutas = require('../routers/rutas');
const { manejadorErrores } = require('../middleware/errores');

test('Actualización de productos y validación de proveedores (MongoDB simulado)', async (t) => {
  const anterior = process.env.JWT_SECRET;
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  t.after(() => {
    if (anterior === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = anterior;
  });
  const admin = '64b000000000000000000001';
  const id = '64b000000000000000000002';
  const proveedorId = '64b000000000000000000003';
  const nuevoProveedorId = '64b000000000000000000004';
  const ausente = '64b000000000000000000099';
  const valido = { nombre: 'Runner', marca: 'Nike', modelo: '2026', talla: '27',
    precio: 1500, existencias: 5, proveedorId };
  const session = { prueba: true };
  let almacenado = new Producto({ ...valido, _id: id, descripcion: 'Original' }).toObject();
  let proveedor = { _id: proveedorId, nombreComercial: 'Proveedor',
    correoContacto: 'contacto@example.com', telefono: '5551234567', direccion: 'Original' };
  let escrituras = 0;
  let transacciones = 0;
  let falloGuardado = false;
  t.mock.method(Usuario, 'findById', sub => ({ select: async () => ({
    _id: sub, activo: true, rol: sub === admin ? 'administrador' : 'cliente'
  }) }));
  t.mock.method(mongoose.connection, 'transaction', async (fn, opciones) => {
    transacciones++;
    assert.equal(opciones.readConcern.level, 'snapshot');
    return fn(session);
  });
  t.mock.method(Producto, 'findById', buscado => ({ session: async recibida => {
    assert.equal(recibida, session);
    return buscado === id ? new Producto(almacenado) : null;
  } }));
  t.mock.method(Producto.prototype, 'save', async function (opciones) {
    assert.equal(opciones.session, session);
    await this.validate();
    if (falloGuardado) throw new Error('Error privado');
    almacenado = this.toObject();
    escrituras++;
    return this;
  });
  t.mock.method(Proveedor, 'findOneAndUpdate', (filtro, cambio, opciones) => {
    if (opciones.session) {
      assert.equal(opciones.session, session);
      assert.deepEqual(cambio, { $inc: { __v: 1 } });
      return Promise.resolve([proveedorId, nuevoProveedorId].includes(filtro._id) ? { _id: filtro._id } : null);
    }
    assert.equal(opciones.runValidators, true);
    const consulta = { select: () => consulta, lean: async () => {
      if (filtro._id !== proveedorId) return null;
      proveedor = { ...proveedor, ...cambio.$set };
      escrituras++;
      return proveedor;
    } };
    return consulta;
  });
  const token = rol => jwt.encode({ sub: rol === 'administrador' ? admin : id,
    exp: Math.floor(Date.now() / 1000) + 300 }, process.env.JWT_SECRET, 'HS256');
  const pedir = (url, body, credencial = token('administrador'), method = 'PUT') => new Promise((resolve, reject) => {
    const req = { url, body, method, headers: credencial ? { authorization: `Bearer ${credencial}` } : {} };
    const res = { statusCode: 200, status(codigo) { this.statusCode = codigo; return this; },
      json(datos) { resolve({ status: this.statusCode, body: JSON.parse(JSON.stringify(datos)) }); } };
    rutas.handle(req, res, error => {
      if (error) manejadorErrores(error, req, res, reject);
      else reject(new Error('Ruta no habilitada'));
    });
  });
  const ruta = `/productos/actualizar/${id}`;

  await t.test('TC-24/TC-27: actualiza datos y reasigna proveedor sin cambiar identidad ni activo', async () => {
    const respuesta = await pedir(ruta, { ...valido, nombre: ' Nuevo nombre ', precio: 1700,
      proveedorId: nuevoProveedorId, _id: ausente, activo: false });
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.producto._id, id);
    assert.equal(respuesta.body.producto.nombre, 'Nuevo nombre');
    assert.equal(respuesta.body.producto.precio, 1700);
    assert.equal(respuesta.body.producto.proveedorId, nuevoProveedorId);
    assert.equal(respuesta.body.producto.activo, true);
  });
  await t.test('TC-26: datos completos requeridos y valores inválidos conservan el registro', async () => {
    const antes = JSON.stringify(almacenado);
    const cantidad = escrituras;
    const casos = [null, [], {}, { precio: 999 }];
    for (const campo of Object.keys(valido)) {
      const incompleto = { ...valido }; delete incompleto[campo]; casos.push(incompleto);
    }
    for (const [campo, valor] of [['talla', ' '], ['precio', -1], ['precio', '20'],
      ['existencias', 1.5], ['existencias', -1], ['proveedorId', 'incorrecto'], ['imagen', null]]) {
      casos.push({ ...valido, [campo]: valor });
    }
    for (const datos of casos) assert.equal((await pedir(ruta, datos)).status, 422);
    assert.equal(JSON.stringify(almacenado), antes);
    assert.equal(escrituras, cantidad);
  });
  await t.test('TC-27: proveedor inexistente conserva datos y referencia originales', async () => {
    const antes = JSON.stringify(almacenado);
    const respuesta = await pedir(ruta, { ...valido, nombre: 'No guardar', proveedorId: ausente });
    assert.equal(respuesta.status, 422);
    assert.equal(respuesta.body.error.codigo, 'PROVEEDOR_NO_EXISTE');
    assert.equal(JSON.stringify(almacenado), antes);
  });
  await t.test('TC-29: producto inexistente 404 e ID inválido 400', async () => {
    assert.equal((await pedir(`/productos/actualizar/${ausente}`, valido)).status, 404);
    assert.equal((await pedir('/productos/actualizar/no-es-id', valido)).status, 400);
  });
  await t.test('TC-30: cliente 403 y sin token 401, antes de consultar la base', async () => {
    const antes = transacciones;
    assert.equal((await pedir(ruta, valido, token('cliente'))).status, 403);
    assert.equal((await pedir(ruta, valido, '')).status, 401);
    assert.equal(transacciones, antes);
  });
  await t.test('Actualiza conservando proveedor y acepta precio/stock cero', async () => {
    const respuesta = await pedir(ruta, { ...valido, proveedorId: nuevoProveedorId, precio: 0, existencias: 0 });
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.producto.proveedorId, nuevoProveedorId);
    assert.equal(respuesta.body.producto.precio, 0);
    assert.equal(respuesta.body.producto.existencias, 0);
  });
  await t.test('Fallo de persistencia devuelve 500 sin detalles ni cambios guardados', async () => {
    const antes = JSON.stringify(almacenado);
    falloGuardado = true;
    try {
      const respuesta = await pedir(ruta, valido);
      assert.equal(respuesta.status, 500);
      assert.equal(respuesta.body.error.mensaje, 'Error interno del servidor.');
      assert.equal(JSON.stringify(almacenado), antes);
    } finally { falloGuardado = false; }
  });
  await t.test('Regresión: el alta sigue usando las validaciones compartidas', async () => {
    assert.equal((await pedir('/productos/alta', valido, undefined, 'POST')).status, 201);
    assert.equal((await pedir('/productos/alta', { ...valido, talla: '' }, undefined, 'POST')).status, 422);
  });
  await t.test('Proveedor: exige los tres campos obligatorios y no guarda solicitudes parciales', async () => {
    const url = `/proveedores/actualizar/${proveedorId}`;
    const datos = { nombreComercial: ' Nuevo proveedor ', correoContacto: 'NUEVO@EXAMPLE.COM', telefono: ' 5559876543 ' };
    const antes = JSON.stringify(proveedor);
    const cantidad = escrituras;
    for (const campo of Object.keys(datos)) {
      const incompleto = { ...datos }; delete incompleto[campo];
      const respuesta = await pedir(url, incompleto);
      assert.equal(respuesta.status, 422);
      assert.ok(respuesta.body.error.detalles[campo]);
    }
    assert.equal((await pedir(url, { direccion: 'Nueva dirección' })).status, 422);
    assert.equal(JSON.stringify(proveedor), antes);
    assert.equal(escrituras, cantidad);
    const respuesta = await pedir(url, datos);
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.proveedor.id, proveedorId);
    assert.equal(respuesta.body.proveedor.nombreComercial, 'Nuevo proveedor');
    assert.equal(respuesta.body.proveedor.correoContacto, 'nuevo@example.com');
  });
});
