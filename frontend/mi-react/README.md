# SneakerZone — frontend

Cliente React/Vite con Bootstrap y React Router. Consume la API mediante `src/data/api.js`; `src/Models` contiene consultas y caché temporal.

## Instalación y ejecución

Desde `frontend/mi-react`:

```powershell
npm ci
npm run dev
```

El backend debe estar activo en `http://localhost:3000`; `vite.config.js` redirige `/api` a esa dirección. Abre la URL que indique Vite, normalmente `http://localhost:5173`.

`npm run build` compila en `dist`; `npm run lint` revisa código. `npm run preview` inspecciona la compilación, pero publicar requiere configurar el destino `/api` en el servidor de hosting: el proxy actual es de desarrollo.

## Módulos y trazabilidad

| Módulo | Responsabilidad | Historia / RF | Tarea |
|---|---|---|---|
| `Login.jsx`, `data/sesion.js` | Autenticación y sesión en sessionStorage | H2; RF-05–RF-08 | T16–T18 |
| `RutaProtegida.jsx`, `App.jsx` | Acceso a vistas por sesión y rol | H2–H12; RF-08, RF-09, RF-30, RF-31 | T18 |
| `Catalogo.jsx`, `Models/productosModel.js` | Catálogo y búsqueda | H3–H4; RF-10, RF-12–RF-14 | T19, T32 |
| `DetalleProducto.jsx` | Datos de producto y proveedor | H3; RF-11, RF-14, RF-29 | T20, T32 |
| `AdminProveedores.jsx`, `Models/proveedoresModel.js` | CRUD administrativo de proveedores | H5–H8; RF-15–RF-20, RF-29, RF-30 | T21 |
| `AdminProductos.jsx`, `Models/productosModel.js` | Inventario y formularios de alta, edición y baja | H9–H12; RF-21–RF-27 | T22, T25 |

App.jsx permite cliente y administrador en catálogo/detalle. TASK conserva para verificación la limpieza de caché al cerrar sesión y la redirección visual inmediata tras 401. La versión actual carga imágenes como archivos y las muestra desde el backend; revisar el origen configurado si cambia el puerto o el host.

## Documentación

Revisión T38/T39 del 12/12/2026: **18 pruebas React aprobadas**, compilación y lint correctos, Vite arrancó y respondió HTTP 200 a `/` y `/src/main.jsx`. Las pruebas jsdom no sustituyen una demostración con navegador y MongoDB disponibles. El [manual técnico conjunto](../../specs/001-sneakerzone-mvp/entrega-T38-T39.md) contiene la instalación, la secuencia de demo, las capturas pendientes y el estado de la conexión Atlas.

### T25: pruebas de componentes React

```powershell
npm ci
npm test
```

`npm run test:watch` abre el modo de desarrollo de las pruebas. La configuración está en `vitest.config.js`; `test/setup.js` limpia el DOM, la sesión y los mocks entre casos. Las dependencias Vitest, Testing Library y jsdom son solo de desarrollo y están fijadas en `package-lock.json`.

`test/productos.test.jsx` cubre catálogo, búsqueda por nombre/marca, vacío, detalle, navegación, inventario, alta, edición/reasignación, confirmación/cancelación de baja, campos inválidos, restricciones por rol y etiquetas/navegación por teclado. Ejecuta los componentes con sus módulos Models y cliente HTTP; sustituye únicamente `fetch` para controlar respuestas. Estas 18 pruebas no utilizan Atlas ni verifican diseño en un navegador físico.

Resultado del 11/12/2026: **16 pruebas aprobadas**, compilación (`npm run build`) y lint (`npm run lint`) satisfactorios. La API y persistencia reales se verifican aparte desde backend con `npm run test:t25`, siguiendo su README. Las pruebas de componentes y la integración API forman evidencias complementarias; no equivalen a una prueba E2E con navegador real.

Referencias de configuración: [entorno jsdom de Vitest](https://vitest.dev/guide/environment) y [configuración de Testing Library](https://testing-library.com/docs/react-testing-library/setup/).

- [README general](../../README.md): instalación y API.
- [SPEC](../../specs/001-sneakerzone-mvp/spec.md): alcance y aceptación.
- [PLAN](../../specs/001-sneakerzone-mvp/plan.md): arquitectura y contratos.
- [TASK](../../specs/001-sneakerzone-mvp/tasks.md): tareas, Jira, TC y evidencias.
- [AGENT](../../AGENT.md) y [CONSTITUTION](../../CONSTITUTION.md): colaboración y principios.

Las capturas y resultados manuales se adjuntan en Jira con TC, fecha, entorno y resultado observado, sin tokens ni credenciales.

### T37: accesibilidad y responsive

Se añadieron etiquetas accesibles a los buscadores, estados y errores anunciables, foco visible, tablas con caption/encabezados y desplazamiento horizontal por teclado. El idioma/documento se identifica como `es-MX`. La evidencia de la revisión de interfaz está en [Pruebas_37.txt](./Pruebas_37.txt).

La suite Vitest, ESLint y la compilación validan el código. Playwright en navegador verificó Login, catálogo y paneles administrativos a 320 px; catálogo también a 1280 px. No hubo desbordamiento horizontal de página y las tablas administrativas se desplazaron con flechas. Se usaron respuestas API simuladas; esto no sustituye pruebas con backend/Atlas ni dispositivos físicos.
