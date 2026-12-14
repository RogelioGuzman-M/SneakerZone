
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerProductos } from '../Models/productosModel';
import { obtenerUsuario, cerrarSesion } from '../data/sesion';
import './Catalogo.css';

function Catalogo() {
  const URL_BACKEND = 'http://localhost:3000';
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const usuario = obtenerUsuario();

  const cargarProductos = async (texto = '') => {
    try {
      setCargando(true);
      setError('');

      const resultado = await obtenerProductos(texto);
      setProductos(resultado);
    } catch (err) {
      setError(err.message || 'No fue posible cargar los productos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const buscarProductos = (e) => {
    e.preventDefault();
    cargarProductos(buscar);
  };

  const mostrarPrecio = (precio) => {
    return Number(precio).toLocaleString('es-MX', {
      style: 'currency',
      currency: 'MXN'
    });
  };

  const cerrar = () => {
    cerrarSesion();
    window.location.href = '/login';
  };

  
return (
  <div className="catalogo-page">
    {/* ENCABEZADO */}
    <header className="catalogo-header">
      <div className="container d-flex justify-content-between align-items-center">
        <div>
          <h1 className="catalogo-logo">
            Sneaker<span>Zone.</span>
          </h1>
          <p className="catalogo-bienvenida">
            Bienvenido, {usuario?.nombre || 'Cliente'}
          </p>
        </div>

        <button type="button" className="catalogo-btn-salir" onClick={cerrar}>
          Cerrar sesión
        </button>
      </div>
    </header>

    <main className="container">
      {/* PRESENTACIÓN */}
      <section className="catalogo-presentacion">
        <span className="catalogo-etiqueta">ESTILO Y PERSONALIDAD</span>
        <h2 className="catalogo-titulo">Nuestro catálogo</h2>
        <p className="catalogo-descripcion">
          Encuentra el par perfecto para tu estilo.
        </p>
      </section>
            {/* OPCIONES EXCLUSIVAS DEL ADMINISTRADOR */}
      {usuario?.rol === 'administrador' && (
        <div className="d-flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => navigate('/admin/productos')}
          >
            Ir a productos
          </button>

          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={() => navigate('/admin/proveedores')}
          >
            Ir a proveedores
          </button>
        </div>
      )}

      {/* BUSCADOR */}
      <form onSubmit={buscarProductos} className="catalogo-buscador">
        <label className="visually-hidden" htmlFor="buscarProductos">
          Buscar productos
        </label>
        <div className="input-group">
          <input
            id="buscarProductos"
            type="text"
            className="form-control"
            placeholder="Buscar por nombre o marca..."
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
          <button className="btn" type="submit">
            Buscar
          </button>
        </div>
      </form>

      {/* CARGANDO */}
      {cargando && (
        <div className="text-center py-5">
          <div className="spinner-border text-dark" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="mt-3 text-muted">Cargando catálogo...</p>
        </div>
      )}

      {/* ERROR */}
      {!cargando && error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* CATÁLOGO VACÍO */}
      {!cargando && !error && productos.length === 0 && (
        <div className="catalogo-mensaje" role="status">
          No se encontraron productos.
        </div>
      )}

      {/* PRODUCTOS */}
      {!cargando && !error && productos.length > 0 && (
        <div className="row g-4 pb-5">
          {productos.map((producto) => (
            <div className="col-12 col-sm-6 col-lg-4" key={producto._id}>
              <article className="catalogo-card">
                <div className="catalogo-imagen-contenedor">
                  {producto.imagen ? (
                    <img
                      src={`${URL_BACKEND}/${producto.imagen.replace(/^\/+/, '')}`}
                      className="catalogo-imagen"
                      alt={producto.nombre}
                    />
                  ) : (
                    <span className="catalogo-sin-imagen">
                      Sin imagen disponible
                    </span>
                  )}
                </div>

                <div className="catalogo-card-body">
                  <p className="catalogo-marca">
                    {producto.marca} · {producto.modelo}
                  </p>

                  <h3 className="catalogo-producto-nombre">
                    {producto.nombre}
                  </h3>

                  <div>
                    <span className="catalogo-detalle">
                      Talla: {producto.talla}
                    </span>
                    <span className="catalogo-detalle">
                      Existencias: {producto.existencias}
                    </span>
                  </div>

                  <p className="catalogo-precio">
                    {mostrarPrecio(producto.precio)}
                  </p>

                  {producto.descripcion && (
  <p className="catalogo-descripcion-producto">
    {producto.descripcion}
  </p>
)}

<button
  type="button"
  className="catalogo-btn-detalle"
  onClick={() => navigate(`/catalogo/${producto._id}`)}
>
  Ver detalle
</button>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}
    </main>
  </div>
);

}

export default Catalogo;
