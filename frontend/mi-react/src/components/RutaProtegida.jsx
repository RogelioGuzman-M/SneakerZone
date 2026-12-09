
import { Navigate } from 'react-router-dom';

import {
  haySesion,
  obtenerUsuario
} from '../data/sesion';

// Componente para proteger las rutas según la sesión y el rol
const RutaProtegida = ({ children, rol }) => {
  // Si no existe una sesión, regresar al Login
  if (!haySesion()) {
    return <Navigate to="/login" replace />;
  }

  const usuario = obtenerUsuario();

  // Si el usuario no tiene el rol requerido, redirigirlo
  if (rol && usuario?.rol !== rol) {
    return (
      <Navigate
        to={
          usuario?.rol === 'administrador'
            ? '/admin/proveedores'
            : '/catalogo'
        }
        replace
      />
    );
  }

  return children;
};

export default RutaProtegida;
