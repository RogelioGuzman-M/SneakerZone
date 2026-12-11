
import { apiRequest } from '../data/api';

// Tiempo de duración de la caché: 60 segundos
const TIEMPO_CACHE = 60000;

// Caché temporal de proveedores
let cacheProveedores = null;
let fechaCache = 0;

// Obtener todos los proveedores
const obtenerProveedores = async () => {
  const cacheValida =
    cacheProveedores !== null &&
    Date.now() - fechaCache < TIEMPO_CACHE;

  if (cacheValida) {
    return cacheProveedores;
  }

  const respuesta = await apiRequest(
    '/proveedores/obtenerVarios'
  );

  const proveedores = respuesta.proveedores || [];

  cacheProveedores = proveedores;
  fechaCache = Date.now();

  return proveedores;
};

// Registrar un proveedor
const crearProveedor = async (proveedor) => {
  const respuesta = await apiRequest('/proveedores/alta', {
    method: 'POST',
    body: JSON.stringify(proveedor)
  });

  limpiarCacheProveedores();

  return respuesta;
};

// Actualizar un proveedor
const actualizarProveedor = async (id, proveedor) => {
  const respuesta = await apiRequest(
    `/proveedores/actualizar/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(proveedor)
    }
  );

  limpiarCacheProveedores();

  return respuesta;
};

// Eliminar un proveedor
const eliminarProveedor = async (id) => {
  const respuesta = await apiRequest(
    `/proveedores/baja/${encodeURIComponent(id)}`,
    {
      method: 'DELETE'
    }
  );

  limpiarCacheProveedores();

  return respuesta;
};

// Invalidar la caché de proveedores
const limpiarCacheProveedores = () => {
  cacheProveedores = null;
  fechaCache = 0;
};

export {
  obtenerProveedores,
  crearProveedor,
  actualizarProveedor,
  eliminarProveedor,
  limpiarCacheProveedores
};
