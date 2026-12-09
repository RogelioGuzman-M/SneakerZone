
const guardarSesion = (datos) => {
  sessionStorage.setItem('token', datos.token);
  sessionStorage.setItem('usuario', JSON.stringify(datos.usuario));
};

const obtenerToken = () => {
  return sessionStorage.getItem('token');
};

const obtenerUsuario = () => {
  const usuario = sessionStorage.getItem('usuario');

  if (!usuario) {
    return null;
  }

  try {
    return JSON.parse(usuario);
  } catch {
    return null;
  }
};

const haySesion = () => {
  return obtenerToken() !== null;
};

const cerrarSesion = () => {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('usuario');
};

export {
  guardarSesion,
  obtenerToken,
  obtenerUsuario,
  haySesion,
  cerrarSesion
};
