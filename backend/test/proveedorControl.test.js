const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Proveedor = require('../modelo/proveedor');
const proveedorControl = require('../control/proveedorControl');
const Producto = require('../modelo/producto');
const productoControl = require('../control/productoControl');

// Simula la respuesta de Express.
const crearRespuesta = () => {
  const res = {
    statusCode: null,
    body: null,

    status(codigo) {
      this.statusCode = codigo;
      return this;
    },

    json(datos) {
      this.body = datos;
      return this;
    }
  };

  return res;
};

const datosProveedor = {
  nombreComercial: 'Proveedor de prueba',
  correoContacto: 'pruebas@proveedor.com',
  telefono: '5512345678',
  direccion: 'Ciudad de Mexico'
};

// --------------------------------------------------
// PRUEBAS DE ALTA DE PROVEEDORES
// --------------------------------------------------

test('Proveedor: rechaza nombre comercial vacío', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  await proveedorControl.crear(
    { body: { ...datosProveedor, nombreComercial: ' ' } },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.nombreComercial);
});

test('Proveedor: rechaza correo electrónico inválido', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  await proveedorControl.crear(
    { body: { ...datosProveedor, correoContacto: 'correo-invalido' } },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.correoContacto);
});

test('Proveedor: rechaza teléfono vacío', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  await proveedorControl.crear(
    { body: { ...datosProveedor, telefono: '' } },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.telefono);
});

test('Proveedor: permite registrar dos proveedores con el mismo correo', async (t) => {
  let guardados = 0;

  // Simulamos el guardado para no escribir en MongoDB Atlas.
  t.mock.method(Proveedor.prototype, 'save', async function () {
    guardados++;
    return this;
  });

  const res1 = crearRespuesta();
  const res2 = crearRespuesta();

  await proveedorControl.crear(
    { body: datosProveedor },
    res1,
    (error) => { throw error; }
  );

  await proveedorControl.crear(
    { body: datosProveedor },
    res2,
    (error) => { throw error; }
  );

  assert.equal(res1.statusCode, 201);
  assert.equal(res2.statusCode, 201);
  assert.equal(guardados, 2);
});

// --------------------------------------------------
// PRUEBAS DE VALIDACIÓN DEL PROVEEDOR EN PRODUCTOS
// --------------------------------------------------

test('Producto: rechaza un precio enviado como texto', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: '1500',
    existencias: 5,
    proveedorId: new mongoose.Types.ObjectId().toString()
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.precio);
});

test('Producto: rechaza existencias negativas', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: -1,
    proveedorId: new mongoose.Types.ObjectId().toString()
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.existencias);
});

test('Producto: rechaza precios negativos', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: -100,
    existencias: 5,
    proveedorId: new mongoose.Types.ObjectId().toString()
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.precio);
});

test('Producto: rechaza existencias con decimales', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5.5,
    proveedorId: new mongoose.Types.ObjectId().toString()
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.existencias);
});

test('Producto: rechaza una descripción que no sea texto', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5,
    proveedorId: new mongoose.Types.ObjectId().toString(),
    descripcion: 123
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.descripcion);
});

test('Producto: rechaza una imagen que no sea texto', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5,
    proveedorId: new mongoose.Types.ObjectId().toString(),
    imagen: 123
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.imagen);
});

test('Producto: rechaza el alta cuando falta proveedorId', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.proveedorId);
});

test('Producto: rechaza un proveedorId con formato inválido', async () => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5,
    proveedorId: 'identificador-invalido'
  };

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'DATOS_INVALIDOS');
  assert.ok(errorRecibido.detalles.proveedorId);
});

test('Producto: rechaza un proveedor que no existe en la base de datos', async (t) => {
  const res = crearRespuesta();
  let errorRecibido;

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5,
    proveedorId: new mongoose.Types.ObjectId().toString()
  };

  // Simulamos la transacción para no conectarnos a Atlas.
  t.mock.method(
    mongoose.connection,
    'transaction',
    async (callback) => callback({})
  );

  // Simulamos que el proveedor no existe.
  t.mock.method(
    Proveedor,
    'findOneAndUpdate',
    async () => null
  );

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { errorRecibido = error; }
  );

  assert.equal(errorRecibido.status, 422);
  assert.equal(errorRecibido.codigo, 'PROVEEDOR_NO_EXISTE');
});

test('Proveedor: registra correctamente un proveedor válido', async (t) => {
  t.mock.method(Proveedor.prototype, 'save', async function () {
    return this;
  });

  const res = crearRespuesta();

  await proveedorControl.crear(
    { body: datosProveedor },
    res,
    (error) => { throw error; }
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.mensaje, 'Proveedor registrado correctamente.');
  assert.equal(res.body.proveedor.correoContacto, 'pruebas@proveedor.com');
});

test('Producto: registra correctamente un producto con proveedor existente', async (t) => {
  const proveedorId = new mongoose.Types.ObjectId().toString();

  const datosProducto = {
    nombre: 'Tenis de prueba',
    marca: 'Nike',
    modelo: 'Air Test',
    talla: '27',
    precio: 1500,
    existencias: 5,
    proveedorId
  };

  t.mock.method(
    mongoose.connection,
    'transaction',
    async (callback) => callback({})
  );

  t.mock.method(
    Proveedor,
    'findOneAndUpdate',
    async () => ({ _id: proveedorId })
  );

  t.mock.method(
    require('../modelo/producto').prototype,
    'save',
    async function () {
      return this;
    }
  );

  const res = crearRespuesta();

  await productoControl.crear(
    { body: datosProducto },
    res,
    (error) => { throw error; }
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.mensaje, 'Producto registrado correctamente.');
  assert.equal(res.body.producto.nombre, 'Tenis de prueba');
});

// --------------------------------------------------
// PRUEBAS DE PROTECCIÓN AL ELIMINAR PROVEEDORES
// --------------------------------------------------

test('Proveedor: impide eliminar un proveedor que tiene productos asociados', async (t) => {
  const proveedorId = new mongoose.Types.ObjectId().toString();

  // Simulamos la transacción.
  t.mock.method(
    mongoose.connection,
    'transaction',
    async (callback) => callback({})
  );

  // Simulamos que el proveedor existe.
  t.mock.method(
    Proveedor,
    'findById',
    () => ({
      select() {
        return this;
      },
      session() {
        return this;
      },
      lean: async () => ({ _id: proveedorId })
    })
  );

  // Simulamos que el proveedor tiene dos productos asociados.
  t.mock.method(
    Producto,
    'countDocuments',
    () => ({
      session: async () => 2
    })
  );

  const res = crearRespuesta();
  let errorRecibido;

  await proveedorControl.eliminar(
    { params: { id: proveedorId } },
    res,
    (error) => {
      errorRecibido = error;
    }
  );

  assert.equal(errorRecibido.status, 409);
  assert.equal(errorRecibido.codigo, 'PROVEEDOR_CON_PRODUCTOS');
  assert.equal(errorRecibido.detalles.productosAsociados, 2);
});
