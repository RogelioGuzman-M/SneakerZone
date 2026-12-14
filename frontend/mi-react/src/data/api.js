
import { obtenerToken, cerrarSesion } from './sesion';

const API_BASE = '/api';

export const apiRequest = async (ruta, opciones = {}) => {
  const token = obtenerToken();

  const headers = new Headers(opciones.headers || {});
  const esFormData =
    typeof FormData !== 'undefined' && opciones.body instanceof FormData;

  // Solo establecer JSON cuando el cuerpo no sea FormData.
  if (opciones.body && !esFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Agregar el token cuando exista una sesión.
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    ...opciones,
    headers
  });

  const tipoContenido = respuesta.headers.get('content-type');
  let datos = null;

  if (tipoContenido && tipoContenido.includes('application/json')) {
    datos = await respuesta.json();
  } else {
    datos = await respuesta.text();
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401) {
      cerrarSesion();
    }

    const mensaje =
      datos?.error?.mensaje ||
      datos?.mensaje ||
      datos?.error ||
      `Error ${respuesta.status}: ${respuesta.statusText}`;

    const error = new Error(mensaje);
    error.status = respuesta.status;
    error.datos = datos;

    throw error;
  }

  return datos;
};
