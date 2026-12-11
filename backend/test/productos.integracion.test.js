// T34 / SNK-49: integración real del CRUD de productos en una base aislada.
// Activar con RUN_PRODUCTOS_TESTS=1; incluye inyección controlada de fallos para comprobar rollback.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jwt-simple');
require('dotenv').config({ quiet: true });
const Usuario = require('../modelo/usuario');
const Proveedor = require('../modelo/proveedor');
const Producto = require('../modelo/producto');
const app = require('../app');

test('T34: integración real de endpoints de productos', {
  skip: process.env.RUN_PRODUCTOS_TESTS !== '1', timeout: 120000
}, async (t) => {
  const uri = process.env.MONGODB_TEST_URI || process.env.MONGODB_ATLAS_URI || process.env.MONGODB_URI;
  assert.ok(uri, 'Configura MONGODB_TEST_URI o la conexión MongoDB del backend.');
  const dbName = `snk_t34_${Date.now().toString(36)}_${randomBytes(6).toString('hex')}`;
  const anteriorSecret = process.env.JWT_SECRET;
  const anteriorDuracion = process.env.JWT_EXPIRES_IN;
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.JWT_EXPIRES_IN = '300';
  let servidor;
  let conectada = false;
  t.after(async () => {
    try {
      if (servidor) {
        servidor.closeAllConnections();
        await new Promise((resolve, reject) => servidor.close(error => error ? reject(error) : resolve()));
      }
      if (conectada) {
        assert.match(dbName, /^snk_t34_[a-z0-9]+_[a-f0-9]{12}$/);
        assert.equal(mongoose.connection.name, dbName);
        assert.equal(mongoose.connection.db.databaseName, dbName);
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
      if (anteriorSecret === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = anteriorSecret;
      if (anteriorDuracion === undefined) delete process.env.JWT_EXPIRES_IN;
      else process.env.JWT_EXPIRES_IN = anteriorDuracion;
    }
  });

  // dbName reemplaza la base de la URI sin modificar credenciales ni authSource.
  try {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
  } catch {
    throw new Error('No se pudo conectar a MongoDB para T34. Revisa red, DNS y permisos de la URI; no se imprimen credenciales.');
  }
  conectada = true;
  await Promise.all([Usuario.init(), Proveedor.init(), Producto.init()]);
  const password = randomBytes(20).toString('hex');
  const passwordHash = await bcrypt.hash(password, 12);
  const [cliente, admin] = await Usuario.create([
    { nombre: 'Cliente T34', correo: 'cliente.t34@example.com', passwordHash, rol: 'cliente' },
    { nombre: 'Admin T34', correo: 'admin.t34@example.com', passwordHash, rol: 'administrador' }
  ]);
  const proveedor = await Proveedor.create({ nombreComercial: 'Proveedor T34',
    correoContacto: 'proveedor.t34@example.com', telefono: '5551234567' });
  const comunes = { modelo: '2026', talla: '27', precio: 1500, existencias: 5, proveedorId: proveedor._id };
  servidor = await new Promise((resolve, reject) => {
    const s = app.listen(0, '127.0.0.1');
    s.once('listening', () => resolve(s));
    s.once('error', reject);
  });
  const base = `http://127.0.0.1:${servidor.address().port}/api`;
  const pedir = async (ruta, token, opciones = {}) => {
    const respuesta = await fetch(`${base}${ruta}`, {
      ...opciones, signal: AbortSignal.timeout(10000), headers: {
        ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });
    return { status: respuesta.status, body: await respuesta.json() };
  };
  const login = async cuenta => {
    const respuesta = await pedir('/login', null, { method: 'POST',
      body: JSON.stringify({ correo: cuenta.correo, password }) });
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.usuario.rol, cuenta.rol);
    assert.ok(respuesta.body.token);
    return respuesta.body.token;
  };
  const tokenCliente = await login(cliente);
  const tokenAdmin = await login(admin);
  const lista = '/productos/obtenerVarios';

  const datos = { nombre: ' Runner T34 ', marca: ' Nike ', modelo: ' 2026 ', talla: ' 27 ',
    precio: 1500, existencias: 5, proveedorId: String(proveedor._id), descripcion: ' Prueba real ', imagen: '' };
  const alta = (body, token = tokenAdmin) => pedir('/productos/alta', token, {
    method: 'POST', body: JSON.stringify(body)
  });
  const actualizar = (id, body, token = tokenAdmin) => pedir(`/productos/actualizar/${id}`, token, {
    method: 'PUT', body: JSON.stringify(body)
  });
  const baja = (id, token = tokenAdmin) => pedir(`/productos/baja/${id}`, token, { method: 'DELETE' });
  const snapshot = async id => JSON.stringify(await Producto.findById(id).lean());
  const snapshotProveedor = async id => JSON.stringify(await Proveedor.findById(id).lean());
  let id;

  await t.test('TC-21/TC-23: alta real, normalización e inventario/detalle para ambos roles', async () => {
    const respuesta = await alta({ ...datos, activo: false, _id: String(admin._id), __v: 999 });
    assert.equal(respuesta.status, 201);
    id = respuesta.body.producto._id;
    assert.notEqual(id, String(admin._id));
    assert.equal(respuesta.body.producto.nombre, 'Runner T34');
    assert.equal(respuesta.body.producto.activo, true);
    assert.notEqual(respuesta.body.producto.__v, 999);
    assert.equal(await Producto.countDocuments({ _id: id, proveedorId: proveedor._id }), 1);
    for (const token of [tokenCliente, tokenAdmin]) {
      const inventario = await pedir(lista, token);
      assert.equal(inventario.status, 200);
      assert.ok(inventario.body.productos.some(p => p._id === id));
      const detalle = await pedir(`/productos/obtenerUno/${id}`, token);
      assert.equal(detalle.status, 200);
      assert.equal(detalle.body.producto.proveedorId.nombreComercial, 'Proveedor T34');
      assert.equal(detalle.body.producto.existencias, 5);
    }
  });
  await t.test('TC-22/TC-26: obligatorios y tipos inválidos no insertan ni alteran producto/proveedor', async () => {
    const antes = await snapshot(id), padreAntes = await snapshotProveedor(proveedor._id);
    const cantidad = await Producto.countDocuments();
    // express.json rechaza JSON escalar/null con 400 antes del controlador.
    for (const respuesta of [await alta(null), await actualizar(id, null)]) {
      assert.equal(respuesta.status, 400);
      assert.equal(respuesta.body.error.codigo, 'JSON_INVALIDO');
    }
    const invalidos = [undefined, [], {}];
    for (const campo of ['nombre', 'marca', 'modelo', 'talla', 'precio', 'existencias', 'proveedorId']) {
      const incompleto = { ...datos }; delete incompleto[campo]; invalidos.push(incompleto);
    }
    for (const [campo, valor] of [['talla', ' '], ['precio', -1], ['precio', '1500'],
      ['existencias', -1], ['existencias', 1.5], ['existencias', '5'],
      ['proveedorId', 'no-es-id'], ['proveedorId', { $ne: null }], ['imagen', []]]) {
      invalidos.push({ ...datos, [campo]: valor });
    }
    for (const body of invalidos) {
      assert.equal((await alta(body)).status, 422);
      assert.equal((await actualizar(id, body)).status, 422);
    }
    assert.equal(await Producto.countDocuments(), cantidad);
    assert.equal(await snapshot(id), antes);
    assert.equal(await snapshotProveedor(proveedor._id), padreAntes);
  });
  await t.test('TC-22/TC-27: proveedor inexistente rechaza alta y reasignación sin cambios', async () => {
    const antes = await snapshot(id), cantidad = await Producto.countDocuments();
    const invalido = { ...datos, nombre: 'No guardar', proveedorId: String(new mongoose.Types.ObjectId()) };
    for (const respuesta of [await alta(invalido), await actualizar(id, invalido)]) {
      assert.equal(respuesta.status, 422);
      assert.equal(respuesta.body.error.codigo, 'PROVEEDOR_NO_EXISTE');
    }
    assert.equal(await snapshot(id), antes);
    assert.equal(await Producto.countDocuments(), cantidad);
  });
  await t.test('TC-24/TC-27: actualización y reasignación válidas mantienen identidad', async () => {
    const otroProveedor = await Proveedor.create({ nombreComercial: 'Proveedor alterno T34',
      correoContacto: 'alterno.t34@example.com', telefono: '5557654321' });
    const respuesta = await actualizar(id, { ...datos, precio: 1800, existencias: 8,
      proveedorId: String(otroProveedor._id), _id: String(admin._id), activo: false });
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.producto._id, id);
    assert.equal(respuesta.body.producto.activo, true);
    const real = await Producto.findById(id).lean();
    assert.equal(real.precio, 1800);
    assert.equal(real.existencias, 8);
    assert.equal(String(real.proveedorId), String(otroProveedor._id));
    const detalle = await pedir(`/productos/obtenerUno/${id}`, tokenCliente);
    assert.equal(detalle.body.producto.proveedorId.nombreComercial, 'Proveedor alterno T34');
  });
  await t.test('TC-26: precio cero y stock cero son válidos', async () => {
    const respuesta = await alta({ ...datos, precio: 0, existencias: 0 });
    assert.equal(respuesta.status, 201);
    const actual = await actualizar(respuesta.body.producto._id, { ...datos, precio: 0, existencias: 0 });
    assert.equal(actual.status, 200);
    assert.equal(actual.body.producto.precio, 0);
    assert.equal(actual.body.producto.existencias, 0);
  });
  await t.test('TC-29: inexistentes 404 e identificadores inválidos 400 en lectura/edición/baja', async () => {
    for (const [objetivo, status] of [[String(new mongoose.Types.ObjectId()), 404], ['no-es-id', 400]]) {
      for (const respuesta of [await pedir(`/productos/obtenerUno/${objetivo}`, tokenAdmin),
        await actualizar(objetivo, datos), await baja(objetivo)]) assert.equal(respuesta.status, status);
    }
  });
  await t.test('TC-30: cliente 403 y tokens ausentes, inválidos o vencidos 401 sin escrituras', async () => {
    const antes = await snapshot(id), cantidad = await Producto.countDocuments();
    const vencido = jwt.encode({ sub: String(admin._id), rol: 'administrador', exp: 1 }, process.env.JWT_SECRET, 'HS256');
    for (const [token, status] of [[tokenCliente, 403], [null, 401], ['inventado', 401], [vencido, 401]]) {
      assert.equal((await alta(datos, token)).status, status);
      assert.equal((await actualizar(id, datos, token)).status, status);
      assert.equal((await baja(id, token)).status, status);
    }
    assert.equal(await snapshot(id), antes);
    assert.equal(await Producto.countDocuments(), cantidad);
  });
  await t.test('TC-27: rollback real del alta si falla después de escribir dentro de la transacción', async (sub) => {
    const padreAntes = await snapshotProveedor(proveedor._id), cantidad = await Producto.countDocuments();
    const save = Producto.prototype.save;
    sub.mock.method(Producto.prototype, 'save', async function (options) {
      await save.call(this, options);
      throw new Error('Fallo controlado T34 después de save');
    });
    const respuesta = await alta(datos);
    assert.equal(respuesta.status, 500);
    assert.equal(respuesta.body.error.mensaje, 'Error interno del servidor.');
    assert.equal(await Producto.countDocuments(), cantidad);
    assert.equal(await snapshotProveedor(proveedor._id), padreAntes);
  });
  await t.test('TC-24/TC-27: rollback real conserva producto y proveedor al fallar edición', async (sub) => {
    const antes = await snapshot(id), padreAntes = await snapshotProveedor(proveedor._id);
    const save = Producto.prototype.save;
    sub.mock.method(Producto.prototype, 'save', async function (options) {
      await save.call(this, options);
      throw new Error('Fallo controlado T34 después de save');
    });
    assert.equal((await actualizar(id, { ...datos, nombre: 'No persistir' })).status, 500);
    assert.equal(await snapshot(id), antes);
    assert.equal(await snapshotProveedor(proveedor._id), padreAntes);
  });
  await t.test('TC-27: alta concurrente con baja de proveedor no deja productos huérfanos', async () => {
    for (let intento = 0; intento < 2; intento++) {
      const padre = await Proveedor.create({ nombreComercial: `Concurrente T34 ${intento}`,
        correoContacto: `concurrente${intento}@example.com`, telefono: '5551234567' });
      const [creacion, borrado] = await Promise.all([
        alta({ ...datos, proveedorId: String(padre._id) }),
        pedir(`/proveedores/baja/${padre._id}`, tokenAdmin, { method: 'DELETE' })
      ]);
      assert.ok((creacion.status === 201 && borrado.status === 409) ||
        (creacion.status === 422 && borrado.status === 200),
        `Resultados inesperados: alta ${creacion.status}, baja ${borrado.status}`);
      const hijos = await Producto.countDocuments({ proveedorId: padre._id });
      assert.ok(!hijos || await Proveedor.exists({ _id: padre._id }));
    }
  });
  await t.test('TC-25: baja real desaparece de catálogo y detalle sin modificar proveedor/otros productos', async () => {
    const referencia = (await Producto.findById(id)).proveedorId;
    const padreAntes = await snapshotProveedor(referencia);
    const otrosAntes = JSON.stringify(await Producto.find({ _id: { $ne: id } }).sort({ _id: 1 }).lean());
    assert.equal((await baja(id)).status, 200);
    assert.equal(await Producto.findById(id), null);
    assert.equal((await pedir(`/productos/obtenerUno/${id}`, tokenAdmin)).status, 404);
    const inventario = await pedir(lista, tokenAdmin);
    assert.ok(!inventario.body.productos.some(p => p._id === id));
    assert.equal(await snapshotProveedor(referencia), padreAntes);
    assert.equal(JSON.stringify(await Producto.find({ _id: { $ne: id } }).sort({ _id: 1 }).lean()), otrosAntes);
    assert.equal((await baja(id)).status, 404);
  });
  await t.test('TC-25/TC-29: dos borrados simultáneos devuelven un 200 y un 404', async () => {
    const creado = await alta(datos);
    assert.equal(creado.status, 201);
    const resultados = await Promise.all([baja(creado.body.producto._id), baja(creado.body.producto._id)]);
    assert.deepEqual(resultados.map(r => r.status).sort(), [200, 404]);
  });
});


