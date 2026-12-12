
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jwt-simple');
const mongoose = require('mongoose');

const Usuario = require('../modelo/usuario');
const productoControl = require('../control/productoControl');
const proveedorControl = require('../control/proveedorControl');

const SECRETO_PRUEBAS = 'secreto-temporal-snk46';
const ID_CLIENTE = new mongoose.Types.ObjectId().toString();
const ID_ADMIN = new mongoose.Types.ObjectId().toString();
const ID_INEXISTENTE = new mongoose.Types.ObjectId().toString();
const ID_RECURSO = new mongoose.Types.ObjectId().toString();

const secretoOriginal = process.env.JWT_SECRET;

process.env.JWT_SECRET = SECRETO_PRUEBAS;

const { encodeToken } = require('../middleware/encodeToken');

const tokens = {
  cliente: encodeToken({ _id: ID_CLIENTE, rol: 'cliente' }),
  administrador: encodeToken({ _id: ID_ADMIN, rol: 'administrador' }),
  inexistente: encodeToken({ _id: ID_INEXISTENTE, rol: 'cliente' }),
  invalido: 'token.manipulado.incorrectamente',
  expirado: jwt.encode({
    sub: ID_CLIENTE,
    rol: 'cliente',
    iat: Math.floor(Date.now() / 1000) - 7200,
    exp: Math.floor(Date.now() / 1000) - 3600
  }, SECRETO_PRUEBAS, 'HS256')
};

let servidor;
let baseURL;

let llamadasEscritura = 0;

const respuestaControlador = (mensaje, estado = 200) => async (_req, res) => {
  res.status(estado).json({ mensaje });
};

const rutasLectura = {
  obtenerVarios: respuestaControlador('Consulta correcta'),
  obtenerUno: respuestaControlador('Consulta correcta')
};

const rutasEscritura = {
  crear: async (_req, res) => {
    llamadasEscritura++;
    res.status(201).json({ mensaje: 'Creación autorizada' });
  },
  actualizar: async (_req, res) => {
    llamadasEscritura++;
    res.status(200).json({ mensaje: 'Actualización autorizada' });
  },
  eliminar: async (_req, res) => {
    llamadasEscritura++;
    res.status(200).json({ mensaje: 'Eliminación autorizada' });
  }
};

// Simular los controladores antes de cargar las rutas.
// La autenticación y los middleware permanecen reales.
Object.assign(productoControl, rutasLectura, rutasEscritura);
Object.assign(proveedorControl, rutasLectura, rutasEscritura);

const app = require('../app');


// Simular la consulta de usuarios para no conectarse a MongoDB.
const consultaUsuario = (id) => {
  if (id === ID_CLIENTE) {
    return {
      select: async () => ({
        _id: ID_CLIENTE,
        nombre: 'Cliente de prueba',
        correo: 'cliente@prueba.com',
        rol: 'cliente',
        activo: true
      })
    };
  }

  if (id === ID_ADMIN) {
    return {
      select: async () => ({
        _id: ID_ADMIN,
        nombre: 'Administrador de prueba',
        correo: 'admin@prueba.com',
        rol: 'administrador',
        activo: true
      })
    };
  }

  return {
    select: async () => null
  };
};

const mockUsuario = Usuario.findById;

Usuario.findById = consultaUsuario;


const solicitar = async (metodo, ruta, token, cuerpo) => {
  const opciones = {
    method: metodo,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (token) {
    opciones.headers.Authorization = `Bearer ${token}`;
  }

  if (cuerpo !== undefined) {
    opciones.body = cuerpo;
  }

  const respuesta = await fetch(`${baseURL}${ruta}`, opciones);
  const body = await respuesta.json();

  return {
    status: respuesta.status,
    body
  };
};

test.before(async () => {
  servidor = await new Promise((resolve) => {
    const instancia = app.listen(0, '127.0.0.1', () => resolve(instancia));
  });

  const direccion = servidor.address();
  baseURL = `http://127.0.0.1:${direccion.port}`;
});

after(async () => {
  if (servidor) {
    await new Promise((resolve) => servidor.close(resolve));
  }

  Usuario.findById = mockUsuario;

  if (secretoOriginal === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = secretoOriginal;
  }
});

// --------------------------------------------------
// RF-08: AUTENTICACIÓN
// --------------------------------------------------

test('T35: rechaza una solicitud con JSON malformado con 400', async () => {
  const r = await solicitar(
    'POST',
    '/api/productos/alta',
    tokens.administrador,
    '{"nombre": '
  );

  assert.equal(r.status, 400);
  assert.equal(r.body.error.codigo, 'JSON_INVALIDO');
});

test('RF-08: rechaza una solicitud sin token con 401', async () => {
  const r = await solicitar('GET', '/api/productos/obtenerVarios');

  assert.equal(r.status, 401);
  assert.equal(r.body.error.codigo, 'NO_AUTORIZADO');
});

test('RF-08: rechaza un token manipulado con 401', async () => {
  const r = await solicitar('GET', '/api/productos/obtenerVarios', tokens.invalido);

  assert.equal(r.status, 401);
  assert.equal(r.body.error.codigo, 'TOKEN_INVALIDO');
});

test('RF-08: rechaza un token expirado con 401', async () => {
  const r = await solicitar('GET', '/api/productos/obtenerVarios', tokens.expirado);

  assert.equal(r.status, 401);
  assert.equal(r.body.error.codigo, 'TOKEN_EXPIRADO');
});

test('RF-08: rechaza un usuario inexistente con 401', async () => {
  const r = await solicitar('GET', '/api/productos/obtenerVarios', tokens.inexistente);

  assert.equal(r.status, 401);
  assert.equal(r.body.error.codigo, 'CUENTA_NO_EXISTE');
});

// --------------------------------------------------
// RF-09: PERMISOS DE CLIENTE
// --------------------------------------------------

test('RF-09: cliente puede consultar productos', async () => {
  const r = await solicitar('GET', '/api/productos/obtenerVarios', tokens.cliente);

  assert.equal(r.status, 200);
});

test('RF-09: cliente puede consultar un producto', async () => {
  const r = await solicitar(
    'GET',
    `/api/productos/obtenerUno/${ID_RECURSO}`,
    tokens.cliente
  );

  assert.equal(r.status, 200);
});

const operacionesProhibidas = [
  ['POST', '/api/productos/alta'],
  ['PUT', `/api/productos/actualizar/${ID_RECURSO}`],
  ['DELETE', `/api/productos/baja/${ID_RECURSO}`],
  ['POST', '/api/proveedores/alta'],
  ['GET', '/api/proveedores/obtenerVarios'],
  ['GET', `/api/proveedores/obtenerUno/${ID_RECURSO}`],
  ['PUT', `/api/proveedores/actualizar/${ID_RECURSO}`],
  ['DELETE', `/api/proveedores/baja/${ID_RECURSO}`]
];

for (const [metodo, ruta] of operacionesProhibidas) {
  test(`RF-09: cliente recibe 403 en ${metodo} ${ruta}`, async () => {
    const llamadasAntes = llamadasEscritura;

    const r = await solicitar(metodo, ruta, tokens.cliente);

    assert.equal(r.status, 403);
    assert.equal(r.body.error.codigo, 'PROHIBIDO');
    assert.equal(llamadasEscritura, llamadasAntes);
  });
}

// --------------------------------------------------
// RF-30: OPERACIONES AUTORIZADAS
// --------------------------------------------------

const operacionesAdministrador = [
  ['POST', '/api/productos/alta', 201],
  ['PUT', `/api/productos/actualizar/${ID_RECURSO}`, 200],
  ['DELETE', `/api/productos/baja/${ID_RECURSO}`, 200],
  ['POST', '/api/proveedores/alta', 201],
  ['GET', '/api/proveedores/obtenerVarios', 200],
  ['GET', `/api/proveedores/obtenerUno/${ID_RECURSO}`, 200],
  ['PUT', `/api/proveedores/actualizar/${ID_RECURSO}`, 200],
  ['DELETE', `/api/proveedores/baja/${ID_RECURSO}`, 200]
];

for (const [metodo, ruta, estadoEsperado] of operacionesAdministrador) {
  test(`RF-30: administrador autorizado en ${metodo} ${ruta}`, async () => {
    const r = await solicitar(metodo, ruta, tokens.administrador);

    assert.equal(r.status, estadoEsperado);
  });
}

test('RF-30: administrador puede consultar productos', async () => {
  const r = await solicitar(
    'GET',
    '/api/productos/obtenerVarios',
    tokens.administrador
  );

  assert.equal(r.status, 200);
});
