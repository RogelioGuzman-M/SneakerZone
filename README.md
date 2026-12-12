# SneakerZone

Aplicación web de catálogo de tenis con autenticación JWT y administración de proveedores y productos. El cliente consulta el catálogo, busca por nombre o marca y revisa el detalle del producto y su proveedor. El administrador gestiona la información desde las operaciones protegidas de la API y las pantallas administrativas disponibles.

El MVP utiliza React, Vite y Bootstrap en el frontend; Node.js, Express y Mongoose en el backend; y MongoDB para persistencia. No incluye compras, carrito, pagos ni pedidos.

## Documentación de entrega

| Documento | Contenido | Trazabilidad |
|---|---|---|
| [spec.md](specs/001-sneakerzone-mvp/spec.md) | Alcance, historias, requisitos y aceptación | H1–H12 → RF-01–RF-31 / RNF-01–RNF-08 → TC |
| [plan.md](specs/001-sneakerzone-mvp/plan.md) | Arquitectura, API, modelos e integridad | RF/RNF → módulos y decisiones técnicas |
| [tasks.md](specs/001-sneakerzone-mvp/tasks.md) | 39 tareas, responsables, Jira, matrices y referencias Git | RF/TC ↔ T1–T39 ↔ SNK ↔ evidencia y commit/PR |
| [AGENT.md](AGENT.md) | Procedimiento de colaboración y validación | C-01–C-08 → tareas, código y evidencias |
| [CONSTITUTION.md](CONSTITUTION.md) | Principios, control de cambios y definición de terminado | C-01–C-08 → RF/RNF y tareas |
| [Entrega T38/T39](specs/001-sneakerzone-mvp/entrega-T38-T39.md) | Manual técnico, Atlas, arranque, Git, demostración y checklist | SNK-53/SNK-54; RF-01–RF-31; RNF-07/RNF-08 |

La cadena de entrega es **principio → historia/requisito → plan → tarea/Jira → código → prueba → evidencia → commit/PR**. La especificación, el plan y las tareas permanecen en `specs/001-sneakerzone-mvp/`. AGENT.md y CONSTITUTION.md están en la raíz.

## Funcionalidades y permisos

- Login público. El alta de clientes requiere un administrador y asigna el rol `cliente`.
- Catálogo autenticado con búsqueda parcial por nombre/marca, detalle y proveedor asociado.
- API de proveedores: alta, listado, detalle, actualización y baja; bloquea la baja con productos asociados.
- API de productos: alta con proveedor existente, consulta, actualización con reasignación y eliminación independiente del proveedor.
- JWT y roles validados en servidor; contraseñas con hash bcrypt; errores JSON en español.

Colecciones de dominio: `usuarios`, `proveedores` y `productos`. No hay endpoints para listar, editar o eliminar cuentas.

## Instalación

Entorno de referencia: Node.js 24 y npm 11. MongoDB Atlas o una réplica local son necesarios para las transacciones de integridad. Los paquetes reproducibles se fijan en los dos `package-lock.json`; las versiones constan en SPEC.

Desde PowerShell, instala cada aplicación:

```powershell
cd C:\Users\dey_v\SneakerZone\backend
npm ci
cd ..\frontend\mi-react
npm ci
```

En una instalación nueva, copia `backend/.env.example` a `backend/.env`. Conserva el archivo existente si ya está configurado. Define la conexión MongoDB, `JWT_SECRET`, `CLIENT_ORIGIN`, `PORT` y las variables de alta inicial del administrador. No publiques valores privados.

```powershell
cd C:\Users\dey_v\SneakerZone\backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

El comando anterior es solo para una instalación sin `.env`. El backend utiliza el puerto 3000 por defecto y Vite normalmente el 5173. El proxy `/api` del frontend apunta a `http://localhost:3000`; si cambias ese puerto, ajusta el proxy y el origen permitido.

## Administrador inicial

Configura `ADMIN_NOMBRE`, `ADMIN_CORREO` y `ADMIN_PASSWORD` en el `.env` local y ejecuta desde `backend`:

```powershell
npm run crear-admin
```

Se crea una cuenta administradora con contraseña almacenada como hash bcrypt. Repetir el comando con un correo existente no duplica la cuenta ni actualiza su contraseña; tampoco asciende clientes a administrador. No existe una ruta HTTP pública de alta de administradores.

## Ejecutar

Terminal del backend:

```powershell
cd C:\Users\dey_v\SneakerZone\backend
npm start
```

Terminal del frontend:

```powershell
cd C:\Users\dey_v\SneakerZone\frontend\mi-react
npm run dev
```

Abre la dirección indicada por Vite. Inicia sesión con una cuenta existente. El frontend almacena la sesión en `sessionStorage`; el backend vuelve a comprobar el token y la cuenta para acceder a la API.

## Contrato API

Todas las rutas incluyen `/api`. Envía `Authorization: Bearer <token>` salvo en Login. Los cuerpos de alta y actualización se envían como JSON.

| Método | Ruta | Acceso | Tarea |
|---|---|---|---|
| POST | `/api/login` | Público | T5 |
| POST | `/api/usuarios/registro` | Administrador | T4, T17 |
| POST | `/api/proveedores/alta` | Administrador | T8 |
| GET | `/api/proveedores/obtenerVarios` | Administrador | T9 |
| GET | `/api/proveedores/obtenerUno/:id` | Administrador | T9 |
| PUT | `/api/proveedores/actualizar/:id` | Administrador | T10 |
| DELETE | `/api/proveedores/baja/:id` | Administrador | T11 |
| GET | `/api/productos/obtenerVarios?buscar=` | Cliente o administrador | T12 |
| GET | `/api/productos/obtenerUno/:id` | Cliente o administrador | T12 |
| POST | `/api/productos/alta` | Administrador | T13 |
| PUT | `/api/productos/actualizar/:id` | Administrador | T14 |
| DELETE | `/api/productos/baja/:id` | Administrador | T15 |
| POST | `/api/productos/subirImagen/:id` | Administrador | Ampliación de PR #30; pendiente de conciliar con SPEC |
| GET | `/api/productos/obtenerImagen/:id` | Cliente o administrador | Ampliación de PR #30 |

Códigos principales: 200 consulta/modificación/baja, 201 alta, 400 identificador o JSON inválido, 401 autenticación, 403 permisos, 404 recurso inexistente, 409 conflicto de integridad y 422 datos inválidos. Los casos y ejemplos están en [backend/README.md](backend/README.md).

La versión actual permite subir archivos de imagen y los almacena en `backend/imagenes`; `/imagenes` se sirve como recurso estático público. Esos archivos no se versionan y requieren respaldo separado de MongoDB. Las diferencias de alcance respecto de SPEC y los hallazgos de dependencias están en el manual T38/T39.

## Verificación y evidencias

Desde `backend`, `npm test` ejecuta pruebas locales de proveedores, productos y permisos. Algunas sustituyen MongoDB; no equivalen a integración real.

La integración de catálogo T32 se ejecuta expresamente:

```powershell
$env:RUN_CATALOGO_TESTS = '1'
try {
    npm run test:catalogo
} finally {
    Remove-Item Env:RUN_CATALOGO_TESTS
}
```

Utiliza una base temporal única y comprueba su nombre antes de eliminarla. Puede usar `MONGODB_TEST_URI`; en su ausencia toma la URI configurada y sustituye el nombre de base. Sin la variable de activación queda omitida.

Desde `frontend/mi-react`, `npm test` ejecuta las pruebas de componentes de T25; `npm run build` genera la compilación y `npm run lint` revisa el código. En T25, el 11/12/2026, pasaron 16 pruebas React, compilación y lint. En backend, `npm run test:t25` con las variables `RUN_CATALOGO_TESTS=1` y `RUN_PRODUCTOS_TESTS=1` ejecuta ambas integraciones: 23 pruebas reales aprobadas. Procedimiento completo en los README de cada aplicación.

La evidencia manual puede residir en Jira: incluir TC, pasos, esperado, observado, fecha, entorno, captura y enlace al commit/PR. T32/SNK-47 tiene 10 pruebas reales aprobadas y 32 pruebas existentes aprobadas en una ejecución anterior de esta sesión; el usuario informó pruebas visuales satisfactorias. Las capturas y su detalle se conservan en Jira. La matriz completa y los pendientes están en TASK.

## Estado de conformidad de la entrega

Revisión del **12/12/2026**: 42 tests backend aprobados (3 integraciones omitidas por defecto), 18 tests React aprobados, build/lint y arranque HTTP de Vite correctos. Las pruebas activadas de Atlas y el nuevo arranque real del backend fallaron por conexión; no se declaran aprobadas en esta revisión. Se instaló con `npm ci` una dependencia que faltaba localmente. El informe npm registra 3 dependencias afectadas en el backend (2 altas y 1 moderada), pendientes de revisión.

La documentación presenta instalación y uso en formato de manual de entrega. `/admin/productos` utiliza `AdminProductos` y sus formularios de CRUD, cubiertos por pruebas de componentes. App.jsx ya permite cliente y administrador en catálogo/detalle. Persisten por verificar la limpieza de caché tras cerrar sesión y la redirección visible inmediata tras 401. Las pruebas jsdom no sustituyen la comprobación visual móvil/escritorio ni la medición P95 de T26. Los pendientes, ramas y evidencias actuales se registran en el [manual conjunto T38/T39](specs/001-sneakerzone-mvp/entrega-T38-T39.md).

## Equipo y flujo de integración

Rogelio, Ángel, Luz María y Andrew Morales. Las tareas y claves Jira se detallan en TASK. El equipo trabaja en sus ramas y propone PR hacia `develop`; cada cambio referencia su clave `SNK-NN`. Este ajuste documental no crea commits ni push.
