
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Login from './components/Login';
import Catalogo from './components/Catalogo';
import DetalleProducto from './components/DetalleProducto';
import RutaProtegida from './components/RutaProtegida';
import AdminProveedores from './components/AdminProveedores';
import AdminProductos from './components/AdminProductos';

import {
  haySesion,
  obtenerUsuario
} from './data/sesion';

// Controlar el acceso a la pantalla de inicio de sesión
function RutaLogin() {
  if (haySesion()) {
    return (
      <Navigate
        to={
          obtenerUsuario()?.rol === 'administrador'
            ? '/admin/proveedores'
            : '/catalogo'
        }
        replace
      />
    );
  }

  return <Login />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Inicio de sesión */}
        <Route path="/login" element={<RutaLogin />} />

        {/* Catálogo: clientes y administradores */}
        <Route
          path="/catalogo"
          element={
            <RutaProtegida>
              <Catalogo />
            </RutaProtegida>
          }
        />

        {/* Detalle: clientes y administradores */}
        <Route
          path="/catalogo/:id"
          element={
            <RutaProtegida>
              <DetalleProducto />
            </RutaProtegida>
          }
        />

        {/* Administración exclusiva */}
        <Route
          path="/admin/proveedores"
          element={
            <RutaProtegida rol="administrador">
              <AdminProveedores />
            </RutaProtegida>
          }
        />

        <Route
          path="/admin/productos"
          element={
            <RutaProtegida rol="administrador">
              <AdminProductos />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
