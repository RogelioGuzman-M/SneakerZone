
import { obtenerToken, cerrarSesion } from './sesion';

const API_BASE = '/api';

export const apiRequest = async (ruta, opciones = {}) => {
  const token = obtenerToken();

  // Preparar las cabeceras
  const headers = new Headers(opciones.headers || {});

  // Agregar el tipo de contenido
  if (opciones.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Agregar el token cuando exista una sesión
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Realizar la petición
  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    ...opciones,
    headers
  });

  // Leer la respuesta del servidor
  const tipoContenido = respuesta.headers.get('content-type');

  let datos = null;

  if (tipoContenido && tipoContenido.includes('application/json')) {
    datos = await respuesta.json();
  } else {
    datos = await respuesta.text();
  }

  // Manejar errores HTTP
  if (!respuesta.ok) {
    // Token inválido o sesión vencida
    if (respuesta.status === 401) {
      cerrarSesion();
    }

    // Acceso no autorizado por permisos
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
