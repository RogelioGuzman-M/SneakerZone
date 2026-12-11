# Spec 001 — MVP de SneakerZone

> Documentación SDD de entrega. Actualizada el 10/12/2026 mediante inspección del repositorio; esta revisión documental no ejecuta pruebas ni consulta el estado actual de Jira.
>
> Cadena verificable: [CONSTITUTION.md](../../CONSTITUTION.md) → [spec.md](spec.md) → [plan.md](plan.md) → [tasks.md](tasks.md) → código, TC, evidencia y commit/PR. [AGENT.md](../../AGENT.md) define la colaboración; [README.md](../../README.md), la instalación y uso.

## Contexto y objetivo
SneakerZone es una aplicación web para consultar un catálogo de tenis deportivos y casuales. El objetivo del MVP es que las cuentas sean creadas por administradores y los clientes puedan **iniciar sesión y consultar o buscar tenis**, sin realizar compras. Los administradores mantendrán el catálogo mediante la gestión de **proveedores** y **productos**. Se utilizará Spec-Driven Development (SDD) para definir comportamientos verificables antes de la implementación.

La aplicación tendrá **tres colecciones en MongoDB: `usuarios`, `proveedores` y `productos`**. El **CRUD completo se implementará únicamente en `proveedores` y `productos`**. En `usuarios` **solo se permitirá crear cuentas**; no habrá funcionalidades ni endpoints para editar, eliminar o administrar usuarios mediante CRUD. El inicio de sesión consultará internamente la cuenta existente para validar las credenciales, pero esto no constituye una operación de consulta de usuarios expuesta al cliente.

**Regla principal de negocio:** ningún producto podrá darse de alta si antes no existe un proveedor válido al que asociarlo. La API validará esta regla y conservará la integridad de la relación.

Tecnologías previstas: **React con Vite y Bootstrap** (frontend), **Node.js y Express** (API), **MongoDB con Mongoose** (persistencia) y **JWT** (autenticación y autorización). Las versiones objetivo y comprobaciones de compatibilidad se especifican a continuación.

## Herramientas del frontend y versiones tecnológicas (decisión técnica vinculante)

El equipo utilizará **Bootstrap 5.3.9** como **único framework CSS** del MVP, integrado en React mediante clases CSS (`container`, `row`, `col`, `card`, `form-control`, `btn`, `table`, `alert`, etc.). **No se utilizará Tailwind CSS**, para evitar mantener dos sistemas de estilos durante los 15 días del proyecto. Los estilos particulares se definirán en `src/App.css` e `src/index.css`. Se priorizarán componentes React y el uso de Bootstrap CSS; no se dependerá del JavaScript imperativo de Bootstrap para controlar estado en React. **React Router DOM** se utilizará para las rutas del navegador y `fetch` nativo para consumir la API con `Authorization: Bearer <JWT>`.

**Ajuste de arquitectura (3 de diciembre de 2026):** se sigue API-Deportes: CommonJS, lógica de MongoDB y autenticación en `control/`, firma JWT en `middleware/encodeToken.js` con `jwt-simple`, y `services/` reservado para APIs externas. Se conserva el contrato de SneakerZone (`nombre`, `correo`, `passwordHash`, roles y tres colecciones). Los parches instalados compatibles se registran en `package-lock.json`.

### Versiones registradas en el proyecto

La tabla se obtiene de package.json y package-lock.json del repositorio el 10/12/2026. Los rangos declarados se distinguen de las versiones resueltas. Entorno de referencia del equipo: Node.js 24.11.1 y npm 11.6.2; confirmar con node --version y npm --version. La versión del servidor MongoDB depende del clúster y no se inspeccionó en esta revisión. Las transacciones requieren Atlas o réplica local.

| Capa | Paquete | Rango declarado | Versión fijada en lockfile |
|---|---|---|---|
| Frontend | `react` | `^19.1.1` | `19.3.1` |
| Frontend | `react-dom` | `^19.1.1` | `19.3.1` |
| Frontend | `vite` | `^7.1.7` | `7.3.8` |
| Frontend | `@vitejs/plugin-react` | `^5.0.3` | `5.2.0` |
| Frontend | `react-router-dom` | `^7.18.7` | `7.18.7` |
| Frontend | `bootstrap` | `^5.3.9` | `5.3.9` |
| Backend | `express` | `^5.3.0` | `5.3.0` |
| Backend | `mongoose` | `^9.13.2` | `9.13.2` |
| Backend | `jwt-simple` | `^0.6.1` | `0.6.1` |
| Backend | `bcryptjs` | `^3.0.3` | `3.0.3` |
| Backend | `dotenv` | `^18.0.10` | `18.0.10` |
| Backend | `cors` | `^2.8.5` | `2.8.6` |

### Arquitectura frontend: carpeta `src/Models` y caché de consulta

Para seguir la estructura solicitada en clase, el frontend incluirá **`frontend/mi-react/src/Models/`**. Estos modelos son **módulos JavaScript de estado y caché en memoria del navegador**, **no** modelos Mongoose ni colecciones adicionales de MongoDB. `src/data/api.js` seguirá realizando las solicitudes HTTP; `Models` reutilizará temporalmente respuestas ya obtenidas para evitar peticiones duplicadas.

- `Models/productosModel.js`: caché de catálogo, resultados de búsqueda y detalle de productos (H3–H4, H10; RF-10–RF-14, RF-23; RNF-04).
- `Models/proveedoresModel.js`: caché del listado y detalle de proveedores **solo para administradores**, incluida la lista usada en el selector del formulario de productos (H5–H12; RF-15–RF-27, RF-30; RNF-03, RNF-06).
- `Models/cache.js`: utilidades de caché en memoria con tiempo máximo de vigencia propuesto de **60 segundos**, lectura reutilizable, invalidación y limpieza (RNF-04, RNF-05).

**Reglas verificables:** tras una primera consulta exitosa, volver a la misma vista durante la vigencia del caché podrá reutilizar los datos sin repetir `fetch`; una búsqueda con parámetros diferentes usa una clave distinta. Tras crear, actualizar o eliminar productos se invalidan catálogo y detalles; tras modificar proveedores se invalidan proveedores y las vistas de productos que muestren su nombre. Al cerrar sesión, recibir 401 o cambiar de cuenta se limpia el caché. **Los tokens, contraseñas y datos personales de usuarios no se almacenan en `Models`**. Si caduca el caché o se actualizan datos desde otro cliente, se consulta nuevamente al backend. El caché no sustituye JWT, permisos ni validaciones del servidor: los datos reutilizados son solo una optimización de visualización. No se garantiza consulta sin conexión.

**Trazabilidad y comprobación:** H3–H4/H5–H12 → RF-10–RF-27, RF-30 → RNF-03–RNF-06 → módulos `Models` en [plan.md](plan.md) → tareas frontend T16, T19–T22 → pruebas de reutilización, vencimiento, invalidación y limpieza al cerrar sesión en [tasks.md](tasks.md). No se crea un RF nuevo ni una cuarta colección.

### Reglas de implementación visual y trazabilidad

- **H1–H2; RF-01–RF-09, RF-31; RNF-01–RNF-03, RNF-05:** formularios Bootstrap para alta administrativa de clientes/login, errores claros y permisos de acceso; redirección por rol tras autenticar. El rol se verifica siempre en el backend.
- **H3–H4; RF-10–RF-14; RNF-04–RNF-05:** catálogo responsive en tarjetas Bootstrap, buscador y detalle de tenis; estados de carga, error y vacío; sin carrito ni compra.
- **H5–H8; RF-15–RF-20; RNF-05–RNF-06:** formulario y tabla Bootstrap para CRUD de proveedores, incluida la advertencia al intentar eliminar uno referenciado.
- **H9–H12; RF-21–RF-27; RNF-05–RNF-06:** formulario y tabla Bootstrap para CRUD de productos, con selector obligatorio de proveedor existente y validación en el servidor.
- **H1–H12; RF-28–RF-31; RNF-07–RNF-08:** mantener la estructura acordada `frontend/mi-react/src/{components,data,Models}` y `backend/{config,control,middleware,modelo,routers,services}`; no crear nuevas colecciones, operaciones de usuario ni rutas fuera de la especificación.

**Verificación de versiones:** el equipo deberá conservar `frontend/mi-react/package.json`, `frontend/mi-react/package-lock.json`, `backend/package.json` y `backend/package-lock.json`; documentar resultados de `node --version`, `npm --version` y `npm ls --depth=0`; y ejecutar compilación del frontend, arranque de API, conexión MongoDB, login y consultas protegidas como evidencia de compatibilidad. Esta verificación se asociará a **RNF-07 y RNF-08** en Jira y [tasks.md](tasks.md).

## Usuarios / actores
- **Persona sin autenticar:** solo puede acceder a **Iniciar sesión**; no dispone de alta administrativa ni puede consultar el catálogo, proveedores o productos.
- **Cliente autenticado:** puede consultar el catálogo, buscar por nombre o marca, ver detalles y cerrar sesión. **No puede editar ni eliminar su cuenta**, ni crear, actualizar o eliminar proveedores o productos.
- **Administrador autenticado:** puede consultar el catálogo y realizar el **CRUD completo de proveedores y productos**. No puede actualizar ni eliminar usuarios, ni hacerlo sobre su propia cuenta. La primera cuenta administradora se crea mediante un procedimiento inicial controlado, no a través del alta administrativa.

## Historias de usuario
- **H1:** Como administrador quiero crear cuentas de cliente para que estas personas puedan ingresar a SneakerZone.
- **H2:** Como usuario registrado quiero iniciar y cerrar sesión para acceder solo a las funciones autorizadas.
- **H3:** Como cliente autenticado quiero consultar el catálogo y los detalles de los tenis para conocer los productos disponibles.
- **H4:** Como cliente autenticado quiero buscar tenis por nombre o marca para encontrar productos de mi interés.
- **H5:** Como administrador quiero registrar proveedores para poder asociarlos a los productos.
- **H6:** Como administrador quiero consultar la lista y el detalle de proveedores para conocer quién suministra los tenis.
- **H7:** Como administrador quiero actualizar los datos de un proveedor para mantener correcta su información.
- **H8:** Como administrador quiero eliminar proveedores que ya no se utilizan, siempre que no tengan productos asociados.
- **H9:** Como administrador quiero registrar tenis y asignarles un proveedor existente para incorporarlos al catálogo con trazabilidad.
- **H10:** Como administrador quiero consultar los productos y sus proveedores para revisar el inventario.
- **H11:** Como administrador quiero actualizar la información y el proveedor de un producto para mantener el catálogo al día.
- **H12:** Como administrador quiero eliminar un producto para retirarlo del catálogo.

## Requisitos funcionales (criterios de aceptación en EARS)

### Registro de usuarios (H1 — Solo Create)
<a id="rf-01"></a>

- **RF-01:** CUANDO un administrador autenticado envíe datos válidos para crear un cliente, EL SISTEMA creará un registro en `usuarios` con rol fijo `cliente` y confirmará el resultado.
<a id="rf-02"></a>

- **RF-02:** SI el correo ya existe, los campos requeridos están vacíos o los datos son inválidos, ENTONCES EL SISTEMA rechazará la creación e indicará el problema sin duplicar cuentas.
<a id="rf-03"></a>

- **RF-03:** SI se intenta crear una cuenta sin autorización administrativa o asignar el rol `administrador` por medio del alta de clientes, ENTONCES EL SISTEMA rechazará la solicitud no autorizada y garantizará que un alta autorizada tenga rol `cliente`.
<a id="rf-04"></a>

- **RF-04:** EL SISTEMA NO ofrecerá endpoints, formularios ni controles para **actualizar o eliminar usuarios**. Tampoco ofrecerá un listado o módulo de administración de usuarios. La verificación interna de credenciales no habilitará consultas arbitrarias a la colección.

### Autenticación y autorización (H2)
<a id="rf-05"></a>

- **RF-05:** CUANDO un usuario proporcione correo y contraseña correctos, EL SISTEMA validará las credenciales y emitirá un JWT firmado que incluya identificador del usuario, rol y expiración.
<a id="rf-06"></a>

- **RF-06:** SI las credenciales no son válidas, ENTONCES EL SISTEMA rechazará el inicio de sesión sin emitir un JWT ni revelar si el correo está registrado.
<a id="rf-07"></a>

- **RF-07:** CUANDO el usuario cierre sesión, LA INTERFAZ descartará sus credenciales de acceso y volverá al Login; un JWT emitido seguirá siendo válido hasta expirar, salvo implementación adicional de revocación.
<a id="rf-08"></a>

- **RF-08:** SI una solicitud protegida no presenta JWT, o el token es inválido, está expirado o hace referencia a una cuenta inexistente, ENTONCES EL SISTEMA responderá HTTP 401.
<a id="rf-09"></a>

- **RF-09:** SI un usuario autenticado no tiene el rol requerido para una operación administrativa, ENTONCES EL SISTEMA responderá HTTP 403 sin modificar registros.

### Catálogo para clientes (H3 y H4 — Read de productos)
<a id="rf-10"></a>

- **RF-10:** CUANDO un usuario autenticado abra el catálogo, EL SISTEMA mostrará los tenis registrados con nombre, marca, modelo, talla, precio, existencias e imagen opcional.
<a id="rf-11"></a>

- **RF-11:** CUANDO un usuario autenticado consulte el detalle de un tenis, EL SISTEMA presentará sus datos y el nombre del proveedor asociado.
<a id="rf-12"></a>

- **RF-12:** CUANDO un usuario autenticado busque por nombre o marca, EL SISTEMA mostrará coincidencias sin distinguir mayúsculas de minúsculas.
<a id="rf-13"></a>

- **RF-13:** SI el catálogo está vacío o una búsqueda no devuelve coincidencias, ENTONCES EL SISTEMA mostrará un mensaje de estado vacío comprensible.
<a id="rf-14"></a>

- **RF-14:** SI alguien sin JWT válido intenta consultar el catálogo o el detalle de un producto, ENTONCES EL SISTEMA denegará la solicitud y LA INTERFAZ lo dirigirá al Login.

### CRUD de proveedores (H5, H6, H7 y H8)
<a id="rf-15"></a>

- **RF-15 (Create, H5):** CUANDO un administrador envíe nombre comercial, correo de contacto y teléfono válidos, EL SISTEMA creará un proveedor y confirmará el registro.
<a id="rf-16"></a>

- **RF-16 (Read, H6):** CUANDO un administrador consulte proveedores, EL SISTEMA mostrará una lista y permitirá ver el detalle de cada proveedor registrado.
<a id="rf-17"></a>

- **RF-17 (Update, H7):** CUANDO un administrador modifique los datos permitidos de un proveedor con valores válidos, EL SISTEMA guardará los cambios sin romper las relaciones con sus productos.
<a id="rf-18"></a>

- **RF-18 (Delete, H8):** CUANDO un administrador confirme la eliminación de un proveedor **sin productos asociados**, EL SISTEMA eliminará el registro y confirmará la operación.
<a id="rf-19"></a>

- **RF-19 (Integridad, H8 y H9):** SI un proveedor tiene uno o más productos asociados, ENTONCES EL SISTEMA **impedirá su eliminación** y explicará que primero deben eliminarse o reasignarse esos productos a otro proveedor existente.
<a id="rf-20"></a>

- **RF-20 (Validación, H5 y H7):** SI faltan datos obligatorios o el correo de contacto no tiene formato válido, ENTONCES EL SISTEMA rechazará la creación o actualización del proveedor sin guardar cambios parciales.

### CRUD de productos (H9, H10, H11 y H12)
<a id="rf-21"></a>

- **RF-21 (Create, H9):** CUANDO un administrador envíe un producto válido e indique el identificador de **un proveedor existente**, EL SISTEMA creará el producto con referencia a dicho proveedor y lo mostrará en el catálogo.
<a id="rf-22"></a>

- **RF-22 (Proveedor obligatorio, H9):** SI se intenta registrar un producto **sin proveedor, con un identificador inválido o con un proveedor inexistente**, ENTONCES EL SISTEMA rechazará el alta sin crear el producto.
<a id="rf-23"></a>

- **RF-23 (Read, H10):** CUANDO un administrador consulte el inventario o el detalle de un producto, EL SISTEMA mostrará sus datos, existencias y el proveedor asociado.
<a id="rf-24"></a>

- **RF-24 (Update, H11):** CUANDO un administrador actualice un producto con datos válidos, EL SISTEMA guardará los cambios; SI cambia su proveedor, EL SISTEMA verificará que el nuevo proveedor exista antes de guardar.
<a id="rf-25"></a>

- **RF-25 (Delete, H12):** CUANDO un administrador confirme la eliminación de un producto existente, EL SISTEMA eliminará el registro y dejará de mostrarlo en el catálogo.
<a id="rf-26"></a>

- **RF-26 (Validación, H9 y H11):** SI faltan campos obligatorios, la talla está vacía, el precio es negativo o las existencias no son un entero no negativo, ENTONCES EL SISTEMA rechazará la operación sin alterar registros.
<a id="rf-27"></a>

- **RF-27 (Integridad, H9 y H11):** EN TODO MOMENTO, cada producto almacenado DEBERÁ referenciar a un proveedor existente; la API comprobará la referencia al crear o actualizar y bloqueará cualquier eliminación de proveedor que la deje inválida.

### Persistencia, recursos inexistentes y accesos (H1–H12)
<a id="rf-28"></a>

- **RF-28:** EL SISTEMA almacenará datos en tres colecciones: `usuarios`, `proveedores` y `productos`, con los campos y relaciones definidos en esta especificación.
<a id="rf-29"></a>

- **RF-29:** SI se consulta, actualiza o elimina un proveedor o producto inexistente mediante una operación autorizada, ENTONCES EL SISTEMA responderá HTTP 404.
<a id="rf-30"></a>

- **RF-30:** EL SISTEMA exigirá JWT válido para consultar el catálogo y para todo el CRUD de proveedores y productos. Solo el administrador podrá crear, modificar o eliminar proveedores y productos; la consulta de proveedores será administrativa y la lectura de productos estará disponible para clientes y administradores autenticados.
<a id="rf-31"></a>

- **RF-31:** EL SISTEMA expondrá públicamente **solo el Login** (además de comprobaciones técnicas no sensibles, si existen). No mostrará un botón de registro; el alta de clientes requerirá JWT de administrador.

## Modelo de datos y relaciones

### Colección `usuarios`
- `_id`: ObjectId.
- `nombre`: String, obligatorio.
- `correo`: String, obligatorio y único (normalizado a minúsculas).
- `passwordHash`: String, obligatorio; no se guardará contraseña en texto plano.
- `rol`: Enum (`cliente`, `administrador`), obligatorio; el alta administrativa de clientes siempre asigna `cliente`.
- `createdAt`: Date.

**Operaciones permitidas:** creación de cuenta. El Login realiza búsqueda interna por correo para verificar credenciales. **No existen funciones públicas para listar, actualizar o eliminar usuarios.** La creación inicial del administrador se realiza por seed controlado.

### Colección `proveedores`
- `_id`: ObjectId.
- `nombreComercial`: String, obligatorio.
- `correoContacto`: String, obligatorio, formato correo.
- `telefono`: String, obligatorio.
- `direccion`: String, opcional.
- `createdAt`, `updatedAt`: Date.

**Operaciones permitidas:** CRUD completo para administrador autenticado.

### Colección `productos`
- `_id`: ObjectId.
- `nombre`: String, obligatorio.
- `marca`: String, obligatorio.
- `modelo`: String, obligatorio.
- `talla`: String, obligatorio (una talla por registro en este MVP).
- `precio`: Number, obligatorio, mayor o igual a cero.
- `existencias`: Number, entero mayor o igual a cero.
- `descripcion`: String, opcional.
- `imagen`: String, opcional.
- `proveedorId`: ObjectId, **obligatorio**, referencia a `proveedores._id`.
- `createdAt`, `updatedAt`: Date.

**Operaciones permitidas:** CRUD completo para administrador; solo lectura para cliente autenticado.

**Relación:** un **proveedor** puede estar asociado a **muchos productos** (`1:N`); cada **producto** pertenece a **un proveedor existente**. No se permite un producto huérfano.

## Matriz de trazabilidad
| Historia | Requisitos funcionales | Requisitos no funcionales |
|---|---|---|
| H1 — Registrar cuenta | RF-01 a RF-04, RF-28, RF-31 | RNF-01, RNF-04, RNF-05, RNF-07, RNF-08 |
| H2 — Sesión JWT | RF-05 a RF-09, RF-30, RF-31 | RNF-01, RNF-02, RNF-03, RNF-05, RNF-07, RNF-08 |
| H3 — Consultar catálogo | RF-10, RF-11, RF-13, RF-14, RF-30 | RNF-02, RNF-03, RNF-04, RNF-05, RNF-08 |
| H4 — Buscar tenis | RF-12 a RF-14, RF-30 | RNF-02, RNF-03, RNF-04, RNF-05, RNF-08 |
| H5 — Crear proveedor | RF-15, RF-20, RF-28, RF-30 | RNF-02, RNF-03, RNF-05, RNF-06, RNF-08 |
| H6 — Leer proveedor | RF-16, RF-29, RF-30 | RNF-02, RNF-03, RNF-04, RNF-05, RNF-08 |
| H7 — Actualizar proveedor | RF-17, RF-20, RF-29, RF-30 | RNF-02, RNF-03, RNF-05, RNF-06, RNF-08 |
| H8 — Eliminar proveedor | RF-18, RF-19, RF-29, RF-30 | RNF-02, RNF-03, RNF-05, RNF-06, RNF-08 |
| H9 — Crear producto | RF-21, RF-22, RF-26 a RF-28, RF-30 | RNF-02, RNF-03, RNF-05, RNF-06, RNF-08 |
| H10 — Leer inventario | RF-23, RF-29, RF-30 | RNF-02, RNF-03, RNF-04, RNF-05, RNF-08 |
| H11 — Actualizar producto | RF-24, RF-26, RF-27, RF-29, RF-30 | RNF-02, RNF-03, RNF-05, RNF-06, RNF-08 |
| H12 — Eliminar producto | RF-25, RF-29, RF-30 | RNF-02, RNF-03, RNF-05, RNF-06, RNF-08 |

## Requisitos no funcionales
<a id="rnf-01"></a>

- **RNF-01 — Protección de credenciales (H1, H2):** Las contraseñas deberán almacenarse con hash seguro (Argon2id o bcrypt), nunca en texto plano ni devueltas por la API.
<a id="rnf-02"></a>

- **RNF-02 — JWT (H2–H12):** Los JWT deberán estar firmados, incluir expiración y verificarse en el backend. El secreto se configurará por variables de entorno y no se publicará en el repositorio.
<a id="rnf-03"></a>

- **RNF-03 — Control de acceso (H2–H12):** El backend deberá validar autenticación y rol en cada ruta protegida: HTTP 401 para token ausente/inválido y HTTP 403 para permisos insuficientes.
<a id="rnf-04"></a>

- **RNF-04 — Rendimiento (H1–H4, H6, H10):** En entorno local de pruebas con hasta 100 usuarios, 100 proveedores y 500 productos, al menos el 95 % de las consultas deberá responder en menos de 2 segundos, excluyendo latencia de red externa.
<a id="rnf-05"></a>

- **RNF-05 — Usabilidad y validaciones (H1–H12):** La interfaz deberá estar en español, ser adaptable a escritorio y móvil y presentar errores claros sin exponer información sensible.
<a id="rnf-06"></a>

- **RNF-06 — Integridad referencial (H5, H7–H9, H11):** Todo `producto.proveedorId` deberá apuntar a un proveedor existente; no se admitirán productos sin proveedor ni eliminación de proveedores referenciados.
<a id="rnf-07"></a>

- **RNF-07 — Tecnologías y persistencia (H1–H12):** Se utilizarán las herramientas y versiones objetivo de la sección «Herramientas del frontend y versiones tecnológicas», incluyendo Bootstrap 5.3.9; los datos se almacenarán en las tres colecciones definidas. Los paquetes instalados se fijarán en los archivos `package-lock.json` y se verificará su compatibilidad ejecutando frontend, backend y las operaciones principales.
<a id="rnf-08"></a>

- **RNF-08 — Verificabilidad SDD (H1–H12):** Cada RF deberá contar con pruebas o evidencias de validación y conservar trazabilidad con historias, tareas y commits.

## Casos límite
- Solicitud anónima de alta o intento de crear administrador desde el formulario de clientes → se rechaza; el alta autorizada asigna únicamente `cliente` (RF-03).
- Correo de usuario duplicado o contraseña inválida → se rechaza registro (RF-02).
- Intento de editar/eliminar usuarios, incluso el propio → no hay endpoints ni controles para hacerlo (RF-04).
- Credenciales incorrectas, JWT vencido o rol sin permisos → rechazo con 401/403 según corresponda (RF-06, RF-08, RF-09).
- Catálogo vacío o búsqueda sin resultados → mensaje de estado vacío (RF-13).
- Alta de producto sin proveedor seleccionado → rechazo (RF-22).
- Alta o cambio de proveedor de un producto con `proveedorId` inexistente o mal formado → rechazo (RF-22, RF-24, RF-27).
- Eliminación de un proveedor con productos asociados → bloqueo y mensaje explicativo (RF-19).
- Precio negativo, existencias fraccionarias o negativas → rechazo (RF-26).
- Producto o proveedor inexistente → 404 para operaciones autorizadas (RF-29).

## Fuera de alcance (MVP)
- Carrito de compras, pagos, pedidos, facturación, envíos y compras simuladas.
- CRUD de usuarios: **no se permite actualizar, eliminar ni listar usuarios**; solo crear cuentas y verificar credenciales para iniciar sesión.
- Edición de perfil, cambio de contraseña, recuperación por correo, bloqueo de cuentas y gestión de roles desde la interfaz.
- Alta administrativa de cualquier usuario o administrador.
- Catálogo público sin iniciar sesión.
- CRUD de marcas, categorías, pedidos o cualquier cuarta colección.
- Inventario por sucursales o manejo avanzado de variantes de talla y color.

## Criterios de finalización
- Existen **exactamente tres colecciones** de dominio: `usuarios`, `proveedores` y `productos`.
- La pantalla de entrada permite únicamente **Iniciar sesión**; la creación de clientes está reservada a administradores autenticados y asigna rol `cliente`.
- Se comprueba que **no es posible actualizar ni eliminar usuarios** desde la interfaz ni mediante endpoints de la API; tampoco existe módulo de listado de usuarios.
- El Login emite un JWT válido y el backend verifica firma, expiración y permisos en cada ruta protegida.
- El cliente autenticado puede ver, buscar y consultar detalles de tenis, sin modificar proveedores o productos.
- Se demuestra el **CRUD completo de Proveedores**: crear, consultar, actualizar y eliminar.
- Se demuestra el **CRUD completo de Productos**: crear, consultar, actualizar y eliminar.
- Se comprueba que **no puede registrarse un producto sin proveedor existente** y que **no puede eliminarse un proveedor vinculado a productos**.
- El frontend y la API exhiben correctamente los errores de validación, 401, 403 y 404, según corresponda.
- El frontend reutiliza consultas en `src/Models` durante su vigencia; invalida caché tras CRUD, lo limpia al cerrar sesión y nunca lo usa para evitar validación JWT (RNF-02–RNF-06).
- La interfaz utiliza Bootstrap 5.3.9, es adaptable a móvil y escritorio, y se presentan versiones instaladas verificadas en `package-lock.json` junto con evidencia de compilación y ejecución (RNF-05, RNF-07, RNF-08).
- Todas las historias H1–H12 y RF-01 a RF-31 están cubiertas por pruebas o evidencia documentada.
- Demostración sugerida: registrar cliente → login → consultar/buscar catálogo → login administrador → intentar crear producto sin proveedor (rechazo) → crear proveedor → crear producto asociado → consultar/editar producto → intentar eliminar proveedor asociado (rechazo) → eliminar producto → eliminar proveedor → cerrar sesión.

## Contrato de rutas y correspondencia con [plan.md](plan.md)

Este contrato forma parte de la especificación de interfaz de la versión 001 y coincide con la sección 5 del [plan.md](plan.md). En Express, `app.js` monta `routers/rutas.js` bajo `/api`; en `rutas.js` las rutas se declaran sin ese prefijo. La única ruta pública de negocio es Login (RF-31). `decodeToken` valida JWT y `verificarAdministrador` restringe escrituras y consultas administrativas. Las rutas de React `/login`, `/catalogo`, `/catalogo/:id`, `/admin/proveedores`, `/admin/productos` son vistas del navegador y **no** endpoints API.

| H | Método | Endpoint completo | Acceso | Requisitos verificables | Evidencia prevista |
|---|---|---|---|---|---|
| H1 | POST | `/api/usuarios/registro` | JWT + administrador | RF-01, RF-02, RF-03, RF-04, RF-31 | TC-01 a TC-04 |
| H2 | POST | `/api/login` | Pública | RF-05, RF-06, RF-31 | TC-05, TC-06 |
| H3, H4, H10 | GET | `/api/productos/obtenerVarios?buscar=` | JWT | RF-10, RF-12, RF-13, RF-14, RF-23, RF-30 | TC-10, TC-12, TC-13, TC-14, TC-23 |
| H3, H10 | GET | `/api/productos/obtenerUno/:id` | JWT | RF-11, RF-14, RF-23, RF-29, RF-30 | TC-11, TC-14, TC-23, TC-29 |
| H5 | POST | `/api/proveedores/alta` | JWT + administrador | RF-15, RF-20, RF-30 | TC-15, TC-20, TC-30 |
| H6 | GET | `/api/proveedores/obtenerVarios` | JWT + administrador | RF-16, RF-30 | TC-16, TC-30 |
| H6 | GET | `/api/proveedores/obtenerUno/:id` | JWT + administrador | RF-16, RF-29, RF-30 | TC-16, TC-29, TC-30 |
| H7 | PUT | `/api/proveedores/actualizar/:id` | JWT + administrador | RF-17, RF-20, RF-29, RF-30 | TC-17, TC-20, TC-29, TC-30 |
| H8 | DELETE | `/api/proveedores/baja/:id` | JWT + administrador | RF-18, RF-19, RF-29, RF-30 | TC-18, TC-19, TC-29, TC-30 |
| H9 | POST | `/api/productos/alta` | JWT + administrador | RF-21, RF-22, RF-26, RF-27, RF-30 | TC-21, TC-22, TC-26, TC-27, TC-30 |
| H11 | PUT | `/api/productos/actualizar/:id` | JWT + administrador | RF-24, RF-26, RF-27, RF-29, RF-30 | TC-24, TC-26, TC-27, TC-29, TC-30 |
| H12 | DELETE | `/api/productos/baja/:id` | JWT + administrador | RF-25, RF-29, RF-30 | TC-25, TC-29, TC-30 |

**Comportamientos transversales sin endpoint CRUD adicional:** RF-07 (cerrar sesión y descartar JWT) ocurre en `mi-react/src/data/sesion.js`; RF-08 y RF-09 se validan en los middleware `decodeToken` y `verificarAdministrador`; RF-28 se comprueba en `modelo/` y MongoDB; RF-31 se prueba verificando que ninguna otra ruta de negocio sea pública. RF-04 exige explícitamente la **ausencia** de rutas `GET`, `PUT`, `PATCH` y `DELETE` para `usuarios`; la lectura interna del usuario para login o validación de token no habilita consulta pública. No se agregan rutas para subir imágenes.

## Matriz de verificación por requisito y componente del plan

El identificador de prueba `TC-NN` se reserva para evidencia automatizada o manual verificable del requisito `RF-NN` en [tasks.md](tasks.md). Estas referencias son **planificadas**; no significan que las pruebas ya estén implementadas.

| RF | Historia(s) | Componente o mecanismo de [plan.md](plan.md) | Prueba / evidencia |
|---|---|---|---|
| RF-01 | H1 | AltaClienteAdmin.jsx → usuarioControl → Usuario | TC-01 |
| RF-02 | H1 | usuarioControl; validación y unicidad de correo | TC-02 |
| RF-03 | H1 | usuarioControl; rol fijo cliente | TC-03 |
| RF-04 | H1 | routers/rutas.js; ausencia de CRUD usuario | TC-04 |
| RF-05 | H2 | Login.jsx; iniciarSesion; JWT firmado | TC-05 |
| RF-06 | H2 | usuarioControl; validación de credenciales | TC-06 |
| RF-07 | H2 | data/sesion.js; cierre de sesión | TC-07 |
| RF-08 | H2–H12 | middleware/decodeToken; cuenta existente | TC-08 |
| RF-09 | H2, H5–H12 | middleware/verificarAdministrador | TC-09 |
| RF-10 | H3 | Catalogo.jsx; obtenerVariosProductos | TC-10 |
| RF-11 | H3 | DetalleProducto.jsx; obtenerUnProducto; populate proveedor | TC-11 |
| RF-12 | H4 | Catalogo.jsx; GET obtenerVarios?buscar= | TC-12 |
| RF-13 | H3, H4 | Catalogo.jsx; estado vacío | TC-13 |
| RF-14 | H3, H4 | RutaProtegida.jsx; decodeToken | TC-14 |
| RF-15 | H5 | AdminProveedores.jsx; crearProveedor | TC-15 |
| RF-16 | H6 | AdminProveedores.jsx; GET obtenerVarios / obtenerUno | TC-16 |
| RF-17 | H7 | AdminProveedores.jsx; actualizarProveedor | TC-17 |
| RF-18 | H8 | AdminProveedores.jsx; eliminarProveedor | TC-18 |
| RF-19 | H8, H9 | proveedorControl; comprobación Producto.exists; 409 | TC-19 |
| RF-20 | H5, H7 | proveedorControl; validación de campos | TC-20 |
| RF-21 | H9 | AdminProductos.jsx; crearProducto y proveedorId | TC-21 |
| RF-22 | H9 | productoControl; validar proveedor existente | TC-22 |
| RF-23 | H10 | AdminProductos.jsx; obtenerVarios/UnoProductos | TC-23 |
| RF-24 | H11 | AdminProductos.jsx; actualizarProducto; proveedorId | TC-24 |
| RF-25 | H12 | AdminProductos.jsx; eliminarProducto | TC-25 |
| RF-26 | H9, H11 | productoControl; validación de talla/precio/existencias | TC-26 |
| RF-27 | H9, H11 | productoControl y proveedorControl; consistencia 1:N | TC-27 |
| RF-28 | H1–H12 | modelo/usuario.js, Proveedor.js, Producto.js; MongoDB | TC-28 |
| RF-29 | H6–H8, H10–H12 | control y services; error HTTP 404 | TC-29 |
| RF-30 | H2–H12 | decodeToken + verificarAdministrador en rutas | TC-30 |
| RF-31 | H1, H2 | routers/rutas.js; login público y alta de cliente protegida | TC-31 |

**Trazabilidad de RNF:** RNF-01 → hash de credenciales (`usuarioControl`) y TC-01/TC-05; RNF-02 → firma y validación JWT (`decodeToken`) y TC-05/TC-08; RNF-03 → permisos (`verificarAdministrador`) y TC-09/TC-30; RNF-04 → medición P95 con los volúmenes del spec; RNF-05 → componentes React y respuestas de validación; RNF-06 → integridad referencial y TC-19/TC-22/TC-27; RNF-07 → ejecución React/Vite + Express/Mongoose sobre tres colecciones y `src/Models` en frontend; RNF-08 → matriz H–RF–RNF–TC y evidencias asociadas a tareas/commits.

**Arquitectura acordada para esta versión:** frontend `frontend/mi-react/src/components`, `src/data`, `src/Models`, `App.jsx`, `main.jsx`; backend `backend/config`, `control`, `middleware`, `modelo`, `routers/rutas.js`, `services`, `app.js`. Este detalle implementa los requisitos anteriores y no incorpora nuevas funciones de usuario, compras ni colecciones.

## Dudas abiertas
- **[DECISIÓN PROPUESTA]** Cada registro de producto tendrá una sola talla, evitando un esquema adicional de variantes.
- **[DECISIÓN PROPUESTA]** Si un proveedor tiene productos asociados, su eliminación se bloqueará; no habrá eliminación en cascada.
- **[DECISIÓN PROPUESTA]** Los usuarios ya registrados conservarán sus datos sin opción de modificación ni eliminación durante el MVP, incluso si solicitan cambios desde el frontend.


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
