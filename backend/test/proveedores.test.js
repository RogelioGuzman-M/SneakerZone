// Pruebas T9 (SNK-24): consulta de listado y detalle de proveedores.
// Se simula MongoDB sustituyendo los métodos de los modelos, por lo que no
// se requiere conexión a Atlas. Cubre TC-16, TC-29 y TC-30.
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jwt-simple');

process.env.JWT_SECRET = process.env.JWT_SECRET_TEST || 'secreto-solo-para-pruebas';

const Usuario = require('../modelo/usuario');
const Proveedor = require('../modelo/proveedor');
const app = require('../app');

const ADMIN_ID = '64b000000000000000000001';
const CLIENTE_ID = '64b000000000000000000002';
const PROV_ID = '64b0000000000000000000aa';
const PROV_INEXISTENTE = '64b0000000000000000000ff';

const cuentas = {
  [ADMIN_ID]: { _id: ADMIN_ID, nombre: 'Admin', correo: 'admin@test.com', rol: 'administrador', activo: true },
  [CLIENTE_ID]: { _id: CLIENTE_ID, nombre: 'Cliente', correo: 'cliente@test.com', rol: 'cliente', activo: true }
};

const proveedores = [
  { _id: PROV_ID, nombreComercial: 'Nike MX', correoContacto: 'ventas@nike.mx', telefono: '5550000000', direccion: 'CDMX', activo: true, __v: 0 },
  { _id: '64b0000000000000000000ab', nombreComercial: 'Adidas MX', correoContacto: 'ventas@adidas.mx', telefono: '5551111111', direccion: '', activo: true, __v: 0 }
];

// Simula una consulta encadenable de Mongoose (.select().sort().lean()).
const consulta = (resultado) => {
  const q = { select: () => q, sort: () => q, lean: async () => resultado };
  return q;
};

const originales = {};
let servidor;
let base;
let datos;

const token = (sub, exp = Math.floor(Date.now() / 1000) + 3600) =>
  jwt.encode({ sub, rol: cuentas[sub] ? cuentas[sub].rol : 'cliente', exp }, process.env.JWT_SECRET, 'HS256');

const pedir = (ruta, tk) =>
  fetch(base + ruta, { headers: tk ? { Authorization: `Bearer ${tk}` } : {} })
    .then(async (r) => ({ status: r.status, body: await r.json() }));

before(async () => {
  originales.usuarioFindById = Usuario.findById;
  originales.find = Proveedor.find;
  originales.findById = Proveedor.findById;

  Usuario.findById = (id) => ({ select: async () => cuentas[id] || null });
  Proveedor.find = () => consulta([...datos].sort((a, b) => a.nombreComercial.localeCompare(b.nombreComercial)));
  Proveedor.findById = (id) => consulta(datos.find((p) => p._id === id) || null);

  servidor = app.listen(0);
  await new Promise((r) => servidor.once('listening', r));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

beforeEach(() => { datos = proveedores.map((p) => ({ ...p })); });

after(() => {
  Usuario.findById = originales.usuarioFindById;
  Proveedor.find = originales.find;
  Proveedor.findById = originales.findById;
  servidor.close();
});

// --- TC-16: el administrador consulta listado y detalle ---
test('TC-16 admin obtiene el listado de proveedores ordenado (200)', async () => {
  const r = await pedir('/proveedores/obtenerVarios', token(ADMIN_ID));
  assert.equal(r.status, 200);
  assert.equal(r.body.total, 2);
  assert.deepEqual(r.body.proveedores.map((p) => p.nombreComercial), ['Adidas MX', 'Nike MX']);
  assert.ok(r.body.proveedores[0].id);
  assert.equal(r.body.proveedores[0].__v, undefined);
});

test('TC-16 listado vacío devuelve 200 con arreglo vacío', async () => {
  datos = [];
  const r = await pedir('/proveedores/obtenerVarios', token(ADMIN_ID));
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { total: 0, proveedores: [] });
});

test('TC-16 admin obtiene el detalle de un proveedor (200)', async () => {
  const r = await pedir(`/proveedores/obtenerUno/${PROV_ID}`, token(ADMIN_ID));
  assert.equal(r.status, 200);
  assert.equal(r.body.proveedor.id, PROV_ID);
  assert.equal(r.body.proveedor.nombreComercial, 'Nike MX');
  assert.equal(r.body.proveedor.correoContacto, 'ventas@nike.mx');
});

// --- TC-29: identificador inexistente / inválido ---
test('TC-29 proveedor inexistente responde 404', async () => {
  const r = await pedir(`/proveedores/obtenerUno/${PROV_INEXISTENTE}`, token(ADMIN_ID));
  assert.equal(r.status, 404);
  assert.equal(r.body.error.codigo, 'PROVEEDOR_NO_ENCONTRADO');
});

test('id con formato inválido responde 400 sin filtrar detalles internos', async () => {
  const r = await pedir('/proveedores/obtenerUno/abc123', token(ADMIN_ID));
  assert.equal(r.status, 400);
  assert.equal(r.body.error.codigo, 'ID_INVALIDO');
  assert.equal(r.body.error.stack, undefined);
});

// --- TC-30 / RNF-03: autenticación y rol ---
for (const ruta of ['/proveedores/obtenerVarios', `/proveedores/obtenerUno/${PROV_ID}`]) {
  test(`TC-30 sin token → 401 en ${ruta}`, async () => {
    const r = await pedir(ruta);
    assert.equal(r.status, 401);
  });

  test(`TC-30 token manipulado → 401 en ${ruta}`, async () => {
    const r = await pedir(ruta, token(ADMIN_ID) + 'x');
    assert.equal(r.status, 401);
  });

  test(`TC-30 token vencido → 401 en ${ruta}`, async () => {
    const r = await pedir(ruta, token(ADMIN_ID, Math.floor(Date.now() / 1000) - 10));
    assert.equal(r.status, 401);
  });

  test(`TC-30 cliente → 403 en ${ruta}`, async () => {
    const r = await pedir(ruta, token(CLIENTE_ID));
    assert.equal(r.status, 403);
    assert.equal(r.body.error.codigo, 'PROHIBIDO');
  });
}

// --- RNF-04: rendimiento con 100 proveedores (entorno local) ---
test('RNF-04 listado de 100 proveedores responde en menos de 2 s', async () => {
  datos = Array.from({ length: 100 }, (_, i) => ({
    _id: (0x64b000000000000000001000n + BigInt(i)).toString(16),
    nombreComercial: `Proveedor ${String(i).padStart(3, '0')}`,
    correoContacto: `p${i}@test.com`, telefono: '5550000000', direccion: '', activo: true
  }));
  const inicio = Date.now();
  const r = await pedir('/proveedores/obtenerVarios', token(ADMIN_ID));
  assert.equal(r.status, 200);
  assert.equal(r.body.total, 100);
  assert.ok(Date.now() - inicio < 2000);
});

// --- Regresión T8: el alta sigue protegida ---
test('Regresión T8: cliente no puede dar de alta proveedores (403)', async () => {
  const r = await fetch(base + '/proveedores/alta', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token(CLIENTE_ID)}` },
    body: JSON.stringify({ nombreComercial: 'X', correoContacto: 'x@x.com', telefono: '1' })
  });
  assert.equal(r.status, 403);
});
