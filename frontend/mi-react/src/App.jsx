
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from 'react-router-dom';

import Login from './components/Login';

import {
  haySesion,
  obtenerUsuario,
  cerrarSesion
} from './data/sesion';

// Protección de las páginas privadas
function RutaProtegida({ children, rol }) {
  if (!haySesion()) {
    return <Navigate to="/login" replace />;
  }

  const usuario = obtenerUsuario();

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
}

// Pantalla provisional del catálogo
function Catalogo() {
  const navigate = useNavigate();
  const usuario = obtenerUsuario();

  const salir = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">SneakerZone</h2>

        <button className="btn btn-outline-danger" onClick={salir}>
          Cerrar sesión
        </button>
      </div>

      <div className="card shadow p-4">
        <h3>Bienvenido a SneakerZone</h3>

        <p className="mb-1">
          Has iniciado sesión correctamente.
        </p>

        <p>
          Usuario: <strong>{usuario?.nombre}</strong>
        </p>

        <p>
          Rol: <strong>{usuario?.rol}</strong>
        </p>

        <p className="text-muted mb-0">
          Aquí conectaremos el catálogo de productos.
        </p>
      </div>
    </div>
  );
}

// Panel administrativo provisional
function PanelAdministrador() {
  const navigate = useNavigate();
  const usuario = obtenerUsuario();

  const salir = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">SneakerZone | Administración</h2>

        <button className="btn btn-outline-danger" onClick={salir}>
          Cerrar sesión
        </button>
      </div>

      <div className="card shadow p-4">
        <h3>Bienvenido, administrador</h3>

        <p>
          Usuario: <strong>{usuario?.nombre}</strong>
        </p>

        <p>
          Rol: <strong>{usuario?.rol}</strong>
        </p>

        <p className="text-muted mb-0">
          Aquí conectaremos la administración de proveedores y productos.
        </p>
      </div>
    </div>
  );
}

// Rutas principales
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={
            haySesion()
              ? <Navigate
                  to={
                    obtenerUsuario()?.rol === 'administrador'
                      ? '/admin/proveedores'
                      : '/catalogo'
                  }
                  replace
                />
              : <Login />
          }
        />

        <Route
          path="/catalogo"
          element={
            <RutaProtegida rol="cliente">
              <Catalogo />
            </RutaProtegida>
          }
        />

        <Route
          path="/admin/proveedores"
          element={
            <RutaProtegida rol="administrador">
              <PanelAdministrador />
            </RutaProtegida>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
