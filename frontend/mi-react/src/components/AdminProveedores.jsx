
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  obtenerProveedores,
  crearProveedor,
  actualizarProveedor,
  eliminarProveedor
} from '../Models/proveedoresModel';

import desplazarTablaConTeclado from '../utils/desplazamientoTabla';
import { obtenerUsuario, cerrarSesion } from '../data/sesion';
import './AdminProveedores.css';

const formularioInicial = {
  nombreComercial: '',
  correoContacto: '',
  telefono: '',
  direccion: ''
};

function AdminProveedores() {
  const navigate = useNavigate();
  const usuario = obtenerUsuario();

  const [proveedores, setProveedores] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [proveedorEditando, setProveedorEditando] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Consultar proveedores
  const cargarProveedores = useCallback(async () => {
    try {
      setCargando(true);
      setError('');

      const resultado = await obtenerProveedores();
      setProveedores(resultado);
    } catch (err) {
      setError(err.message || 'No fue posible cargar los proveedores.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarProveedores();
  }, [cargarProveedores]);

  // Actualizar los campos del formulario
  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  };

  // Limpiar el formulario
  const limpiarFormulario = () => {
    setFormulario(formularioInicial);
    setProveedorEditando(null);
  };

  // Registrar o actualizar un proveedor
  const guardarProveedor = async (e) => {
    e.preventDefault();

    try {
      setGuardando(true);
      setError('');
      setMensaje('');

      if (proveedorEditando) {
        await actualizarProveedor(proveedorEditando, formulario);
        setMensaje('Proveedor actualizado correctamente.');
      } else {
        await crearProveedor(formulario);
        setMensaje('Proveedor registrado correctamente.');
      }

      limpiarFormulario();
      await cargarProveedores();
    } catch (err) {
      setError(err.message || 'No fue posible guardar el proveedor.');
    } finally {
      setGuardando(false);
    }
  };

  // Preparar los datos para editar
  const editarProveedor = (proveedor) => {
    setProveedorEditando(proveedor.id);

    setFormulario({
      nombreComercial: proveedor.nombreComercial || '',
      correoContacto: proveedor.correoContacto || '',
      telefono: proveedor.telefono || '',
      direccion: proveedor.direccion || ''
    });

    setError('');
    setMensaje('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Eliminar un proveedor
  const borrarProveedor = async (proveedor) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar al proveedor "${proveedor.nombreComercial}"?`
    );

    if (!confirmar) {
      return;
    }

    try {
      setEliminandoId(proveedor.id);
      setError('');
      setMensaje('');

      await eliminarProveedor(proveedor.id);

      setMensaje('Proveedor eliminado correctamente.');

      if (proveedorEditando === proveedor.id) {
        limpiarFormulario();
      }

      await cargarProveedores();
    } catch (err) {
      if (err.status === 409) {
        setError(
          'No se puede eliminar este proveedor porque tiene productos asociados. Primero debes reasignar o eliminar esos productos.'
        );
      } else {
        setError(err.message || 'No fue posible eliminar el proveedor.');
      }
    } finally {
      setEliminandoId(null);
    }
  };

  // Cerrar sesión
  const salir = () => {
    cerrarSesion();
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin-proveedores-page">

      {/* ENCABEZADO */}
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

        {/* PRESENTACIÓN */}
        <section className="admin-presentacion">
  <span className="admin-etiqueta">GESTIÓN DEL NEGOCIO</span>

  <h2>Administración de proveedores</h2>

  <p>
    Registra, consulta, actualiza y administra tus proveedores.
  </p>

  <button
    type="button"
    className="admin-btn-secundario"
    onClick={() => navigate('/admin/productos')}
  >
    Ir a productos
  </button>
    <button
    type="button"
    className="admin-btn-secundario"
    onClick={() => navigate('/catalogo')}
  >
    Ver catálogo
  </button>
</section>

        {/* MENSAJES */}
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

        {/* FORMULARIO */}
        <section className="admin-card mb-5">
          <div className="admin-card-heading">
            <div>
              <span className="admin-etiqueta">
                {proveedorEditando ? 'MODIFICAR REGISTRO' : 'NUEVO REGISTRO'}
              </span>

              <h3>
                {proveedorEditando ? 'Editar proveedor' : 'Registrar proveedor'}
              </h3>
            </div>
          </div>

          <form onSubmit={guardarProveedor}>
            <div className="row g-3">

              <div className="col-12 col-md-6">
                <label htmlFor="nombreComercial" className="form-label">
                  Nombre comercial *
                </label>

                <input
                  type="text"
                  id="nombreComercial"
                  name="nombreComercial"
                  className="form-control"
                  placeholder="Nombre del proveedor"
                  value={formulario.nombreComercial}
                  onChange={manejarCambio}
                  maxLength={100}
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="correoContacto" className="form-label">
                  Correo de contacto *
                </label>

                <input
                  type="email"
                  id="correoContacto"
                  name="correoContacto"
                  className="form-control"
                  placeholder="proveedor@correo.com"
                  value={formulario.correoContacto}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="telefono" className="form-label">
                  Teléfono *
                </label>

                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  className="form-control"
                  placeholder="Número de teléfono"
                  value={formulario.telefono}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="direccion" className="form-label">
                  Dirección
                </label>

                <input
                  type="text"
                  id="direccion"
                  name="direccion"
                  className="form-control"
                  placeholder="Dirección del proveedor"
                  value={formulario.direccion}
                  onChange={manejarCambio}
                />
              </div>

            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-btn-principal"
                disabled={guardando}
              >
                {guardando
                  ? 'Guardando...'
                  : proveedorEditando
                    ? 'Guardar cambios'
                    : 'Registrar proveedor'}
              </button>

              {proveedorEditando && (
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

        {/* TABLA DE PROVEEDORES */}
        <section className="admin-card admin-tabla-card">
          <div className="admin-card-heading">
            <div>
              <span className="admin-etiqueta">DIRECTORIO</span>
              <h3>Proveedores registrados</h3>
            </div>

            <span className="admin-total">
              {proveedores.length} registros
            </span>
          </div>

          {cargando ? (
            <div className="text-center py-5">
              <div className="spinner-border text-dark" role="status">
                <span className="visually-hidden">Cargando...</span>
              </div>
              <p className="text-muted mt-3">Cargando proveedores...</p>
            </div>
          ) : proveedores.length === 0 ? (
            <div className="admin-vacio">
              <h4>No hay proveedores registrados</h4>
              <p>Utiliza el formulario para agregar el primer proveedor.</p>
            </div>
          ) : (
            <div
              className="table-responsive"
              role="region"
              aria-label="Tabla de proveedores; usa las flechas izquierda y derecha para desplazarte horizontalmente"
              tabIndex={0}
              onKeyDown={desplazarTablaConTeclado}
            >
              <table className="table admin-tabla align-middle">
                <caption className="visually-hidden">Proveedores registrados</caption>
                <thead>
                  <tr>
                    <th scope="col">Nombre comercial</th>
                    <th scope="col">Correo</th>
                    <th scope="col">Teléfono</th>
                    <th scope="col">Dirección</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {proveedores.map((proveedor) => (
                    <tr key={proveedor.id}>
                      <td className="fw-bold">
                        {proveedor.nombreComercial}
                      </td>

                      <td>{proveedor.correoContacto}</td>

                      <td>{proveedor.telefono}</td>

                      <td>{proveedor.direccion || 'No especificada'}</td>

                      <td>
                        <div className="admin-acciones">
                          <button
                            type="button"
                            className="admin-btn-editar"
                            onClick={() => editarProveedor(proveedor)}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="admin-btn-eliminar"
                            onClick={() => borrarProveedor(proveedor)}
                            disabled={eliminandoId === proveedor.id}
                          >
                            {eliminandoId === proveedor.id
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

export default AdminProveedores;
