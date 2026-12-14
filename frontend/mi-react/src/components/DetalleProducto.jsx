
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { obtenerProductoPorId } from '../Models/productosModel';
import './DetalleProducto.css';
const URL_BACKEND = 'http://localhost:3000';
function DetalleProducto() {
  
  const { id } = useParams();
  const navigate = useNavigate();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    const cargarProducto = async () => {
      try {
        setCargando(true);
        setError('');

        const datos = await obtenerProductoPorId(id);

        if (activo) {
          setProducto(datos);
        }
      } catch (err) {
        if (activo) {
          setError(err.message || 'No fue posible consultar el producto.');
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarProducto();

    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) {
    return (
      <main className="detalle-contenedor" role="status" aria-live="polite">
        <p className="detalle-mensaje">Cargando información del producto...</p>
      </main>
    );
  }

  if (error || !producto) {
    return (
      <main className="detalle-contenedor">
        <button
          type="button"
          className="detalle-volver"
          onClick={() => navigate('/catalogo')}
        >
          Volver al catálogo
        </button>

        <div className="detalle-error" role="alert">
          {error || 'Producto no encontrado.'}
        </div>
      </main>
    );
  }

  return (
    <main className="detalle-contenedor">
      <button
        type="button"
        className="detalle-volver"
        onClick={() => navigate('/catalogo')}
      >
        ← Volver al catálogo
      </button>

      <section className="detalle-tarjeta">
        <div className="detalle-imagen">
          {producto.imagen ? (
  <img
    src={`${URL_BACKEND}/${producto.imagen.replace(/^\/+/, '')}`}
    alt={`${producto.marca} ${producto.modelo}`}
    onError={(e) => {
      e.currentTarget.style.display = 'none';
    }}
  />
) : (
  <div className="detalle-sin-imagen">
    Imagen no disponible
  </div>
)}
        </div>

        <div className="detalle-informacion">
          <p className="detalle-marca">{producto.marca}</p>

          <h1>{producto.nombre}</h1>

          <h2>{producto.modelo}</h2>

          <p className="detalle-precio">
            ${Number(producto.precio).toLocaleString('es-MX')}
          </p>

          <div className="detalle-datos">
            <p>
              <strong>Talla:</strong> {producto.talla}
            </p>

            <p>
              <strong>Existencias:</strong> {producto.existencias}
            </p>

            <p>
              <strong>Proveedor:</strong>{' '}
              {producto.proveedorId?.nombreComercial || 'Sin proveedor disponible'}
            </p>
          </div>

          <div className="detalle-descripcion">
            <h3>Descripción</h3>
            <p>
              {producto.descripcion || 'No hay descripción disponible.'}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DetalleProducto;
