
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams
} from 'react-router-dom';

import Login from './components/Login';
import RutaProtegida from './components/RutaProtegida';

import {
  haySesion,
  obtenerUsuario,
  cerrarSesion
} from './data/sesion';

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

// Pantalla provisional del detalle de un producto
function DetalleProducto() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div className="container py-5">
      <button
        className="btn btn-outline-secondary mb-3"
        onClick={() => navigate('/catalogo')}
      >
        Volver al catálogo
      </button>

      <div className="card shadow p-4">
        <h3>Detalle del producto</h3>
        <p>Identificador del producto: {id}</p>
        <p className="text-muted mb-0">
          Aquí conectaremos la información del producto.
        </p>
      </div>
    </div>
  );
}

// Pantalla provisional de administración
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
          element={
            haySesion()
              ? (
                <Navigate
                  to={
                    obtenerUsuario()?.rol === 'administrador'
                      ? '/admin/proveedores'
                      : '/catalogo'
                  }
                  replace
                />
              )
              : <Login />
          }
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
              <PanelAdministrador />
            </RutaProtegida>
          }
        />

        <Route
          path="/admin/productos"
          element={
            <RutaProtegida rol="administrador">
              <PanelAdministrador />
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
