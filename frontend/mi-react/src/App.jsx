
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

// Rutas principales de SneakerZone
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Ruta principal */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        {/* Ruta pública: únicamente Login */}
        <Route
          path="/login"
          element={<RutaLogin />}
        />

        {/* Rutas para clientes autenticados */}
        <Route
          path="/catalogo"
          element={
            <RutaProtegida rol="cliente">
              <Catalogo />
            </RutaProtegida>
          }
        />

        <Route
          path="/catalogo/:id"
          element={
            <RutaProtegida rol="cliente">
              <DetalleProducto />
            </RutaProtegida>
          }
        />

        {/* Rutas exclusivas para administradores */}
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

        {/* Cualquier ruta inexistente regresa al Login */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
