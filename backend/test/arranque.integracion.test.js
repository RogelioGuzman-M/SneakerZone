// T38 / SNK-53: ejecutar app.js como proceso real contra una base aislada.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const net = require('node:net');
const path = require('node:path');
const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });

test('T38: app.js conecta con Atlas y atiende HTTP sin usar la base de la aplicación', {
  skip: process.env.RUN_ARRANQUE_TESTS !== '1', timeout: 60000
}, async (t) => {
  const uri = process.env.MONGODB_TEST_URI || process.env.MONGODB_ATLAS_URI || process.env.MONGODB_URI;
  assert.ok(uri, 'Configura una conexión MongoDB para la prueba.');
  const dbName = `snk_t38_${Date.now().toString(36)}_${randomBytes(6).toString('hex')}`;
  const coincidencia = uri.match(/^(mongodb(?:\+srv)?:\/\/[^/]+)(?:\/[^?]*)?(\?.*)?$/);
  assert.ok(coincidencia, 'La URI debe tener un formato MongoDB válido.');
  // En URI normales se conserva la base original de autenticación.
  // En SRV se respetan también las opciones de autenticación recibidas por DNS.
  const query = new URLSearchParams((coincidencia[2] || '').slice(1));
  if (!query.has('authSource') && uri.startsWith('mongodb://')) {
    const baseOriginal = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/)?.[1];
    query.set('authSource', baseOriginal || 'admin');
  }
  const temporal = `${coincidencia[1]}/${dbName}${query.size ? `?${query.toString()}` : ''}`;
  let proceso;
  let conectada = false;
  t.after(async () => {
    try {
      if (proceso && proceso.exitCode === null && proceso.signalCode === null) {
        const terminado = new Promise(resolve => proceso.once('exit', resolve));
        proceso.kill();
        await terminado;
      }
      if (conectada) {
        assert.match(dbName, /^snk_t38_[a-z0-9]+_[a-f0-9]{12}$/);
        assert.equal(mongoose.connection.name, dbName);
        assert.equal(mongoose.connection.db.databaseName, dbName);
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });

  // Conexión de control para poder limpiar también un arranque fallido.
  try { await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 }); }
  catch { throw new Error('No se pudo abrir la conexión aislada para T38.'); }
  conectada = true;
  const reserva = net.createServer();
  await new Promise((resolve, reject) => {
    reserva.once('error', reject);
    reserva.listen(0, '127.0.0.1', resolve);
  });
  const port = reserva.address().port;
  await new Promise(resolve => reserva.close(resolve));
  proceso = spawn(process.execPath, ['app.js'], {
    cwd: path.resolve(__dirname, '..'), windowsHide: true,
    env: { ...process.env, PORT: String(port), MONGODB_ATLAS_URI: temporal,
      MONGODB_URI: '', JWT_SECRET: randomBytes(32).toString('hex') },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  // No imprimir stdout/stderr del proceso: un error de conexión podría incluir datos privados.
  proceso.stderr.resume();
  await new Promise((resolve, reject) => {
    let salida = '';
    const timer = setTimeout(() => reject(new Error('El backend no inició dentro del tiempo esperado.')), 25000);
    proceso.once('error', () => { clearTimeout(timer); reject(new Error('No se pudo iniciar node app.js.')); });
    proceso.once('exit', () => { clearTimeout(timer); reject(new Error('El backend terminó antes de estar disponible.')); });
    proceso.stdout.on('data', data => {
      salida += data.toString();
      if (salida.includes(`Servidor SneakerZone en puerto ${port}`)) {
        clearTimeout(timer); resolve();
      }
    });
  });
  const base = `http://127.0.0.1:${port}`;
  for (const ruta of ['/api/productos/obtenerVarios', '/api/proveedores/obtenerVarios']) {
    const respuesta = await fetch(`${base}${ruta}`, { signal: AbortSignal.timeout(5000) });
    assert.equal(respuesta.status, 401);
    assert.ok((await respuesta.json()).error.codigo);
  }
  const inexistente = await fetch(`${base}/api/ruta-inexistente-t38`, { signal: AbortSignal.timeout(5000) });
  assert.equal(inexistente.status, 404);
  assert.equal((await inexistente.json()).error.codigo, 'RUTA_NO_ENCONTRADA');
  const colecciones = (await mongoose.connection.db.listCollections().toArray()).map(c => c.name);
  for (const nombre of ['usuarios', 'proveedores', 'productos']) assert.ok(colecciones.includes(nombre));
});
