
import { apiRequest } from '../data/api';

// Tiempo de duración de la caché: 60 segundos
const TIEMPO_CACHE = 60000;

const cacheProductos = new Map();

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

const guardarEnCache = (clave, datos) => {
  cacheProductos.set(clave, {
    datos,
    fecha: Date.now()
  });
};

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

const crearProducto = async (producto) => {
  const respuesta = await apiRequest('/productos/alta', {
    method: 'POST',
    body: JSON.stringify(producto)
  });

  limpiarCacheProductos();

  return respuesta;
};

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

// Subir imagen del producto
const subirImagenProducto = async (id, archivo) => {
  if (!id || !archivo) {
    throw new Error('Debes seleccionar un producto y una imagen.');
  }

  const formulario = new FormData();
  formulario.append('imagen', archivo);

  const respuesta = await apiRequest(
    `/productos/subirImagen/${encodeURIComponent(id)}`,
    {
      method: 'POST',
      body: formulario
    }
  );

  limpiarCacheProductos();

  return respuesta;
};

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

const limpiarCacheProductos = () => {
  cacheProductos.clear();
};

export {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  subirImagenProducto,
  eliminarProducto,
  limpiarCacheProductos
};
