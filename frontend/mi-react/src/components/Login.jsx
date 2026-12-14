
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../data/api';
import { guardarSesion } from '../data/sesion';

const Login = () => {
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const iniciarSesion = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const datos = await apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({ correo, password })
      });

      guardarSesion(datos);

      if (datos.usuario.rol === 'administrador') {
        navigate('/admin/proveedores', { replace: true });
      } else {
        navigate('/catalogo', { replace: true });
      }
    } catch (error) {
      setError(error.message || 'No fue posible iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-container">

        {/* Panel de presentación */}
        <section className="login-banner">

          <div className="login-brand">
            <span className="brand-icon" aria-hidden="true">S</span>
            <span>SNEAKER<span>ZONE</span></span>
          </div>

          <div className="banner-content">
            <h1>
              Encuentra tu estilo.
              <span>Marca tu camino.</span>
            </h1>

            <p>
              Descubre nuestro catálogo de tenis deportivos
              y casuales. Encuentra el estilo que va contigo.
            </p>

            <div className="sneaker-image">
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85"
                alt="Tenis deportivo"
              />
            </div>
          </div>

          <div className="banner-benefits">
            <div className="benefit">
              <span aria-hidden="true">↗</span>
              <p>Explora<br />nuestro catálogo</p>
            </div>

            <div className="benefit">
              <span aria-hidden="true">✓</span>
              <p>Acceso<br />seguro</p>
            </div>

            <div className="benefit">
              <span aria-hidden="true">◎</span>
              <p>Encuentra<br />tu estilo</p>
            </div>
          </div>

        </section>

        {/* Formulario de inicio de sesión */}
        <section className="login-form-section">

          <div className="login-card">

            <div className="form-heading">
              <span className="form-tag">BIENVENIDO A SNEAKERZONE</span>
              <h2>¡Hola de nuevo!</h2>
              <p>Ingresa tus datos para acceder a tu cuenta.</p>
            </div>

            <form className="login-form" onSubmit={iniciarSesion} autoComplete="off">

              <div className="mb-4">
                <label htmlFor="correo" className="form-label">
                  Correo electrónico
                </label>

                <div className="input-container">
                  <span className="input-icon" aria-hidden="true">✉</span>

                  <input
                    type="email"
                    id="correo"
                    className="form-control"
                    placeholder="ejemplo@correo.com"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="password" className="form-label">
                  Contraseña
                </label>

                <div className="input-container">
                  <span className="input-icon" aria-hidden="true">▣</span>

                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    id="password"
                    className="form-control"
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    aria-label={
                      mostrarPassword
                        ? 'Ocultar contraseña'
                        : 'Mostrar contraseña'
                    }
                  >
                    {mostrarPassword ? 'Ocultar' : 'Ver'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-sneakerzone w-100"
                disabled={cargando}
              >
                {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                {!cargando && <span> →</span>}
              </button>

            </form>

            <div className="login-divider">
              <span></span>
              <p>SNEAKERZONE</p>
              <span></span>
            </div>

            <div className="login-footer">
              <h3>Más que tenis.</h3>
              <p>Es tu estilo.</p>
              <span className="footer-line"></span>
            </div>

          </div>

          <p className="security-message">
            Acceso seguro para usuarios registrados.
          </p>

        </section>

      </div>
    </main>
  );
};

export default Login;
