
import { apiRequest } from '../data/api';

// Tiempo de duración de la caché: 60 segundos
const TIEMPO_CACHE = 60000;

// Caché temporal de productos
const cacheProductos = new Map();

// Obtener datos de la caché
const obtenerDeCache = (clave) => {
  const registro = cacheProductos.get(clave);

  if (!registro) {
    return null;
  }

  if (Date.now() - registro.fecha >= TIEMPO_CACHE) {
    cacheProductos.delete(clave);
    return null;
  }

  return registro.datos;
};

// Guardar datos en la caché
const guardarEnCache = (clave, datos) => {
  cacheProductos.set(clave, {
    datos,
    fecha: Date.now()
  });
};

// Obtener productos del catálogo o administración
const obtenerProductos = async (buscar = '') => {
  const texto = buscar.trim();
  const clave = `productos:${texto.toLowerCase()}`;

  const almacenado = obtenerDeCache(clave);

  if (almacenado !== null) {
    return almacenado;
  }

  const parametro = texto
    ? `?buscar=${encodeURIComponent(texto)}`
    : '';

  const respuesta = await apiRequest(
    `/productos/obtenerVarios${parametro}`
  );

  const productos = respuesta.productos || [];

  guardarEnCache(clave, productos);

  return productos;
};

// Obtener un producto por su identificador
const obtenerProductoPorId = async (id) => {
  if (!id) {
    throw new Error('No se proporcionó el identificador del producto.');
  }

  const clave = `producto:${id}`;
  const almacenado = obtenerDeCache(clave);

  if (almacenado !== null) {
    return almacenado;
  }

  const respuesta = await apiRequest(
    `/productos/obtenerUno/${encodeURIComponent(id)}`
  );

  if (!respuesta.producto) {
    throw new Error('No se encontró la información del producto.');
  }

  guardarEnCache(clave, respuesta.producto);

  return respuesta.producto;
};

// Registrar un producto
const crearProducto = async (producto) => {
  const respuesta = await apiRequest('/productos/alta', {
    method: 'POST',
    body: JSON.stringify(producto)
  });

  limpiarCacheProductos();

  return respuesta;
};

// Actualizar un producto
const actualizarProducto = async (id, producto) => {
  const respuesta = await apiRequest(
    `/productos/actualizar/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(producto)
    }
  );

  limpiarCacheProductos();

  return respuesta;
};

// Eliminar un producto
const eliminarProducto = async (id) => {
  const respuesta = await apiRequest(
    `/productos/baja/${encodeURIComponent(id)}`,
    {
      method: 'DELETE'
    }
  );

  limpiarCacheProductos();

  return respuesta;
};

// Limpiar la caché de productos
const limpiarCacheProductos = () => {
  cacheProductos.clear();
};

export {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  limpiarCacheProductos
};
