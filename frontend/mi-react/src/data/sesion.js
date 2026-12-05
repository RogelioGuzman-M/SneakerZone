
let token = null;
let usuario = null;

// Guardar los datos recibidos al iniciar sesión
export const guardarSesion = (datos) => {
  token = datos.token;
  usuario = datos.usuario;
};

// Obtener el token para las peticiones
export const obtenerToken = () => {
  return token;
};

// Obtener los datos del usuario
export const obtenerUsuario = () => {
  return usuario;
};

// Comprobar si existe una sesión
export const haySesion = () => {
  return token !== null;
};

// Cerrar sesión y borrar los datos
export const cerrarSesion = () => {
  token = null;
  usuario = null;
};
