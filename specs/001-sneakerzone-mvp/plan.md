# Plan técnico — Spec 001: SneakerZone MVP

> Documentación SDD de entrega. Actualizada el 10/12/2026 mediante inspección del repositorio; esta revisión documental no ejecuta pruebas ni consulta el estado actual de Jira.
>
> Cadena verificable: [CONSTITUTION.md](../../CONSTITUTION.md) → [spec.md](spec.md) → [plan.md](plan.md) → [tasks.md](tasks.md) → código, TC, evidencia y commit/PR. [AGENT.md](../../AGENT.md) define la colaboración; [README.md](../../README.md), la instalación y uso.

**Estado:** Propuesta técnica derivada de [spec.md](spec.md) (Spec 001).
**Documento fuente de requisitos:** `specs/001-sneakerzone-mvp/spec.md`.  
**Regla SDD:** Ante cualquier discrepancia, prevalece [spec.md](spec.md); se actualiza primero la especificación y después el plan, tareas, tests y código.
**Identificadores vigentes:** H1–H12, RF-01–RF-31, RNF-01–RNF-08.

## 1. Objetivo y alcance

Construir una aplicación web de catálogo de tenis con alta administrativa de **clientes**, inicio de sesión obligatorio y autorización mediante JWT. Usuarios autenticados consultarán y buscarán productos; administradores gestionarán proveedores y productos con CRUD completo. MongoDB tendrá **tres colecciones de dominio**: `usuarios`, `proveedores`, `productos` (RF-28). El módulo de usuarios **solo crea** cuentas: no habrá endpoints o pantallas para actualizar, eliminar o listar usuarios (RF-01–RF-04). La autenticación podrá efectuar una búsqueda **interna** por correo, sin exponer una API de lectura de usuarios.

**Dependencia de negocio:** `producto.proveedorId` es obligatorio y debe existir en `proveedores`; no se puede borrar un proveedor con productos asociados (RF-19, RF-21, RF-22, RF-24, RF-27; RNF-06). Quedan fuera carrito, compra, pagos, pedidos, perfil editable, recuperación de contraseña y cuarta colección, conforme al spec.

## 2. Arquitectura (adaptada a los ejercicios de clase)

**Acuerdo vigente del 3 de diciembre de 2026:** router → controlador → modelo. El controlador realiza validaciones, bcryptjs y consultas MongoDB, como API-Deportes. `services/` se reserva para APIs externas y no interviene en registro/login. `middleware/encodeToken.js` firma el JWT con `jwt-simple`; `middleware/auth.js` valida el token y el rol en las rutas protegidas (T6). La evidencia de conformidad se registra por TC en [tasks.md](tasks.md); este plan no afirma el estado actual de Jira. El formato de errores uniforme y los roles corresponden a los requisitos propios de SneakerZone.

Se conserva el diseño cliente-servidor y las tres colecciones, pero se adopta la **estructura de carpetas, el estilo de rutas y los nombres de capas usados por el profesor**. La nomenclatura de endpoints de clase (`alta`, `obtenerVarios`, `obtenerUno`, `actualizar`, `baja`) es una adaptación técnica del contrato del plan anterior, **no una historia o requisito nuevo**.

```text
Navegador → mi-react (React + Vite)
  App.jsx → components/ (vistas y protección de rutas)
          → Models/ (caché temporal de productos/proveedores)
          → data/api.js (fetch y Authorization: Bearer <token>)
                       ↓ HTTP/JSON
                 backend/app.js  (monta router en /api)
                   ↓ routers/rutas.js
             decodeToken → verificarAdministrador (solo CRUD)
                   ↓ control/ (req/res)
                   ↓ modelo/ (Mongoose)
                     MongoDB
               usuarios | proveedores | productos
```

- `POST /api/login` es público; `POST /api/usuarios/registro` requiere `decodeToken` y `verificarAdministrador` (RF-01, RF-03, RF-31). Las demás rutas de negocio también requieren autenticación según su rol.
- Las rutas del catálogo usan únicamente `decodeToken`; las operaciones CRUD administrativas aplican **además** `verificarAdministrador` (RF-09, RF-30).
- La aplicación React restringe pantallas por sesión/rol, pero la autorización real se valida en Express (RNF-02, RNF-03).
- No se incorpora compra, carrito ni CRUD de usuarios. La autenticación consulta internamente un usuario, sin exponer endpoints para listarlos, editarlos o borrarlos (RF-04).

## 3. Estructura de módulos y carpetas (igual a los ejemplos de clase)

Los nombres `config`, `control`, `middleware`, `modelo`, `routers`, `services`, `app.js`, `mi-react`, `src/components` y `src/data` provienen de las capturas de los proyectos **Deportes** y **Guitarra**. La carpeta adicional `src/Models` sigue la nueva indicación del profesor y contiene caché del frontend, no esquemas de base de datos. Los archivos con nombres SneakerZone son propuestas concretas de esta implementación.

```text
sneakerzone/
├── specs/
│   └── 001-sneakerzone-mvp/
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md                  # fase SDD posterior
├── backend/
│   ├── config/
│   │   └── db.js              # conexión Mongoose
│   ├── control/
│   │   ├── usuarioControl.js         # registrarUsuario, iniciarSesion
│   │   ├── proveedorControl.js       # endpoints de proveedor
│   │   └── productoControl.js        # endpoints de producto
│   ├── imagenes/                     # carpeta del ejemplo; no requerida para URL de imagen
│   ├── middleware/
│   │   ├── encodeToken.js            # firma JWT en T5, igual que clase
│   │   ├── auth.js                   # decodeToken y verificarAdministrador previstos en T6
│   │   └── errores.js                # manejo unificado 400,401,403,404,409,500
│   ├── modelo/
│   │   ├── usuario.js
│   │   ├── proveedor.js
│   │   └── producto.js
│   ├── routers/
│   │   └── rutas.js                  # todas las rutas como en clase
│   ├── services/                    # solo integraciones con APIs externas
│   ├── .env                          # local; ignorado por Git
│   ├── .gitignore
│   ├── app.js                        # express, middlewares, /api y conexión
│   ├── package.json
│   ├── package-lock.json
│   └── README.md
└── frontend/
    └── mi-react/
        ├── public/
        │   ├── img/                  # imágenes públicas si se utilizan
        │   └── favicon.svg
        ├── src/
        │   ├── assets/
        │   ├── components/
        │   │   ├── Login.jsx
        │   │   ├── AltaClienteAdmin.jsx
        │   │   ├── Catalogo.jsx
        │   │   ├── DetalleProducto.jsx
        │   │   ├── AdminProveedores.jsx
        │   │   ├── AdminProductos.jsx
        │   │   └── RutaProtegida.jsx
        │   ├── data/
        │   │   ├── api.js            # cliente HTTP con JWT
        │   │   └── sesion.js         # sesión en memoria (sin usuarios hardcodeados)
        │   ├── Models/               # modelos frontend y caché en memoria (no MongoDB)
        │   │   ├── cache.js
        │   │   ├── productosModel.js
        │   │   └── proveedoresModel.js
        │   ├── App.jsx               # rutas públicas, catálogo y admin
        │   ├── App.css
        │   ├── index.css
        │   └── main.jsx
        ├── .gitignore
        ├── index.html
        ├── package.json
        ├── package-lock.json
        ├── vite.config.js
        └── README.md
```

`node_modules/` se genera al instalar dependencias y **no se sube a Git**. `backend/imagenes` se conserva como referencia a la práctica de clase, pero **no se usará `multiparty` ni se agregan endpoints de subir imágenes**: el modelo existente admite una URL opcional y no se necesita implementar carga de archivos (DT-09).

### 3.1 Responsabilidad y trazabilidad de módulos

| Módulo de clase adaptado | Responsabilidad | Historias | RF | RNF |
|---|---|---|---|---|
| `mi-react/src/components/Login.jsx`, `AltaClienteAdmin.jsx` | Login público y alta administrativa protegida | H1–H2 | RF-01–RF-07, RF-31 | RNF-01, RNF-05 |
| `mi-react/src/App.jsx`, `components/RutaProtegida.jsx`, `data/sesion.js` | Restringir navegación y cerrar sesión | H2–H4 | RF-07–RF-09, RF-14, RF-30 | RNF-02, RNF-03, RNF-05 |
| `mi-react/src/components/Catalogo.jsx`, `DetalleProducto.jsx` | Consultar, buscar y ver detalles | H3–H4 | RF-10–RF-14 | RNF-04, RNF-05 |
| `mi-react/src/components/AdminProveedores.jsx` | Formularios, listado y CRUD de proveedores | H5–H8 | RF-15–RF-20, RF-29–RF-30 | RNF-03, RNF-05, RNF-06 |
| `mi-react/src/components/AdminProductos.jsx` | Inventario, CRUD y selector de proveedor | H9–H12 | RF-21–RF-27, RF-29–RF-30 | RNF-03, RNF-05, RNF-06 |
| `mi-react/src/Models/{cache,productosModel,proveedoresModel}.js` | Reutilizar temporalmente consultas de catálogo y proveedores; invalidar tras cambios y limpiar al salir | H3–H4, H5–H12 | RF-10–RF-27, RF-30 | RNF-03–RNF-06 |
| `mi-react/src/data/api.js` | `fetch`, token, errores y peticiones a `/api` | H1–H12 | RF-01–RF-31 | RNF-02, RNF-05, RNF-07 |
| `routers/rutas.js` + `control/usuarioControl.js` | Registro y login, sin CRUD de usuarios | H1–H2 | RF-01–RF-09, RF-28, RF-31 | RNF-01–RNF-03, RNF-07 |
| `control/proveedorControl.js`, `modelo/proveedor.js` | CRUD; impedir baja si tiene productos | H5–H8 | RF-15–RF-20, RF-28–RF-30 | RNF-03, RNF-06, RNF-07 |
| `control/productoControl.js`, `modelo/producto.js` | CRUD, catálogo y proveedor obligatorio | H3–H4, H9–H12 | RF-10–RF-14, RF-21–RF-30 | RNF-03, RNF-04, RNF-06, RNF-07 |
| `middleware/auth.js` (`decodeToken`, `verificarAdministrador`) | Diferenciar 401 (sin sesión) de 403 (sin rol) | H2–H12 | RF-08–RF-09, RF-14, RF-30–RF-31 | RNF-02, RNF-03 |
| Pruebas automatizadas y evidencias (sin carpeta impuesta por el docente) | Demostrar H→RF→módulo→ruta→prueba | H1–H12 | RF-01–RF-31 | RNF-08 |

### 3.2 Caché en `src/Models` (decisión del frontend)

`src/Models` almacena **estado temporal en memoria de la aplicación**, no persiste registros de MongoDB y no necesita una dependencia externa. `data/api.js` concentra `fetch` y los encabezados JWT, mientras `Models/productosModel.js` y `Models/proveedoresModel.js` centralizan la lectura, reutilización e invalidación de respuestas. `Models/cache.js` propone TTL de 60 segundos y claves separadas según recurso, id y búsqueda.

**Flujo:** componente React → `Models` (si caché vigente, reutilizar) → `data/api.js` (si ausente/caducado) → backend protegido. Al crear/editar/eliminar productos, invalidar el catálogo, búsquedas y detalles; al modificar proveedores, invalidar también datos de productos que muestren proveedor. En logout, token inválido (401) o cambio de usuario, vaciar el caché. No almacenar JWT, contraseñas ni usuarios en Models. Tras caducidad, refrescar desde API; no afirmar que los datos sean siempre actuales si alguien modifica el servidor desde otro navegador.

**Comprobación:** una segunda apertura de catálogo con misma consulta antes de 60 s no vuelve a pedir datos; consulta distinta o caducada sí; un CRUD invalida los datos afectados; logout vacía el caché. Esto implementa H3–H4 y H5–H12, RF-10–RF-27, RF-30, RNF-03–RNF-06, y se documenta en tareas T16 y T19–T22. La seguridad permanece en backend.

## 4. Modelos MongoDB y relaciones

### 4.1 `usuarios` — solo creación (H1, H2; RF-01–RF-09, RF-28)

```js
{
  _id: ObjectId,
  nombre: String,          // obligatorio, trim
  correo: String,          // obligatorio, normalizado minúsculas, unique index
  passwordHash: String,    // obligatorio; nunca se retorna
  rol: 'cliente' | 'administrador', // alta administrativa: siempre 'cliente'
  createdAt: Date
}
```

- Operación de dominio expuesta: **Create** (`POST /api/usuarios/registro`). No `GET /usuarios/*`, `PATCH /usuarios/*`, `PUT /usuarios/*`, `DELETE /usuarios/*` ni perfil editable (RF-04).
- Login usa consulta interna `findOne({correo})` con selección de `passwordHash` solo en el controlador; no expone lectura arbitraria (RF-05, RF-06).
- `unique index` sobre `correo`; error de duplicado manejado como 409; uso de bcrypt para hash. El registro **ignora cualquier rol enviado** y fija `cliente` (RF-02, RF-03; RNF-01).
- El administrador inicial se incorpora mediante **script seguro `seedAdmin.js`** con credenciales suministradas por variables de entorno; no se habilita un endpoint de registro de administradores (RF-03, RF-31).

### 4.2 `proveedores` — CRUD administrativo (H5–H8; RF-15–RF-20, RF-28)

```js
{
  _id: ObjectId,
  nombreComercial: String, // requerido
  correoContacto: String, // requerido, correo válido
  telefono: String,       // requerido
  direccion: String,      // opcional
  createdAt: Date,
  updatedAt: Date
}
```

- `timestamps: true`. Validar obligatorios, `correoContacto` y normalizar espacios (RF-15, RF-20).
- Al eliminar, consultar por la existencia de un producto con `proveedorId = :id`; si hay, devolver **409 Conflict** sin borrar (RF-19).

### 4.3 `productos` — CRUD administrativo, lectura autenticada (H3–H4, H9–H12; RF-10–RF-14, RF-21–RF-28)

```js
{
  _id: ObjectId,
  nombre: String,        // requerido
  marca: String,         // requerido
  modelo: String,        // requerido
  talla: String,         // requerido, una talla por producto
  precio: Number,        // >= 0
  existencias: Number,   // entero >= 0
  descripcion: String,   // opcional
  imagen: String,     // opcional
  proveedorId: ObjectId, // ref: 'Proveedor', required
  createdAt: Date,
  updatedAt: Date
}
```

- Asociación **Proveedor 1:N Producto**: `productos.proveedorId → proveedores._id`. `usuarios` es una colección independiente destinada a identidad; **no inventar una relación obligatoria usuario-producto** (RF-27, RF-28).
- `required` y `ref` en Mongoose **no prueban por sí solos** la existencia del documento padre: el controlador verifica que el proveedor exista al crear y al cambiar `proveedorId` (RF-22, RF-24, RF-27).
- Impedir borrado de proveedor referenciado con comprobación en el controlador; prevenir carreras de concurrencia entre alta de producto y borrado de proveedor mediante transacciones MongoDB para esas operaciones críticas (requiere MongoDB en réplica/Atlas) o acordar y documentar una estrategia de serialización equivalente antes de producción (RNF-06).
- Búsqueda por nombre/marca con expresión regular escapada e insensible a mayúsculas; limitar tamaño del término para evitar expresiones costosas (RF-12; RNF-04).

### 4.4 Índices y comportamiento de datos

- `usuarios.correo`: único, minúsculas (RF-02).
- `productos.proveedorId`: índice para comprobar asociación y consultar productos (RF-19, RF-27).
- `productos.nombre`, `productos.marca`: índices de apoyo a consultas; validar su rendimiento con los volúmenes del RNF-04. La búsqueda `i` por regex puede no aprovechar plenamente índices normales: medir antes de optimizar.
- No habrá colecciones de pedidos, sesiones ni auditoría para el MVP. El cierre de sesión consiste en descartar las credenciales del cliente; **no revoca anticipadamente el JWT ya emitido** (RF-07).

## 5. Contrato HTTP según `routers/rutas.js` de clase (RF-01–RF-31)

Se mantiene el prefijo global `/api`, configurado en `app.js` con `app.use('/api', router)`. Dentro de `routers/rutas.js` se escriben las rutas **sin** ese prefijo, exactamente al estilo del ejemplo de Deportes. El contrato se cambió del estilo REST anterior (`/api/auth/registro`, `GET /api/productos`, `DELETE /api/productos/:id`) al estilo del profesor, **sin alterar los permisos ni las operaciones**.

| Método | Ruta dentro de `rutas.js` | URL completa | Middleware | Controlador | Historias / requisitos |
|---|---|---|---|---|---|
| POST | `/usuarios/registro` | `/api/usuarios/registro` | `decodeToken`, `verificarAdministrador` | `registrarUsuario` | H1; RF-01–RF-04, RF-31 |
| POST | `/login` | `/api/login` | público | `iniciarSesion` | H2; RF-05–RF-06, RF-31 |
| POST | `/proveedores/alta` | `/api/proveedores/alta` | `decodeToken`, `verificarAdministrador` | `crear` | H5; RF-15, RF-20, RF-30 |
| GET | `/proveedores/obtenerVarios` | `/api/proveedores/obtenerVarios` | `decodeToken`, `verificarAdministrador` | `obtenerVarios` | H6; RF-16, RF-30 |
| GET | `/proveedores/obtenerUno/:id` | `/api/proveedores/obtenerUno/:id` | `decodeToken`, `verificarAdministrador` | `obtenerUno` | H6; RF-16, RF-29–RF-30 |
| PUT | `/proveedores/actualizar/:id` | `/api/proveedores/actualizar/:id` | `decodeToken`, `verificarAdministrador` | `actualizar` | H7; RF-17, RF-20, RF-29–RF-30 |
| DELETE | `/proveedores/baja/:id` | `/api/proveedores/baja/:id` | `decodeToken`, `verificarAdministrador` | `eliminar` | H8; RF-18–RF-19, RF-29–RF-30 |
| POST | `/productos/alta` | `/api/productos/alta` | `decodeToken`, `verificarAdministrador` | `crear` | H9; RF-21–RF-22, RF-26–RF-27, RF-30 |
| GET | `/productos/obtenerVarios` | `/api/productos/obtenerVarios` | `decodeToken` | `obtenerVarios` | H3–H4, H10; RF-10, RF-12–RF-14, RF-23, RF-30 |
| GET | `/productos/obtenerUno/:id` | `/api/productos/obtenerUno/:id` | `decodeToken` | `obtenerUno` | H3, H10; RF-11, RF-14, RF-23, RF-29–RF-30 |
| PUT | `/productos/actualizar/:id` | `/api/productos/actualizar/:id` | `decodeToken`, `verificarAdministrador` | `actualizar` | H11; RF-24, RF-26–RF-27, RF-29–RF-30 |
| DELETE | `/productos/baja/:id` | `/api/productos/baja/:id` | `decodeToken`, `verificarAdministrador` | `eliminar` | H12; RF-25, RF-29–RF-30 |

**Búsqueda:** `GET /api/productos/obtenerVarios?buscar=running` filtra por nombre o marca, sin abrir una ruta pública (H4, RF-12). **Inventario:** el administrador reutiliza el endpoint de lectura de productos para su tabla; la seguridad depende del token, no de una segunda API (H10, RF-23). La lista de proveedores se solicita en el formulario de alta de producto con autorización administrativa (H9, RF-22). No hay endpoints de listado, actualización ni eliminación de usuarios (RF-04).

### 5.1 Router implementado (referencia del código revisado el 10/12/2026)

```js
const express = require('express');
const { registrarUsuario, iniciarSesion } = require('../control/usuarioControl');
const { decodeToken, verificarAdministrador } = require('../middleware/auth');

const productoControl = require('../control/productoControl');
const proveedorControl = require('../control/proveedorControl');

const router = express.Router();

// ---------------------------------------------------------------------------
// Rutas publicas de autenticacion (unicas sin decodeToken)
// ---------------------------------------------------------------------------
router.post(
  '/usuarios/registro',
  decodeToken,
  verificarAdministrador,
  registrarUsuario
);
router.post('/login', iniciarSesion);

// ---------------------------------------------------------------------------
// Rutas de productos (lectura: cualquier JWT válido; escritura: administrador)
// ---------------------------------------------------------------------------
router.get('/productos/obtenerVarios', decodeToken, productoControl.obtenerVarios);
router.get('/productos/obtenerUno/:id', decodeToken, productoControl.obtenerUno);
router.post('/productos/alta', decodeToken, verificarAdministrador, productoControl.crear);
router.put('/productos/actualizar/:id', decodeToken, verificarAdministrador, productoControl.actualizar);
router.delete('/productos/baja/:id', decodeToken, verificarAdministrador, productoControl.eliminar);

// ---------------------------------------------------------------------------
// Rutas de proveedores (todo el CRUD requiere JWT + administrador)
// ---------------------------------------------------------------------------
router.post('/proveedores/alta', decodeToken, verificarAdministrador, proveedorControl.crear);
router.get('/proveedores/obtenerVarios', decodeToken, verificarAdministrador, proveedorControl.obtenerVarios);
router.get('/proveedores/obtenerUno/:id', decodeToken, verificarAdministrador, proveedorControl.obtenerUno);
router.put('/proveedores/actualizar/:id', decodeToken, verificarAdministrador, proveedorControl.actualizar);
router.delete('/proveedores/baja/:id', decodeToken, verificarAdministrador, proveedorControl.eliminar);

module.exports = router;
```

Este código muestra **el contrato previsto**, no se afirma que ya esté implementado. Si el proyecto usa CommonJS en lugar de ES Modules, se adaptarán `import/export` a `require/module.exports` de forma uniforme, sin cambiar las rutas.

### 5.2 Respuestas y errores

```json
{ "error": { "codigo": "PROVEEDOR_EN_USO", "mensaje": "El proveedor tiene productos asociados" } }
```

| Estado | Cuándo aplica | Vinculación |
|---|---|---|
| 200 | Consulta, edición, baja o login exitosos | H2–H12 |
| 201 | Registro de usuario, proveedor o producto exitoso | H1, H5, H9 |
| 400 / 422 | Datos incompletos, `proveedorId` ausente/no válido, precio/stock inválido | RF-02, RF-20, RF-22, RF-26 |
| 401 | Token ausente/inválido/expirado, o credenciales inválidas | RF-05, RF-08, RF-14 |
| 403 | Usuario cliente intenta crear/editar/borrar productos o acceder al CRUD de proveedores | RF-09, RF-30 |
| 404 | Proveedor o producto inexistente | RF-29 |
| 409 | Correo duplicado o proveedor con productos asociados | RF-02, RF-19 |
| 500 | Fallo inesperado sin detalles internos | RNF-05 |

**Orden de control en rutas protegidas:** `decodeToken` → `verificarAdministrador` (solo rutas admin) → controlador → modelo. La validación de campos y la detección de errores pertenecen al controlador, de acuerdo con la separación del ejemplo. **`encodeToken` o la firma JWT solo se utilizan al iniciar sesión**, no como middleware de rutas protegidas.

## 6. Flujo JWT y rutas

1. Visitante sin sesión ve únicamente `/login` (React). El único endpoint público de negocio es `POST /api/login` (RF-31). No hay enlace ni ruta de alta administrativa.
2. Un administrador autenticado accede al alta administrativa y crea clientes con `rol=cliente` y `passwordHash`; se requieren token y permiso de administrador, sin iniciar automáticamente la sesión del cliente (H1, RF-01–RF-04).
3. Login valida correo y contraseña (`bcrypt.compare`), firma JWT con `{sub: usuario._id, rol: usuario.rol, exp}` y responde token (H2, RF-05–RF-06).
4. Frontend guarda sesión preferentemente en memoria; al recargar vuelve a pedir login. Esto limita persistencia del token y evita depender de almacenamiento local persistente; usar HTTPS en despliegue (RNF-02). En cada petición protegida agrega `Authorization: Bearer <JWT>`.
5. `decodeToken` valida firma y expiración; comprueba que la cuenta exista mediante consulta interna; `verificarAdministrador` aplica permiso por rol solo en rutas administrativas. Falta/token inválido → 401; rol sin autorización → 403 (RF-08–RF-09, RF-30).
6. Cliente navega a `/catalogo` y `/catalogo/:id` para consulta. Administrador también puede entrar en `/admin/proveedores` y `/admin/productos` (RF-10–RF-14, RF-15–RF-27).
7. Cerrar sesión elimina el token mantenido por la interfaz y redirige a `/login`; no se promete revocación de un JWT previo (RF-07).

**Configuración:** `JWT_SECRET`, `JWT_EXPIRES_IN`, `MONGODB_URI`, `PORT`, `CLIENT_ORIGIN` y, solo para seed, `ADMIN_EMAIL`/`ADMIN_PASSWORD` en variables de entorno; `.env` fuera del control de versiones. El rol del token se confía únicamente tras verificar firma. Para reflejar cambios de rol (fuera de alcance) se exigiría diseño adicional.

## 7. Reglas de negocio críticas y consistencia

### 7.1 Alta de producto con proveedor obligatorio (H9; RF-21, RF-22, RF-27)

1. Verificar sesión y rol administrador.
2. Validar datos del producto, incluyendo `proveedorId` ObjectId no vacío.
3. Buscar `Proveedor.exists({_id: proveedorId})`; si no existe, rechazar sin insertar.
4. Crear producto con `proveedorId` y devolver 201.
5. Para evitar una inserción concurrente con el borrado del proveedor, coordinar altas y borrados de forma atómica (transacción o estrategia equivalente documentada). **No basta** `ref` ni la verificación de existencia aislada.

### 7.2 Actualizar producto cambiando proveedor (H11; RF-24, RF-26, RF-27)

Validar nuevos datos; si cambia `proveedorId`, verificar el nuevo proveedor existente antes de persistir. Para actualizaciones parciales no se expone PATCH; `PUT` recibe los datos editables completos. Conservar la referencia original si la operación falla.

### 7.3 Eliminar proveedor (H8; RF-18, RF-19)

Comprobar `Producto.exists({proveedorId: id})`; si hay al menos uno, responder 409 sin eliminar. Si no existe ninguno, eliminar proveedor. La comprobación y eliminación deben coordinarse con la creación de productos para mantener RNF-06. No hay borrado en cascada.

## 8. Decisiones técnicas y justificación

| ID | Decisión | Motivación | Vinculación |
|---|---|---|---|
| DT-01 | React + Vite, `mi-react/src/components`, `src/data`, `App.jsx` | Reproducir la estructura de Guitarra y separar vistas y peticiones | RF-10–RF-16, RF-23, RF-31; RNF-05, RNF-07 |
| DT-02 | API Node.js + Express con `app.js`, `routers/rutas.js`, `control/`, `services/`, `modelo/` | Reproducir el proyecto Deportes y separar interfaz, negocio y seguridad | RF-08–RF-09, RF-28–RF-30; RNF-03, RNF-07 |
| DT-03 | MongoDB + Mongoose, tres modelos | Persistencia y validaciones de esquema | RF-28; RNF-06, RNF-07 |
| DT-04 | `bcryptjs` + `jwt-simple` y JWT firmado con expiración | Proteger contraseñas y autorizar peticiones | RF-05–RF-09; RNF-01–RNF-03 |
| DT-05 | Roles `cliente`, `administrador` y validación backend | No otorgar permisos por pantalla/inputs del cliente | RF-03, RF-09, RF-30 |
| DT-06 | CRUD solo Proveedor/Producto; Usuario solo Create | Cumplir el alcance exacto del profesor | RF-01–RF-04, RF-15–RF-27 |
| DT-07 | Referencia obligatoria `producto.proveedorId`, sin cascada | Evitar productos huérfanos | RF-19, RF-21–RF-22, RF-24, RF-27; RNF-06 |
| DT-08 | Cuenta admin creada por script, no alta administrativa | Evitar escalamiento de privilegios | RF-03, RF-31 |
| DT-09 | Una talla por registro, imagen vía URL opcional | Limitar alcance del MVP | RF-10, RF-26, RF-28 |
| DT-10 | Pruebas API + frontend + verificación RF por RF | Trazabilidad auditable | RF-01–RF-31; RNF-08 |
| DT-11 | Token en memoria del frontend (`src/data/sesion.js`) | Evitar persistencia de credencial en navegador; login tras recarga | RF-07–RF-08; RNF-02 |
| DT-12 | Rutas `/alta`, `/obtenerVarios`, `/obtenerUno/:id`, `/actualizar/:id`, `/baja/:id` | Alinear endpoints con `routers/rutas.js` visto en clase | RF-15–RF-27, RF-29–RF-30 |
| DT-14 | `mi-react/src/Models` con caché en memoria, TTL 60 s e invalidación tras CRUD/logout | Reducir peticiones repetidas sin sustituir seguridad ni persistencia | RF-10–RF-27, RF-30; RNF-03–RNF-06 |
| DT-13 | `decodeToken` + `verificarAdministrador` | Reutilizar autenticación del ejemplo y añadir autorización de rol exigida por el spec | RF-08–RF-09, RF-30; RNF-02–RNF-03 |

## 9. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación | Trazabilidad |
|---|---|---|---|
| Producto huérfano por operaciones concurrentes | Alta | Transacción MongoDB o coordinación atómica de alta/borrado; prueba de concurrencia | RF-19, RF-27; RNF-06 |
| Escalamiento a admin por payload de registro | Alto | Forzar `cliente` server-side; probar `rol=administrador` | RF-03, RF-09 |
| Credenciales expuestas o JWT vencido | Alto | Hash, secreto por entorno, expiración, pruebas 401, TLS en despliegue | RF-05–RF-08; RNF-01–RNF-03 |
| Intentos de editar/eliminar usuarios | Medio | No crear rutas; pruebas a métodos prohibidos | RF-04 |
| Búsqueda lenta o regex sin escape | Medio | Escapar término, límite de longitud, medir P95 con 500 productos | RF-12; RNF-04 |
| Datos inválidos o errores confusos | Medio | Validación frontend/backend; errores JSON en español sin filtrar información | RF-02, RF-20, RF-26; RNF-05 |
| Entorno MongoDB no soporta transacciones | Alto | Usar Atlas/réplica local o acordar estrategia consistente antes de implementar operaciones concurrentes | RF-19, RF-27; RNF-06 |
| Desalineación entre spec, plan y tests | Alto | Matriz abajo, revisión de IDs y actualización spec primero | RNF-08 |

## 10. Estrategia de pruebas y evidencias

- **Backend:** pruebas de integración con Supertest y base de pruebas aislada; probar respuestas, permisos, persistencia y relaciones. Crear fixtures de usuario cliente, administrador y proveedores/productos.
- **Frontend:** Vitest + React Testing Library para inicio, alta administrativa, catálogo, búsquedas, estado vacío, rutas protegidas, gestión administrativa y mensajes de error.
- **Integridad:** probar producto sin `proveedorId`, `proveedorId` malformado/inexistente, cambio a proveedor inexistente, eliminación de proveedor ocupado, y posible concurrencia entre alta y borrado.
- **Seguridad:** intentar alta anónima o asignación de rol administrador, credenciales erróneas, JWT ausente/vencido/firma alterada, cliente invocando endpoints de admin y ausencia de endpoints de actualización/eliminación/listado de usuarios.
- **Rendimiento:** entorno local con 100 usuarios, 100 proveedores y 500 productos; medir P95 de consultas sin red externa, objetivo <2 s (RNF-04).
- **Evidencia SDD:** un caso de prueba o evidencia manual reproducible por cada RF, relacionado con H y RNF; la siguiente etapa [tasks.md](tasks.md) deberá conservar identificadores (RNF-08).

### 10.1 Matriz de trazabilidad completa (spec → plan → validación)

| Historia | Requisitos funcionales del spec | Apartado del plan | Prueba / evidencia prevista |
|---|---|---|---|
| H1 | RF-01–RF-04, RF-28, RF-31 | 3, 4.1, 5, 6 | Alta administrativa correcta, correo repetido, intento anónimo rechazado, ausencia de CRUD usuarios |
| H2 | RF-05–RF-09, RF-30–RF-31 | 3, 5, 6 | Login correcto/erróneo, cierre sesión, 401, 403 |
| H3 | RF-10–RF-11, RF-13–RF-14, RF-30 | 3, 4.3, 5, 6 | Listado/detalle, vacío, sin JWT |
| H4 | RF-12–RF-14, RF-30 | 3, 4.3, 5 | Buscar nombre/marca case-insensitive, sin coincidencias, 401 |
| H5 | RF-15, RF-20, RF-28, RF-30 | 3, 4.2, 5 | Crear proveedor válido/invalidado; permisos |
| H6 | RF-16, RF-29–RF-30 | 3, 4.2, 5 | Listar, detalle, 404 y permisos |
| H7 | RF-17, RF-20, RF-29–RF-30 | 3, 4.2, 5 | Actualizar, validar, 404 y relación conservada |
| H8 | RF-18–RF-19, RF-29–RF-30 | 3, 4.2, 5, 7.3 | Borrar libre, bloquear proveedor vinculado (409), 404 |
| H9 | RF-21–RF-22, RF-26–RF-28, RF-30 | 3, 4.3, 5, 7.1 | Alta vinculada, alta sin proveedor, campos inválidos |
| H10 | RF-23, RF-29–RF-30 | 3, 4.3, 5 | Inventario con proveedor, detalle, 404 |
| H11 | RF-24, RF-26–RF-27, RF-29–RF-30 | 3, 4.3, 5, 7.2 | Editar y reasignar a existente, rechazar inexistente |
| H12 | RF-25, RF-29–RF-30 | 3, 4.3, 5 | Borrar producto, verificar catálogo, 404 |



## 11. Correspondencia directa: ejemplos de clase → SneakerZone

| Elemento observado | Adaptación | Por qué no cambia el [spec.md](spec.md) |
|---|---|---|
| `Deportes/routers/rutas.js` | `backend/routers/rutas.js` | El contrato de API se expresa con los nombres del profesor; conserva operaciones RF |
| `/usuarios/registro` y `/login` públicos | Las mismas rutas bajo prefijo `/api` | Registro e inicio de sesión, únicos accesos sin JWT (H1–H2) |
| `decodeToken` en deportes, equipos y jugadores | `decodeToken` en proveedores y productos | Todas las rutas de consulta/administración están protegidas (RF-08, RF-14) |
| CRUD `/alta`, `/obtenerVarios`, `/obtenerUno/:id`, `/actualizar/:id`, `/baja/:id` | Misma convención para proveedores y productos | Dos CRUD completos, usuarios sin actualizar/eliminar |
| `config`, `control`, `modelo`, `middleware`, `routers`, `services` | Mismas carpetas backend | Es solo una reorganización técnica |
| `mi-react/src/components`, `src/data`, `src/Models`, `App.jsx`, `main.jsx` | Misma disposición frontend | Vistas y llamadas API para el mismo alcance |
| `multiparty` y subida de imagen de equipos | **No se añade** al MVP | El spec permite URL opcional; carga binaria de imágenes no es un requisito |
| El ejemplo verifica token, pero no presenta permiso admin en la captura | `verificarAdministrador` después de `decodeToken` | Es necesario para RF-09 y RF-30, sin debilitar seguridad |

## 12. Verificación de alineación con la especificación y el repositorio

- **H1–H2:** `POST /api/usuarios/registro`, `POST /api/login`; `usuarioControl.js`, `modelo/usuario.js`; pruebas de alta administrativa, inicio de sesión, hash y JWT (RF-01–RF-09, RF-31).
- **H3–H4:** `GET /api/productos/obtenerVarios?buscar=` y `/obtenerUno/:id`; `Catalogo.jsx`, `DetalleProducto.jsx`; pruebas de búsqueda y bloqueo sin token (RF-10–RF-14).
- **H5–H8:** cinco endpoints `/api/proveedores/...`; `AdminProveedores.jsx`, controlador y modelo; probar CRUD y rechazo 409 de borrado con productos (RF-15–RF-20, RF-29–RF-30).
- **H9–H12:** cinco endpoints `/api/productos/...`; `AdminProductos.jsx`, controlador y modelo; probar CRUD, existencia de proveedor en alta/edición y bloqueo sin rol (RF-21–RF-27, RF-29–RF-30).
- **Transversales:** tres colecciones (RF-28), 404 por ID inexistente (RF-29), autorización por rol (RF-30), solo login público (RF-31); RNF-01–RNF-08 se validan con las pruebas de seguridad, datos, accesibilidad, errores, rendimiento y trazabilidad de la sección 10.

**Control de cambios SDD:** Este plan se sincronizó con el [spec.md](spec.md) de la versión 001: el contrato de endpoints `/api/login`, `/api/usuarios/registro`, `/api/proveedores/{alta,obtenerVarios,obtenerUno/:id,actualizar/:id,baja/:id}` y `/api/productos/{alta,obtenerVarios,obtenerUno/:id,actualizar/:id,baja/:id}` está documentado en ambos. Se mantienen H1–H12, RF-01–RF-31, RNF-01–RNF-08 y la prohibición de CRUD de usuarios. Los identificadores TC-01 a TC-31 son el contrato de verificación; los archivos existentes y sus resultados conocidos se distinguen de los casos pendientes en [tasks.md](tasks.md).


## 13. Convención de evidencias compartida con [spec.md](spec.md)

La especificación establece `TC-01` a `TC-31` para verificar individualmente `RF-01` a `RF-31`. El [tasks.md](tasks.md) podrá agrupar varias comprobaciones en una tarea, pero deberá mencionar todos los identificadores RF y TC afectados. Los escenarios RNF-01–RNF-08 también requieren evidencia explícita; no se considerarán pruebas realizadas hasta contar con ejecuciones o registros verificables. **Este documento es un plan, no código ya implementado.**

**Criterio de conformidad:** no incorporar endpoints distintos de los doce del apartado 5, salvo cambios aprobados primero en [spec.md](spec.md); no exponer operaciones `GET/PUT/PATCH/DELETE` de usuarios; no habilitar consulta anónima del catálogo; no registrar productos sin proveedor existente; no eliminar un proveedor referenciado.


## Organización del equipo y control de versiones (actualización 7 de diciembre de 2026)

| Clave | Integrante | Área principal | Rama individual |
|---|---|---|---|
| A | Rogelio (líder) | Usuarios, productos, integración y pruebas | `rogelio` |
| B | Ángel | Seguridad, proveedores y pruebas | `angel` |
| C | Luz María | React/Vite, interfaz, caché y pruebas | `luz-maria` |
| D | Andrew Morales | Alta de proveedores, pruebas, documentación y accesibilidad | Rama personal por confirmar con el equipo (no inventar nombre) |

**Modelo Git:** `main` (rama estable equivalente a *master* del ejemplo docente) ← `develop` (integración y pruebas) ← ramas personales. Cada persona conserva una rama de trabajo; Pull Request a `develop`, revisión por otra persona y merge tras autorización. Tras probar la integración, Pull Request `develop` → `main` para liberar una versión. La creación de la rama `develop` y la protección de ramas se verifican en GitHub; documentar este flujo no significa que esté configurado automáticamente.

**Plan Jira:** se conservan los sprints 01–04 (30 de noviembre–3 de diciembre) y las tareas verificadas T1–T6 y T16. Se redistribuyen 32 tareas pendientes en los sprints 05–12 (4–11 de diciembre): una por integrante y día, con responsables y evidencias reales. Se conservan H1–H12, RF-01–RF-31, RNF-01–RNF-08 y tres colecciones; se amplía la planificación de T28 a T39. Los sprints pasados no se deben declarar ejecutados si no hay pruebas de ello. Fuente de asignaciones: tablero Jira SNK.

**Regla docente vigente:** las cuentas de cliente las crea un administrador autenticado; no hay registro público ni botón «Crear cuenta» en Login. Las pruebas TC-01 a TC-04 se interpretan como creación administrativa autorizada, validación y rechazo de intentos anónimos/elección de rol.

**Revisión de plan:** los módulos actuales permanecen bajo CommonJS en backend; la responsabilidad de T8 se transfirió a Andrew y se añadieron T29–T39 para pruebas, documentación, integración y accesibilidad. El alcance funcional y las tres colecciones no cambian.


## Auditoría de implementación y evidencia (10/12/2026)

Esta sección distingue la arquitectura objetivo del código presente. Las secciones anteriores conservan el diseño; no todos los componentes propuestos existen todavía. Las claves, commits y criterios de cierre están en [TASK](tasks.md).

| Historias / RF | Código presente y responsabilidad | Prueba/evidencia y estado |
|---|---|---|
| H1; RF-01–RF-04, RF-31 | [usuarioControl](../../backend/control/usuarioControl.js), [router](../../backend/routers/rutas.js): alta administrativa con rol cliente | Permisos cubiertos parcialmente en [permisos.test.js](../../backend/test/permisos.test.js); alta de clientes visual y TC completos requieren evidencia T17/T23 |
| H2; RF-05–RF-09 | [Login](../../frontend/mi-react/src/components/Login.jsx), [sesión](../../frontend/mi-react/src/data/sesion.js), [auth](../../backend/middleware/auth.js), [encodeToken](../../backend/middleware/encodeToken.js) | Pruebas de permisos existentes y login real en T32; logout/caché y redirección 401 por verificar |
| H3–H4; RF-10–RF-14 | [Catalogo](../../frontend/mi-react/src/components/Catalogo.jsx), [DetalleProducto](../../frontend/mi-react/src/components/DetalleProducto.jsx), [productosModel](../../frontend/mi-react/src/Models/productosModel.js), [productoControl](../../backend/control/productoControl.js) | [catalogo.integracion.test.js](../../backend/test/catalogo.integracion.test.js); T32 ejecutada, evidencia visual declarada por usuario en Jira |
| H5–H8; RF-15–RF-20 | [AdminProveedores](../../frontend/mi-react/src/components/AdminProveedores.jsx), [proveedoresModel](../../frontend/mi-react/src/Models/proveedoresModel.js), [proveedorControl](../../backend/control/proveedorControl.js) | [proveedorControl.test.js](../../backend/test/proveedorControl.test.js) no cubre por sí solo todo el CRUD; T24 debe aportar 409 y concurrencia real |
| H9–H12; RF-21–RF-27, RF-29, RF-30 | [productoControl](../../backend/control/productoControl.js): CRUD API implementado; [App](../../frontend/mi-react/src/App.jsx): panel visual provisional | T13–T15 y permisos con evidencia parcial; T22/T25 deben acreditar CRUD visual y casos completos |
| RNF-01–RNF-03 | Hash, JWT y roles en controladores/middleware | Permisos y login de T32; no extrapolar a todo TC de autenticación |
| RNF-04–RNF-05 | Catálogo, estilos y caché existentes | Falta evidencia P95, accesibilidad y pruebas visuales detalladas de T26 |
| RNF-06 | Modelos y transacciones coordinadas T11/T13/T14 | Protocolo implementado; la prueba concurrente real se registra en T24 |
| RNF-07–RNF-08 | Lockfiles, documentos SDD en sus ubicaciones originales, pruebas existentes y registro de Git | Versiones revisadas documentalmente; compilación, ejecución final y cierre Jira requieren evidencias T27/T38/T39 |

El código guarda la sesión en sessionStorage; los módulos Models no son modelos MongoDB. El diseño exige limpieza de caché tras logout/401 y cambios de cuenta, pero esa exigencia no se considera aprobada sin evidencia. El catálogo React actualmente restringe a cliente, aunque la API admite también administrador; esta diferencia no modifica el contrato de SPEC.
