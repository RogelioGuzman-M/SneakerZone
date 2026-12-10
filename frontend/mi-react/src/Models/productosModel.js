
import { apiRequest } from '../data/api';

// Obtener los productos del catálogo
const obtenerProductos = async (buscar = '') => {
  const parametro = buscar.trim()
    ? `?buscar=${encodeURIComponent(buscar.trim())}`
    : '';

  const respuesta = await apiRequest(
    `/productos/obtenerVarios${parametro}`
  );

  return respuesta.productos || [];
};

export {
  obtenerProductos
};
