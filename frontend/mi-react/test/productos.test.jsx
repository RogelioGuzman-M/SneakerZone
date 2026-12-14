// T25 / SNK-40: componentes reales + router + Models + cliente HTTP.
// Solo fetch se sustituye; no usa Atlas. La API real se verifica con T32/T34.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Catalogo from '../src/components/Catalogo';
import DetalleProducto from '../src/components/DetalleProducto';
import AdminProveedores from '../src/components/AdminProveedores';
import AdminProductos from '../src/components/AdminProductos';
import RutaProtegida from '../src/components/RutaProtegida';
import { guardarSesion } from '../src/data/sesion';
import { limpiarCacheProductos } from '../src/Models/productosModel';
import { limpiarCacheProveedores } from '../src/Models/proveedoresModel';

const proveedor = { id: 'proveedor-1', nombreComercial: 'Proveedor de prueba' };
const original = { _id: 'producto-1', nombre: 'Air Runner', marca: 'Nike', modelo: '2026',
  talla: '27', precio: 1500, existencias: 5, descripcion: 'Tenis de prueba', imagen: '',
  proveedorId: { _id: proveedor.id, nombreComercial: proveedor.nombreComercial } };
let productos;
let proveedores;
let fallo;
let peticiones;
const respuesta = (datos, status = 200) => ({
  ok: status >= 200 && status < 300, status, statusText: String(status),
  headers: new Headers({ 'content-type': 'application/json' }),
  json: async () => structuredClone(datos)
});
const sesion = (rol = 'cliente') => guardarSesion({ token: 'token-t25',
  usuario: { id: 'usuario-t25', nombre: 'Prueba T25', rol } });

beforeEach(() => {
  limpiarCacheProductos();
  limpiarCacheProveedores();
  productos = [structuredClone(original)];
  proveedores = [structuredClone(proveedor)];
  fallo = null;
  peticiones = [];
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  vi.stubGlobal('fetch', vi.fn(async (ruta, opciones = {}) => {
    const url = new URL(ruta, 'http://localhost');
    const method = opciones.method || 'GET';
    const body = opciones.body ? JSON.parse(opciones.body) : undefined;
    peticiones.push({ ruta: `${url.pathname}${url.search}`, method, body,
      token: opciones.headers.get('Authorization') });
    if (fallo) return respuesta({ error: { mensaje: fallo.mensaje } }, fallo.status);
    if (url.pathname === '/api/proveedores/obtenerVarios') return respuesta({ proveedores });
    if (url.pathname === '/api/productos/obtenerVarios') {
      const buscar = (url.searchParams.get('buscar') || '').toLowerCase();
      return respuesta({ productos: productos.filter(p =>
        p.nombre.toLowerCase().includes(buscar) || p.marca.toLowerCase().includes(buscar)) });
    }
    if (url.pathname.startsWith('/api/productos/obtenerUno/')) {
      const producto = productos.find(p => p._id === url.pathname.split('/').at(-1));
      return producto ? respuesta({ producto }) : respuesta({ error: { mensaje: 'Producto no encontrado.' } }, 404);
    }
    if (method === 'POST' && url.pathname === '/api/productos/alta') {
      const producto = { ...body, _id: 'producto-nuevo', proveedorId: original.proveedorId };
      productos.push(producto);
      return respuesta({ producto }, 201);
    }
    if (method === 'PUT' && url.pathname.startsWith('/api/productos/actualizar/')) {
      const id = url.pathname.split('/').at(-1);
      const index = productos.findIndex(p => p._id === id);
      productos[index] = { ...body, _id: id, proveedorId: original.proveedorId };
      return respuesta({ producto: productos[index] });
    }
    if (method === 'DELETE' && url.pathname.startsWith('/api/productos/baja/')) {
      productos = productos.filter(p => p._id !== url.pathname.split('/').at(-1));
      return respuesta({ mensaje: 'Producto eliminado correctamente.' });
    }
    throw new Error(`Petición no prevista: ${method} ${url.pathname}`);
  }));
});

const abrir = (ruta = '/catalogo') => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route path="/catalogo" element={<RutaProtegida rol="cliente"><Catalogo /></RutaProtegida>} />
      <Route path="/catalogo/:id" element={<RutaProtegida rol="cliente"><DetalleProducto /></RutaProtegida>} />
      <Route path="/admin/productos" element={<RutaProtegida rol="administrador"><AdminProductos /></RutaProtegida>} />
      <Route path="/admin/proveedores" element={<RutaProtegida rol="administrador"><AdminProveedores /></RutaProtegida>} />
      <Route path="/login" element={<p>Iniciar sesión de prueba</p>} />
    </Routes>
  </MemoryRouter>
);
const escrituras = () => peticiones.filter(p => ['POST', 'PUT', 'DELETE'].includes(p.method));
const completarFormulario = async (user) => {
  for (const [label, texto] of [['Nombre', 'Urban Test'], ['Marca', 'Adidas'], ['Modelo', '2027'],
    ['Talla', '28'], ['Precio', '1200'], ['Existencias', '7']]) {
    const input = screen.getByLabelText(new RegExp(`^${label}`));
    await user.clear(input);
    await user.type(input, texto);
  }
  await user.selectOptions(screen.getByLabelText(/^Proveedor/), proveedor.id);
};

describe('T25: catálogo y detalle', () => {
  it('TC-10: muestra datos del catálogo y envía Bearer al cliente HTTP', async () => {
    sesion(); abrir();
    expect(await screen.findByRole('heading', { name: 'Air Runner' })).toBeTruthy();
    expect(screen.getByText(/Talla: 27/)).toBeTruthy();
    expect(screen.getByText(/Existencias: 5/)).toBeTruthy();
    expect(screen.getByText('Sin imagen disponible')).toBeTruthy();
    expect(peticiones[0].token).toBe('Bearer token-t25');
  });
  it('TC-12/TC-13: búsqueda, estado vacío y restauración del catálogo', async () => {
    sesion(); abrir(); const user = userEvent.setup();
    await screen.findByRole('heading', { name: 'Air Runner' });
    const buscar = screen.getByPlaceholderText('Buscar por nombre o marca...');
    for (const texto of ['aIR', 'nIkE']) {
      await user.clear(buscar); await user.type(buscar, texto);
      await user.click(screen.getByRole('button', { name: 'Buscar' }));
      await screen.findByRole('heading', { name: 'Air Runner' });
      expect(peticiones.some(p => p.ruta.includes(`buscar=${texto}`))).toBe(true);
    }
    await user.clear(buscar); await user.type(buscar, 'inexistente');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(await screen.findByText('No se encontraron productos.')).toBeTruthy();
    await user.clear(buscar); await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(await screen.findByRole('heading', { name: 'Air Runner' })).toBeTruthy();
  });
  it('TC-13: catálogo vacío no muestra tarjetas', async () => {
    productos = []; sesion(); abrir();
    const mensaje = await screen.findByText('No se encontraron productos.');
    expect(mensaje.closest('[role="status"]')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Ver detalle' })).toBeNull();
  });
  it('permite encontrar el buscador por etiqueta y recorrer controles con teclado', async () => {
    sesion(); abrir(); const user = userEvent.setup();
    const buscar = await screen.findByRole('textbox', { name: 'Buscar productos' });

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await user.tab();
    expect(document.activeElement).toBe(buscar);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Buscar' }));
  });
  it('TC-11: navega al detalle con proveedor y vuelve al catálogo', async () => {
    sesion(); abrir(); const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Ver detalle' }));
    expect(await screen.findByText('Proveedor de prueba')).toBeTruthy();
    expect(screen.getByText('Tenis de prueba')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Volver al catálogo/ }));
    expect(await screen.findByRole('heading', { name: 'Nuestro catálogo' })).toBeTruthy();
  });
  it('TC-29: producto inexistente muestra error comprensible', async () => {
    sesion(); abrir('/catalogo/no-existe');
    expect((await screen.findByRole('alert')).textContent).toContain('Producto no encontrado.');
  });
  it.each(['/catalogo', '/catalogo/producto-1'])('TC-14: sin sesión %s redirige al Login sin consultar', async ruta => {
    abrir(ruta);
    expect(await screen.findByText('Iniciar sesión de prueba')).toBeTruthy();
    expect(peticiones).toHaveLength(0);
  });
});

describe('T25: inventario administrativo', () => {
  it('muestra etiquetas de formulario y tabla de proveedores accesibles', async () => {
    sesion('administrador'); abrir('/admin/proveedores');

    expect(await screen.findByRole('heading', { name: 'Administración de proveedores' })).toBeTruthy();
    expect(screen.getByLabelText('Nombre comercial *')).toBeTruthy();
    expect(screen.getByLabelText('Correo de contacto *')).toBeTruthy();
    expect(screen.getByLabelText('Teléfono *')).toBeTruthy();
    expect(screen.getByLabelText('Dirección')).toBeTruthy();

    const region = screen.getByRole('region', {
      name: 'Tabla de proveedores; usa las flechas izquierda y derecha para desplazarte horizontalmente'
    });
    expect(region.tabIndex).toBe(0);
    expect(within(region).getByRole('table', { name: 'Proveedores registrados' })).toBeTruthy();
    expect(within(region).getAllByRole('columnheader').every(header =>
      header.getAttribute('scope') === 'col')).toBe(true);

    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(region.scrollLeft).toBe(80);
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(region.scrollLeft).toBe(0);
  });

  it('TC-23: muestra inventario con proveedor y existencias', async () => {
    sesion('administrador'); abrir('/admin/productos');
    const fila = (await screen.findByRole('cell', { name: 'Air Runner' })).closest('tr');
    expect(within(fila).getByText('Proveedor de prueba')).toBeTruthy();
    expect(within(fila).getByText('5')).toBeTruthy();
  });
  it('TC-21: registra con datos numéricos y proveedor y refresca inventario', async () => {
    sesion('administrador'); abrir('/admin/productos'); const user = userEvent.setup();
    await screen.findByRole('cell', { name: 'Air Runner' });
    await completarFormulario(user);
    await user.click(screen.getByRole('button', { name: 'Registrar producto' }));
    expect(await screen.findByRole('cell', { name: 'Urban Test' })).toBeTruthy();
    expect(escrituras()[0].body).toMatchObject({ precio: 1200, existencias: 7, proveedorId: proveedor.id });
  });
  it('TC-22: sin proveedores deshabilita el alta', async () => {
    proveedores = []; sesion('administrador'); abrir('/admin/productos');
    expect(await screen.findByText('Primero debes registrar un proveedor.')).toBeTruthy();
    const selectorProveedor = screen.getByLabelText(/^Proveedor/);
    expect(selectorProveedor.disabled).toBe(true);
    expect(selectorProveedor.getAttribute('aria-describedby')).toBe('proveedorAyuda');
    expect(screen.getByRole('button', { name: 'Registrar producto' }).disabled).toBe(true);
    expect(escrituras()).toHaveLength(0);
  });
  it('TC-24: edita y reasigna proveedor en la solicitud completa', async () => {
    proveedores.push({ id: 'proveedor-2', nombreComercial: 'Segundo proveedor' });
    sesion('administrador'); abrir('/admin/productos'); const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Editar' }));
    const precio = screen.getByLabelText(/^Precio/);
    await user.clear(precio); await user.type(precio, '1800');
    await user.selectOptions(screen.getByLabelText(/^Proveedor/), 'proveedor-2');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await screen.findByText('Producto actualizado correctamente.');
    expect(escrituras()[0]).toMatchObject({ method: 'PUT', ruta: '/api/productos/actualizar/producto-1',
      body: { precio: 1800, proveedorId: 'proveedor-2', nombre: 'Air Runner' } });
  });
  it('TC-25: cancelar conserva producto; confirmar lo elimina y refresca', async () => {
    sesion('administrador'); abrir('/admin/productos'); const user = userEvent.setup();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));
    expect(escrituras()).toHaveLength(0);
    confirmar.mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(screen.queryByRole('cell', { name: 'Air Runner' })).toBeNull());
    expect(escrituras()[0].method).toBe('DELETE');
  });
  it.each([['precio', '-1', /precio debe ser/], ['existencias', '1.5', /existencias deben ser/]])(
    'TC-26: %s inválido no envía escrituras', async (campo, valor, mensaje) => {
      sesion('administrador'); abrir('/admin/productos'); const user = userEvent.setup();
      await screen.findByRole('cell', { name: 'Air Runner' });
      await completarFormulario(user);
      fireEvent.change(document.getElementById(campo), { target: { value: valor } });
      // Envía el evento directamente para comprobar también la validación JS.
      fireEvent.submit(document.getElementById(campo).closest('form'));
      expect(await screen.findByText(mensaje)).toBeTruthy();
      expect(escrituras()).toHaveLength(0);
    });
  it('TC-27: rechazo de proveedor desde API muestra error sin alterar inventario', async () => {
    sesion('administrador'); abrir('/admin/productos'); const user = userEvent.setup();
    await screen.findByRole('cell', { name: 'Air Runner' });
    await completarFormulario(user);
    fallo = { status: 422, mensaje: 'El proveedor seleccionado no existe.' };
    await user.click(screen.getByRole('button', { name: 'Registrar producto' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('El proveedor seleccionado no existe.')).toBeTruthy();
    expect(screen.queryByRole('cell', { name: 'Urban Test' })).toBeNull();
    expect(screen.getByRole('cell', { name: 'Air Runner' })).toBeTruthy();
  });
  it('TC-30: cliente no entra al panel y no consulta proveedores', async () => {
    sesion(); abrir('/admin/productos');
    await screen.findByRole('heading', { name: 'Nuestro catálogo' });
    expect(screen.queryByRole('heading', { name: 'Administración de productos' })).toBeNull();
    expect(peticiones.some(p => p.ruta.includes('proveedores'))).toBe(false);
  });
});
