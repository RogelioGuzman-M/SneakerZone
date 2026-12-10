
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

  // Comprobar si los datos ya expiraron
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

// Obtener todos los productos del catálogo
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

// Limpiar la caché de productos
const limpiarCacheProductos = () => {
  cacheProductos.clear();
};

export {
  obtenerProductos,
  obtenerProductoPorId,
  limpiarCacheProductos
};
