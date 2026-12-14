
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  subirImagenProducto,
  eliminarProducto
} from '../Models/productosModel';

import desplazarTablaConTeclado from '../utils/desplazamientoTabla';
import { obtenerProveedores } from '../Models/proveedoresModel';
import { obtenerUsuario, cerrarSesion } from '../data/sesion';

import './AdminProveedores.css';

const formularioInicial = {
  nombre: '',
  marca: '',
  modelo: '',
  talla: '',
  precio: '',
  existencias: '',
  proveedorId: '',
  descripcion: '',
  imagen: ''
};

function AdminProductos() {
  const navigate = useNavigate();
  const usuario = obtenerUsuario();

  const [productos, setProductos] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  const [formulario, setFormulario] = useState(formularioInicial);
  const [productoEditando, setProductoEditando] = useState(null);
  const [imagenSeleccionada, setImagenSeleccionada] = useState(null);

  const [busqueda, setBusqueda] = useState('');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Cargar productos y proveedores
  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const [listaProductos, listaProveedores] = await Promise.all([
        obtenerProductos(),
        obtenerProveedores()
      ]);

      setProductos(listaProductos);
      setProveedores(listaProveedores);
    } catch (err) {
      setError(err.message || 'No fue posible cargar la información.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Actualizar los campos del formulario
  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  };

  // Limpiar formulario
  const limpiarFormulario = () => {
  setFormulario(formularioInicial);
  setProductoEditando(null);
  setImagenSeleccionada(null);
};

  // Registrar o actualizar producto
  const guardarProducto = async (e) => {
  e.preventDefault();

  try {
    setGuardando(true);
    setError('');
    setMensaje('');

    if (!formulario.proveedorId) {
      setError('Debes seleccionar un proveedor.');
      return;
    }

    const datosProducto = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      marca: formulario.marca.trim(),
      modelo: formulario.modelo.trim(),
      talla: formulario.talla.trim(),
      precio: Number(formulario.precio),
      existencias: Number(formulario.existencias),
      descripcion: formulario.descripcion.trim()
    };

    // La imagen se sube mediante FormData, no como texto.
    delete datosProducto.imagen;

    if (
      !Number.isFinite(datosProducto.precio) ||
      datosProducto.precio < 0
    ) {
      setError('El precio debe ser un número válido mayor o igual a cero.');
      return;
    }

    if (
      !Number.isSafeInteger(datosProducto.existencias) ||
      datosProducto.existencias < 0
    ) {
      setError('Las existencias deben ser un número entero mayor o igual a cero.');
      return;
    }

    let productoGuardado;

    if (productoEditando) {
      const respuesta = await actualizarProducto(
        productoEditando,
        datosProducto
      );

      productoGuardado = respuesta.producto;
    } else {
      const respuesta = await crearProducto(datosProducto);

      productoGuardado = respuesta.producto;
    }

    // Subir imagen únicamente si se seleccionó un archivo.
    if (imagenSeleccionada) {
      await subirImagenProducto(
        productoGuardado._id,
        imagenSeleccionada
      );
    }

    setMensaje(
      productoEditando
        ? 'Producto actualizado correctamente.'
        : 'Producto registrado correctamente.'
    );

    limpiarFormulario();
    await cargarDatos();

  } catch (err) {
    setError(err.message || 'No fue posible guardar el producto.');
  } finally {
    setGuardando(false);
  }
};

  // Preparar producto para edición
  const editarProducto = (producto) => {
    setProductoEditando(producto._id);
    setImagenSeleccionada(null);

    setFormulario({
      nombre: producto.nombre || '',
      marca: producto.marca || '',
      modelo: producto.modelo || '',
      talla: producto.talla || '',
      precio: String(producto.precio ?? ''),
      existencias: String(producto.existencias ?? ''),
      proveedorId: producto.proveedorId?._id || producto.proveedorId || '',
      descripcion: producto.descripcion || '',
      
    });

    setError('');
    setMensaje('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Eliminar producto
  const borrarProducto = async (producto) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar el producto "${producto.nombre}"?`
    );

    if (!confirmar) {
      return;
    }

    try {
      setEliminandoId(producto._id);
      setError('');
      setMensaje('');

      await eliminarProducto(producto._id);

      setMensaje('Producto eliminado correctamente.');

      if (productoEditando === producto._id) {
        limpiarFormulario();
      }

      await cargarDatos();
    } catch (err) {
      setError(err.message || 'No fue posible eliminar el producto.');
    } finally {
      setEliminandoId(null);
    }
  };

  // Cerrar sesión
  const salir = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  // Filtrar productos por nombre, marca o modelo
  const productosFiltrados = productos.filter((producto) => {
    const texto = busqueda.toLowerCase().trim();

    return (
      producto.nombre?.toLowerCase().includes(texto) ||
      producto.marca?.toLowerCase().includes(texto) ||
      producto.modelo?.toLowerCase().includes(texto)
    );
  });

  return (
    <div className="admin-proveedores-page">

      <header className="admin-header">
        <div className="container d-flex justify-content-between align-items-center gap-3">
          <div>
            <h1 className="admin-logo">
              Sneaker<span>Zone.</span>
            </h1>

            <p className="admin-bienvenida">
              Panel de administración · Hola, {usuario?.nombre || 'Administrador'}
            </p>
          </div>

          <button
            type="button"
            className="admin-btn-salir"
            onClick={salir}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="container admin-contenido">

        <section className="admin-presentacion">
          <span className="admin-etiqueta">GESTIÓN DEL NEGOCIO</span>
          <h2>Administración de productos</h2>
          <p>
            Registra, consulta, actualiza y administra los productos de SneakerZone.
          </p>

          <button
            type="button"
            className="admin-btn-secundario"
            onClick={() => navigate('/admin/proveedores')}
          >
            Ir a proveedores
          </button>

          <button
  type="button"
  className="admin-btn-secundario"
  onClick={() => navigate('/catalogo')}
>
  Ver catálogo
</button>
        </section>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="alert alert-success" role="status">
            {mensaje}
          </div>
        )}

        <section className="admin-card mb-5">

          <div className="admin-card-heading">
            <div>
              <span className="admin-etiqueta">
                {productoEditando ? 'MODIFICAR REGISTRO' : 'NUEVO REGISTRO'}
              </span>

              <h3>
                {productoEditando ? 'Editar producto' : 'Registrar producto'}
              </h3>
            </div>
          </div>

          <form onSubmit={guardarProducto}>
            <div className="row g-3">

              <div className="col-12 col-md-6">
                <label htmlFor="nombre" className="form-label">
                  Nombre *
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  className="form-control"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  maxLength={100}
                  placeholder="Ej. Air Force 1"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="marca" className="form-label">
                  Marca *
                </label>
                <input
                  id="marca"
                  name="marca"
                  className="form-control"
                  value={formulario.marca}
                  onChange={manejarCambio}
                  maxLength={100}
                  placeholder="Ej. Nike"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="modelo" className="form-label">
                  Modelo *
                </label>
                <input
                  id="modelo"
                  name="modelo"
                  className="form-control"
                  value={formulario.modelo}
                  onChange={manejarCambio}
                  maxLength={100}
                  placeholder="Modelo del calzado"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="talla" className="form-label">
                  Talla *
                </label>
                <input
                  id="talla"
                  name="talla"
                  className="form-control"
                  value={formulario.talla}
                  onChange={manejarCambio}
                  placeholder="Ej. 25"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="precio" className="form-label">
                  Precio (MXN) *
                </label>
                <input
                  type="number"
                  id="precio"
                  name="precio"
                  className="form-control"
                  value={formulario.precio}
                  onChange={manejarCambio}
                  min="0"
                  step="0.01"
                  placeholder="Ej. 1800"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="existencias" className="form-label">
                  Existencias *
                </label>
                <input
                  type="number"
                  id="existencias"
                  name="existencias"
                  className="form-control"
                  value={formulario.existencias}
                  onChange={manejarCambio}
                  min="0"
                  step="1"
                  placeholder="Ej. 10"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="proveedorId" className="form-label">
                  Proveedor *
                </label>

                <select
                  id="proveedorId"
                  name="proveedorId"
                  className="form-control"
                  value={formulario.proveedorId}
                  onChange={manejarCambio}
                  aria-describedby={proveedores.length === 0 ? 'proveedorAyuda' : undefined}
                  disabled={proveedores.length === 0}
                  required
                >
                  <option value="">Selecciona un proveedor</option>

                  {proveedores.map((proveedor) => (
                    <option key={proveedor.id} value={proveedor.id}>
                      {proveedor.nombreComercial}
                    </option>
                  ))}
                </select>

                {proveedores.length === 0 && (
                  <small id="proveedorAyuda" className="text-danger" role="status">
                    Primero debes registrar un proveedor.
                  </small>
                )}
              </div>

              <div className="col-12">
  <label htmlFor="imagen" className="form-label">
    Imagen del producto
  </label>

  <input
    type="file"
    id="imagen"
    className="form-control"
    accept="image/jpeg,image/png,image/webp"
    onChange={(e) => {
      const archivo = e.target.files?.[0] || null;
      setImagenSeleccionada(archivo);
    }}
  />

  <small className="text-muted">
    Formatos permitidos: JPG, PNG y WEBP.
  </small>

  {imagenSeleccionada && (
    <p className="mt-2 mb-0">
      Archivo seleccionado: {imagenSeleccionada.name}
    </p>
  )}
</div>

              <div className="col-12">
                <label htmlFor="descripcion" className="form-label">
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  className="form-control"
                  rows="3"
                  value={formulario.descripcion}
                  onChange={manejarCambio}
                  placeholder="Descripción del producto"
                />
              </div>

            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-btn-principal"
                disabled={guardando || proveedores.length === 0}
              >
                {guardando
                  ? 'Guardando...'
                  : productoEditando
                    ? 'Guardar cambios'
                    : 'Registrar producto'}
              </button>

              {productoEditando && (
                <button
                  type="button"
                  className="admin-btn-secundario"
                  onClick={limpiarFormulario}
                  disabled={guardando}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="admin-card admin-tabla-card">

          <div className="admin-card-heading">
            <div>
              <span className="admin-etiqueta">INVENTARIO</span>
              <h3>Productos registrados</h3>
            </div>

            <span className="admin-total">
              {productos.length} productos
            </span>
          </div>

          <div className="mb-4">
            <label htmlFor="busquedaProductos" className="form-label fw-bold">
              Buscar producto
            </label>

            <input
              id="busquedaProductos"
              type="search"
              className="form-control"
              placeholder="Buscar por nombre, marca o modelo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          {cargando ? (
            <div className="text-center py-5">
              <div className="spinner-border text-dark" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
              <p className="text-muted mt-3">Cargando productos...</p>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="admin-vacio" role="status">
              <h4>No hay productos disponibles</h4>
              <p>
                {busqueda
                  ? 'No se encontraron productos con esa búsqueda.'
                  : 'Utiliza el formulario para registrar el primer producto.'}
              </p>
            </div>
          ) : (
            <div
              className="table-responsive"
              role="region"
              aria-label="Tabla de productos; usa las flechas izquierda y derecha para desplazarte horizontalmente"
              tabIndex={0}
              onKeyDown={desplazarTablaConTeclado}
            >
              <table className="table admin-tabla align-middle">
                <caption className="visually-hidden">Productos registrados</caption>
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col">Marca</th>
                    <th scope="col">Modelo</th>
                    <th scope="col">Descripción</th>
                    <th scope="col">Talla</th>
                    <th scope="col">Precio</th>
                    <th scope="col">Existencias</th>
                    <th scope="col">Proveedor</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {productosFiltrados.map((producto) => (
                    <tr key={producto._id}>
                      <td className="fw-bold">{producto.nombre}</td>
                      <td>{producto.marca}</td>
                      <td>{producto.modelo}</td>
                      <td>{producto.descripcion || 'Sin descripción'}</td>
                      <td>{producto.talla}</td>
                      <td>
                        {Number(producto.precio).toLocaleString('es-MX', {
                          style: 'currency',
                          currency: 'MXN'
                        })}
                      </td>
                      <td>{producto.existencias}</td>
                      <td>
                        {producto.proveedorId?.nombreComercial || 'Sin proveedor'}
                      </td>

                      <td>
                        <div className="admin-acciones">
                          <button
                            type="button"
                            className="admin-btn-editar"
                            onClick={() => editarProducto(producto)}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="admin-btn-eliminar"
                            onClick={() => borrarProducto(producto)}
                            disabled={eliminandoId === producto._id}
                          >
                            {eliminandoId === producto._id
                              ? 'Eliminando...'
                              : 'Eliminar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default AdminProductos;
