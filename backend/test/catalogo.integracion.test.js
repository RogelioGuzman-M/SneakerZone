// T32 / SNK-47: HTTP + JWT + controladores + Mongoose + MongoDB reales.
// Activar expresamente con RUN_CATALOGO_TESTS=1. Nunca usa la base de la aplicación.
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

test('T32: integración real del catálogo y búsqueda', {
  skip: process.env.RUN_CATALOGO_TESTS !== '1', timeout: 120000
}, async (t) => {
  const uri = process.env.MONGODB_TEST_URI || process.env.MONGODB_ATLAS_URI || process.env.MONGODB_URI;
  assert.ok(uri, 'Configura MONGODB_TEST_URI o la conexión MongoDB del backend.');
  const dbName = `snk_t32_${Date.now().toString(36)}_${randomBytes(6).toString('hex')}`;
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
        assert.match(dbName, /^snk_t32_[a-z0-9]+_[a-f0-9]{12}$/);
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
    throw new Error('No se pudo conectar a MongoDB para T32. Revisa red, DNS y permisos de la URI; no se imprimen credenciales.');
  }
  conectada = true;
  await Promise.all([Usuario.init(), Proveedor.init(), Producto.init()]);
  const password = randomBytes(20).toString('hex');
  const passwordHash = await bcrypt.hash(password, 12);
  const [cliente, admin] = await Usuario.create([
    { nombre: 'Cliente T32', correo: 'cliente.t32@example.com', passwordHash, rol: 'cliente' },
    { nombre: 'Admin T32', correo: 'admin.t32@example.com', passwordHash, rol: 'administrador' }
  ]);
  const proveedor = await Proveedor.create({ nombreComercial: 'Proveedor T32',
    correoContacto: 'proveedor.t32@example.com', telefono: '5551234567' });
  const comunes = { modelo: '2026', talla: '27', precio: 1500, existencias: 5, proveedorId: proveedor._id };
  const productos = await Producto.create([
    { ...comunes, nombre: 'Air Runner', marca: 'Nike', descripcion: 'Tenis para correr' },
    { ...comunes, nombre: 'Urban Classic', marca: 'Adidas', precio: 900, existencias: 0 },
    { ...comunes, nombre: 'Edición .* especial', marca: 'Puma', precio: 0, talla: '28' }
  ]);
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
  const detalle = `/productos/obtenerUno/${productos[0]._id}`;

  await t.test('TC-10: cliente consulta datos completos del catálogo y referencias reales', async () => {
    const respuesta = await pedir(lista, tokenCliente);
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.productos.length, 3);
    for (const esperado of productos) {
      const actual = respuesta.body.productos.find(p => p._id === String(esperado._id));
      assert.ok(actual);
      for (const campo of ['nombre', 'marca', 'modelo', 'talla', 'precio', 'existencias', 'imagen']) {
        assert.equal(actual[campo], esperado[campo]);
      }
      assert.equal(actual.proveedorId._id, String(proveedor._id));
      assert.equal(actual.proveedorId.nombreComercial, proveedor.nombreComercial);
    }
  });
  await t.test('TC-11: detalle incluye producto y proveedor mediante populate real', async () => {
    const respuesta = await pedir(detalle, tokenCliente);
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.producto._id, String(productos[0]._id));
    assert.equal(respuesta.body.producto.descripcion, 'Tenis para correr');
    assert.equal(respuesta.body.producto.proveedorId.nombreComercial, 'Proveedor T32');
  });
  await t.test('TC-12: filtro parcial por nombre y marca sin distinguir mayúsculas', async () => {
    for (const [buscar, esperado] of [['aIR', productos[0]], ['nIkE', productos[0]],
      ['  cLaSsIc  ', productos[1]], ['ADI', productos[1]]]) {
      const respuesta = await pedir(`${lista}?buscar=${encodeURIComponent(buscar)}`, tokenCliente);
      assert.equal(respuesta.status, 200);
      assert.deepEqual(respuesta.body.productos.map(p => p._id), [String(esperado._id)]);
    }
  });
  await t.test('TC-12: búsqueda vacía devuelve todo y símbolos se interpretan literalmente', async () => {
    for (const buscar of ['', '   ']) {
      const respuesta = await pedir(`${lista}?buscar=${encodeURIComponent(buscar)}`, tokenCliente);
      assert.equal(respuesta.status, 200);
      assert.equal(respuesta.body.productos.length, 3);
    }
    const literal = await pedir(`${lista}?buscar=${encodeURIComponent('.*')}`, tokenCliente);
    assert.equal(literal.status, 200);
    assert.deepEqual(literal.body.productos.map(p => p._id), [String(productos[2]._id)]);
    assert.equal((await pedir(`${lista}?buscar=uno&buscar=dos`, tokenCliente)).status, 422);
  });
  await t.test('TC-13: búsqueda sin coincidencias responde 200, lista vacía y mensaje', async () => {
    const respuesta = await pedir(`${lista}?buscar=zzzz-no-existe-t32`, tokenCliente);
    assert.equal(respuesta.status, 200);
    assert.deepEqual(respuesta.body.productos, []);
    assert.match(respuesta.body.mensaje, /No se encontraron/);
  });
  await t.test('Inventario API: admin consulta productos, proveedor y stock cero', async () => {
    const respuesta = await pedir(lista, tokenAdmin);
    assert.equal(respuesta.status, 200);
    assert.equal(respuesta.body.productos.length, 3);
    const sinStock = respuesta.body.productos.find(p => p._id === String(productos[1]._id));
    assert.equal(sinStock.existencias, 0);
    assert.equal(sinStock.proveedorId.nombreComercial, 'Proveedor T32');
    assert.equal((await pedir(detalle, tokenAdmin)).status, 200);
  });
  await t.test('Detalle: inexistente 404 e identificador malformado 400', async () => {
    const respuesta = await pedir(`/productos/obtenerUno/${new mongoose.Types.ObjectId()}`, tokenCliente);
    assert.equal(respuesta.status, 404);
    assert.equal(respuesta.body.error.codigo, 'PRODUCTO_NO_ENCONTRADO');
    assert.equal((await pedir('/productos/obtenerUno/no-es-id', tokenCliente)).status, 400);
  });
  await t.test('TC-14: sin JWT, firma alterada, vencido o cuenta eliminada reciben 401', async () => {
    const ahora = Math.floor(Date.now() / 1000);
    const firmado = (sub, exp, secret = process.env.JWT_SECRET) => jwt.encode({ sub, rol: 'cliente', exp }, secret, 'HS256');
    const tokens = [null, firmado(String(cliente._id), ahora + 300, 'otra-firma'),
      firmado(String(cliente._id), ahora - 10), firmado(String(new mongoose.Types.ObjectId()), ahora + 300)];
    for (const token of tokens) {
      for (const ruta of [lista, detalle]) assert.equal((await pedir(ruta, token)).status, 401);
    }
    assert.equal(await Producto.countDocuments(), 3);
  });
  await t.test('TC-13: catálogo realmente vacío responde 200 con mensaje', async () => {
    // Únicamente elimina los fixtures conocidos dentro de la base temporal.
    await Producto.deleteMany({ _id: { $in: productos.map(p => p._id) } });
    const respuesta = await pedir(lista, tokenCliente);
    assert.equal(respuesta.status, 200);
    assert.deepEqual(respuesta.body.productos, []);
    assert.match(respuesta.body.mensaje, /No hay productos/);
  });
});
