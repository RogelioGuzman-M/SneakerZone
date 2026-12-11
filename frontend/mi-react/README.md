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
| `PanelAdministrador` en `App.jsx` | Pantalla provisional de productos | H9–H12; RF-21–RF-27 | T22 pendiente de implementación visual |

El catálogo actual exige rol cliente en React; la API permite también administrador. TASK registra esta diferencia, la limpieza de caché al cerrar sesión y la redirección visual tras 401 para verificar conformidad con SPEC.

## Documentación

- [README general](../../README.md): instalación y API.
- [SPEC](../../specs/001-sneakerzone-mvp/spec.md): alcance y aceptación.
- [PLAN](../../specs/001-sneakerzone-mvp/plan.md): arquitectura y contratos.
- [TASK](../../specs/001-sneakerzone-mvp/tasks.md): tareas, Jira, TC y evidencias.
- [AGENT](../../AGENT.md) y [CONSTITUTION](../../CONSTITUTION.md): colaboración y principios.

Las capturas y resultados manuales se adjuntan en Jira con TC, fecha, entorno y resultado observado, sin tokens ni credenciales.
