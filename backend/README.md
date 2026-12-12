# SneakerZone: backend

API con la arquitectura de [API-Deportes](https://github.com/RogelioGuzman-M/API-Deportes): CommonJS, Express, Mongoose, bcryptjs y jwt-simple. La lógica de registro y login está en `control/usuarioControl.js`; `middleware/encodeToken.js` genera el JWT. `services/` queda reservado para APIs externas.

## Ejecutar

Desde `backend`, instala con `npm ci`. En una instalación nueva, copia `.env.example` a `.env` y configura MongoDB y un `JWT_SECRET` privado. Conserva el `.env` existente si ya tienes uno. Ejecuta `npm start` o `npm run dev`.

La conexión de `config/db.js` intenta Atlas y después la alternativa configurada en `MONGODB_URI`. El puerto predeterminado es 3000. CORS permite `CLIENT_ORIGIN`, por defecto `http://localhost:5173`. El secreto JWT nunca se publica en Git. `JWT_EXPIRES_IN` es un entero positivo en segundos; por defecto, 432000 (cinco días, igual que clase).

## T4: crear cuenta

`POST /api/usuarios/registro` — requiere JWT de administrador (RF-01, RF-03, RF-31).

```json
{ "nombre": "Rogelio", "correo": "rogelio@example.com", "password": "MiClave123!" }
```

Nombre obligatorio, correo válido y normalizado, contraseña de al menos 8 caracteres y máximo 72 bytes UTF-8. El controlador genera el hash bcrypt con bcryptjs, guarda con Mongoose y devuelve 201 con datos públicos. Solo un administrador puede ejecutar el alta. Siempre asigna `cliente`, aunque el cuerpo incluya otro rol. Datos inválidos: 422; correo duplicado: 409, también ante una colisión del índice único. El registro no emite token.

## T5: iniciar sesión

`POST /api/login`

```json
{ "correo": "rogelio@example.com", "password": "MiClave123!" }
```

Se consulta internamente la cuenta y se compara la contraseña con `bcrypt.compare`. Responde 200 con `usuario` (id, nombre, correo y rol), `tipo: "Bearer"`, `token`, `expira_en_segundos` y `fecha_expiracion`.

El token se firma con HS256 mediante jwt-simple y contiene únicamente `sub`, `rol`, `iat` y `exp`. Correo inexistente, contraseña incorrecta, datos de credenciales inválidos o cuenta inactiva reciben el mismo 401, sin token ni confirmación de que el correo exista. Una configuración JWT inválida o fallo inesperado devuelve 500 sin detalles internos. Nunca se devuelven contraseña ni hash.

El router implementa login público, alta administrativa de clientes y CRUD protegido de proveedores/productos. No hay listado, edición ni eliminación de usuarios. El contrato y la trazabilidad están en [SPEC](../specs/001-sneakerzone-mvp/spec.md), [PLAN](../specs/001-sneakerzone-mvp/plan.md) y [TASK](../specs/001-sneakerzone-mvp/tasks.md).

## T7: alta inicial del administrador

El alta de clientes requiere administrador y asigna rol cliente. El primer administrador se crea desde la terminal con un script local; no existe ningún endpoint para esto.

1. En tu `.env` (nunca en Git) define `ADMIN_NOMBRE`, `ADMIN_CORREO` y `ADMIN_PASSWORD` (mínimo 8 caracteres).
2. Desde `backend` ejecuta `npm run crear-admin`.

El script `crearAdmin.js` se conecta a MongoDB, llama a `crearAdministradorInicial` de `control/usuarioControl.js`, guarda la contraseña como hash bcrypt con rol `administrador` y se desconecta. Si el correo ya existe no modifica nada: no duplica la cuenta ni convierte a un cliente en administrador. Después puedes iniciar sesión con `POST /api/login` y el token tendrá `rol: "administrador"`. Una solicitud anónima al alta recibe 401; una solicitud autorizada siempre crea un cliente, aunque envíe otro rol.

## T12: consultar catálogo, inventario y detalle

Las dos consultas requieren `Authorization: Bearer <token>` y permiten tanto clientes como administradores:

- `GET /api/productos/obtenerVarios`: responde 200 con `{ mensaje, productos }`.
- `GET /api/productos/obtenerVarios?buscar=nike`: busca coincidencias parciales por nombre o marca, sin distinguir mayúsculas. Una búsqueda vacía devuelve todo el catálogo; los símbolos se buscan como texto literal.
- `GET /api/productos/obtenerUno/:id`: responde 200 con `{ mensaje, producto }`. Un ID válido sin producto devuelve 404; un ID malformado, 400.

Ambas respuestas incluyen los campos del producto y `proveedorId` con `_id` y `nombreComercial` del proveedor mediante `populate`. Un catálogo vacío o una búsqueda sin coincidencias responde 200 con `productos: []` y un mensaje explicativo. Un token ausente, inválido o vencido devuelve 401. Si `buscar` se repite en la URL, devuelve 422 porque se espera un solo texto.

### Prueba manual en Postman (TC-10 a TC-14, TC-23, TC-29 y TC-30)

1. Ejecuta `npm start`, inicia sesión con `POST /api/login` y copia `token` de la respuesta.
2. En una petición GET selecciona Authorization → Bearer Token y pega el token. Usa `http://localhost:3000` como base, o el puerto de tu configuración.
3. Consulta `/api/productos/obtenerVarios`: espera 200. Si no hay productos, comprueba la lista vacía y el mensaje.
4. Con productos existentes, prueba `?buscar=` con parte de un nombre y después con una marca, variando mayúsculas. Deben aparecer las coincidencias. Usa un texto inexistente para comprobar 200 y lista vacía.
5. Copia `_id` de un producto y consulta `/api/productos/obtenerUno/<id>`: comprueba precio, talla, existencias y `proveedorId.nombreComercial`.
6. Prueba `/api/productos/obtenerUno/no-es-id` (400) y un ObjectId válido que no exista en tu base (404).
7. Repite listado y detalle con un token de cliente y con uno de administrador: ambos deben funcionar. Selecciona No Auth y luego un token inventado: ambos deben recibir 401.

El alta de productos de T13 permite crear los datos para estas consultas con `POST /api/productos/alta`, usando un proveedor existente de T8. La referencia se guarda como ObjectId en MongoDB.

Las consultas T12 se verifican con `test/catalogo.integracion.test.js` (T32). La integración requiere activación expresa y MongoDB real. El contrato de caché y la verificación de rendimiento corresponden a SPEC y TASK.

## T13: crear producto con proveedor existente

`POST /api/productos/alta` requiere un token de administrador. Responde 201 con `{ mensaje, producto }`; el identificador devuelto está en `producto._id` y puede consultarse inmediatamente con T12.

En Postman selecciona Body → raw → JSON, configura Authorization → Bearer Token con el token de administrador y envía a `http://localhost:3000/api/productos/alta`:

```json
{
  "nombre": "Air Runner",
  "marca": "Nike",
  "modelo": "2026",
  "talla": "27",
  "precio": 1500,
  "existencias": 5,
  "proveedorId": "REEMPLAZAR_POR_EL_ID_REAL_DEL_PROVEEDOR",
  "descripcion": "Tenis para correr",
  "imagen": ""
}
```

Copia el identificador de un proveedor creado con T8 (`proveedor.id`) o consultado con T9. `proveedorId` es obligatorio. Nombre, marca, modelo y talla deben ser textos no vacíos. El precio debe ser un número finito no negativo; existencias, un entero no negativo representable con precisión. No envíes precio ni existencias entre comillas. Descripción e imagen son textos opcionales. El servidor ignora campos adicionales como `_id`, `activo` y `__v`.

Pruebas manuales (TC-21, TC-22, TC-26, TC-27, TC-30):

1. Con datos válidos y token admin: 201. Consulta el producto con T12 y comprueba proveedor, talla, precio y existencias en la respuesta y en MongoDB.
2. Omite `proveedorId`, envía `"no-es-id"` o un ObjectId válido que no exista: 422, sin agregar producto.
3. Omite cada campo obligatorio, envía talla vacía, precio -1, existencias -1 o 1.5: 422, sin agregar producto. El error incluye `error.detalles` con los campos afectados.
4. Envía precio 0 y existencias 0: 201; estos valores son válidos.
5. Envía el cuerpo válido con token cliente: 403. Sin token o con token inválido/vencido: 401. Ninguno debe crear documentos.

### Integridad y coordinación con T11

El alta requiere MongoDB Atlas o una réplica local con soporte de transacciones; una instancia local independiente no basta. La transacción comprueba que el proveedor exista mediante `findOneAndUpdate`, incrementa su versión interna `__v` y guarda el producto con la misma sesión. No cambia los datos comerciales ni `updatedAt` del proveedor. Si falla el alta, ambas escrituras se revierten. No hay un segundo intento sin transacción.

La escritura sobre el proveedor permite detectar conflictos con un borrado concurrente. Al implementar T11, la comprobación `Producto.exists({ proveedorId: id })` y el borrado del proveedor deben ejecutarse dentro de **una misma transacción**, usando su sesión en ambas operaciones, con reintento de conflictos transitorios. Si hay productos debe responder 409. Un `exists` seguido de un borrado fuera de transacción no cumple este protocolo. T14 usa el mismo mecanismo al actualizar un producto. T11 ya implementa este protocolo (ver sección T11).

Las validaciones de alta se comprueban en `test/proveedorControl.test.js` con MongoDB simulado. La concurrencia y el commit/rollback reales necesitan evidencia independiente en Jira (T24/TC-27).

## T11: eliminar proveedores sin productos asociados

`DELETE /api/proveedores/baja/:id` requiere token de administrador. No lleva cuerpo.

- Proveedor sin productos: 200 con `{ mensaje, proveedor }` (datos del proveedor eliminado).
- Proveedor con uno o más productos: 409 `PROVEEDOR_CON_PRODUCTOS`, con `error.detalles.productosAsociados`; el mensaje indica que primero deben eliminarse o reasignarse esos productos. No se borra nada.
- ObjectId válido inexistente: 404; ID malformado: 400. Token cliente: 403; sin token o token inválido/vencido: 401.

La búsqueda del proveedor, el conteo de productos con `proveedorId = :id` y el `deleteOne` se ejecutan en **una misma transacción** (`mongoose.connection.transaction`, misma sesión, `readConcern: snapshot`, `writeConcern: majority`). Como T13 y T14 escriben el documento del proveedor dentro de su propia transacción, un alta de producto concurrente y esta baja generan un conflicto de escritura: MongoDB aborta una y mongoose la reintenta, de modo que nunca queda un producto huérfano (RF-27, RNF-06). No hay borrado en cascada. Igual que T13, requiere Atlas o una réplica local con transacciones.

Prueba manual en Postman (TC-18, TC-19, TC-27, TC-29, TC-30):

1. Inicia sesión como administrador y copia el token. Crea un proveedor con T8 sin productos.
2. Envía DELETE a `http://localhost:3000/api/proveedores/baja/ID_DEL_PROVEEDOR` con Authorization → Bearer Token: espera 200. Consulta con T9 (`obtenerUno`): debe responder 404.
3. Crea otro proveedor y un producto asociado con T13. Intenta eliminar el proveedor: espera 409 y comprueba con T9 que sigue existiendo y con T12 que el producto conserva su proveedor.
4. Elimina el producto (cuando exista T15) o reasígnalo a otro proveedor con T14 y repite el DELETE: espera 200.
5. Usa un ObjectId válido inexistente (404), `no-es-id` (400), un token cliente (403) y ningún token (401). En ningún caso debe borrarse un proveedor.

La prueba concurrente real de alta de producto y baja de proveedor contra MongoDB queda pendiente para T24; la tarea no se marca como verificada en MongoDB hasta ejecutarla.

## T14: actualizar producto y reasignar proveedor

`PUT /api/productos/actualizar/:id` requiere token de administrador. Envía el cuerpo completo con `nombre`, `marca`, `modelo`, `talla`, `precio`, `existencias` y `proveedorId`, con los mismos tipos y validaciones que T13. `descripcion` e `imagen` son opcionales: si se omiten quedan como texto vacío. `_id`, `activo` y otros campos internos enviados se ignoran.

La respuesta correcta es 200 con `{ mensaje, producto }`. El producto conserva su `_id`. Puedes mantener el proveedor o enviar el identificador de otro existente. Se comprueban proveedor y producto y se guarda todo en una transacción; si falla, no se persisten cambios parciales. Requiere Atlas o una réplica local, igual que T13.

Prueba manual en Postman:

1. Inicia sesión como administrador y copia el token. Consulta un producto con T12 y conserva sus datos originales.
2. Envía PUT a `http://localhost:3000/api/productos/actualizar/ID_DEL_PRODUCTO`, con Authorization → Bearer Token y Body → raw → JSON. Usa el cuerpo de T13, cambiando precio, existencias o nombre: espera 200 y comprueba el resultado con GET.
3. Repite con el ID de otro proveedor existente: espera 200; el GET debe mostrar el nuevo proveedor y conservar el `_id` del producto.
4. Usa proveedor inexistente o malformado, talla vacía, precio negativo, existencias fraccionarias, u omite un campo obligatorio: espera 422. Vuelve a consultar y comprueba que los valores anteriores siguen intactos.
5. Con cuerpo válido, un ObjectId de producto inexistente devuelve 404; un ID malformado, 400. Con token cliente devuelve 403 y sin token, 401.

Para actualizar proveedores, el PUT también exige `nombreComercial`, `correoContacto` y `telefono` completos. Enviar solo `direccion` devuelve 422; ningún campo de una solicitud rechazada debe guardarse. La dirección sigue siendo opcional y, si se omite, conserva su valor previo.

La verificación manual de actualización y reasignación se registra en Jira con TC-24, TC-26, TC-27, TC-29 y TC-30. El archivo de pruebas de actualización utilizado durante el desarrollo no forma parte del repositorio actual.

## T15: eliminar productos del catálogo

`DELETE /api/productos/baja/:id` requiere token de administrador y no lleva cuerpo. Elimina físicamente solo el producto solicitado; no elimina ni modifica su proveedor ni otros productos. Responde 200 con `{ mensaje, producto }`. El producto borrado deja de aparecer en las consultas de catálogo e inventario de T12; su detalle devuelve 404. El frontend debe invalidar su caché tras un borrado exitoso, como establece el contrato de `Models`.

Prueba manual en Postman (TC-25, TC-29, TC-30):

1. Inicia sesión como administrador y crea un producto de prueba con T13. Conserva su `_id` y `proveedorId`.
2. Envía DELETE a `http://localhost:3000/api/productos/baja/ID_DEL_PRODUCTO`, con Authorization → Bearer Token y Body → none. Espera 200 y el mensaje `Producto eliminado correctamente.`
3. Consulta el catálogo y busca el producto: ya no debe aparecer. Consulta su detalle con T12: debe responder 404. Comprueba con T9 que el proveedor sigue existiendo y que otros productos no cambiaron.
4. Repite DELETE con el mismo ID: debe responder 404. Un ID malformado devuelve 400.
5. Usa otro producto de prueba para intentar borrar con token de cliente: 403. Sin token o con token inválido/vencido: 401. Después de cada rechazo, consulta ese producto con un token válido y comprueba que sigue existiendo.

## T32: integración de catálogo y búsqueda

La suite `test/catalogo.integracion.test.js` ejecuta login, consultas HTTP, JWT, búsquedas, detalle con proveedor, estados vacíos e inventario API contra una base MongoDB temporal separada. Se activa expresamente con `RUN_CATALOGO_TESTS=1` y `npm run test:catalogo`. No accede a datos de la aplicación; crea y elimina exclusivamente su propia base temporal. Sin esa variable la prueba queda omitida.

La trazabilidad y los resultados conocidos se registran en [tasks.md](../specs/001-sneakerzone-mvp/tasks.md); las evidencias visuales y sus pasos pueden conservarse en Jira SNK-47.

## T34: integración de endpoints de productos

La suite `test/productos.integracion.test.js` comprueba T12–T15 mediante login, JWT, HTTP y MongoDB reales en Atlas o una réplica local. Se activa expresamente; no necesita que arranques el servidor habitual ni utiliza los datos de la aplicación.

```powershell
$env:RUN_PRODUCTOS_TESTS = '1'
try {
    npm run test:productos
} finally {
    Remove-Item Env:RUN_PRODUCTOS_TESTS
}
```

Prioriza `MONGODB_TEST_URI`; en su ausencia usa la conexión del backend con una base nueva `snk_t34_<tiempo>_<aleatorio>`. Genera sus propias cuentas y proveedores, cierra su servidor HTTP y comprueba el nombre antes de eliminar la base temporal. Requiere permisos para crear índices/documentos y eliminar esa base. Si se interrumpe forzosamente, podría ser necesario revisar la limpieza de la base temporal. Nunca publiques URI, tokens ni contraseñas.

Resultado del 11/12/2026: **13 pruebas aprobadas, 0 fallidas y 0 omitidas**. Regresión local con `npm test`: **32 aprobadas, 0 fallidas y 2 omitidas** (las integraciones T32 y T34 no se activan por defecto).

| Referencia | Verificación ejecutada |
|---|---|
| TC-21, TC-23 | Alta con proveedor real, normalización, inventario y detalle para cliente/admin |
| TC-22, TC-26 | Obligatorios, tipos y valores inválidos rechazados sin alterar registros; precio y stock cero válidos |
| TC-24, TC-27 | Actualización y reasignación a proveedor existente; rechazo de proveedor inexistente; conservación de identidad |
| TC-25, TC-29 | Baja, ausencia posterior en catálogo/detalle, proveedor y otros productos intactos, 404 y 400 |
| TC-30 | Cliente recibe 403 y tokens ausentes/incorrectos/vencidos reciben 401, sin escrituras |
| TC-27 | Reversión real de producto y versión del proveedor ante fallo controlado después de una escritura MongoDB |
| TC-27 | Dos escenarios de alta y baja de proveedor simultáneas sin referencias huérfanas |
| TC-25, TC-29 | Dos DELETE simultáneos del mismo producto: un 200 y un 404 |

Los casos de rollback inyectan un error **después del `save` real**, para comprobar que Atlas revierte la transacción. No sustituyen la conexión ni las escrituras MongoDB. La suite no modifica frontend ni demuestra rendimiento bajo carga.

Se corrigió la opción obsoleta de Mongoose en T13/T14 a `returnDocument: 'after'`. Los endpoints conservaron su contrato. La primera ejecución también corrigió una expectativa de la propia suite: un cuerpo JSON `null` recibe 400 `JSON_INVALIDO` desde Express, mientras un objeto incompleto recibe 422 `DATOS_INVALIDOS`.

Para comprobar manualmente la integración con la interfaz de T22, inicia ambas aplicaciones y usa un producto de prueba: créalo, consulta catálogo/detalle, edita precio/stock y reasigna proveedor, verifica el cambio por GET y elimínalo. Los casos negativos y de permisos de T13–T15 se conservan en las secciones anteriores. Las cuentas de la suite automática se eliminan al terminar; no se usan para estas pruebas manuales.

El responsable adjunta la salida de los comandos y enlaza su commit/PR en Jira SNK-49. La evidencia y los pendientes de cierre están en [tasks.md](../specs/001-sneakerzone-mvp/tasks.md#t34).

## T25: pruebas consolidadas de productos y catálogo

Reutiliza las suites reales de T32 y T34 sin duplicar fixtures ni controladores. Desde backend:

```powershell
$env:RUN_CATALOGO_TESTS = '1'
$env:RUN_PRODUCTOS_TESTS = '1'
try {
    npm run test:t25
} finally {
    Remove-Item Env:RUN_CATALOGO_TESTS
    Remove-Item Env:RUN_PRODUCTOS_TESTS
}
```

Cada suite utiliza su propia base temporal aislada, sus cuentas y un puerto HTTP libre. Las bases se eliminan al finalizar, verificando su nombre. Solo se requiere instalar dependencias y configurar la conexión MongoDB; no arranques el servidor manualmente para estas suites. Sin las dos variables, los casos no activados quedan omitidos y no cuentan como aprobados.

Resultado del 11/12/2026: **23 pruebas aprobadas, 0 fallidas, 0 omitidas** entre T32 y T34 (incluidos sus contenedores). `npm test` del backend: **42 aprobadas, 0 fallidas, 2 omitidas**, correspondientes a las integraciones desactivadas en ese comando.

Para completar la cobertura React de T25 ejecuta `npm test` desde `frontend/mi-react`: **16 pruebas de componentes aprobadas**, con el tráfico HTTP simulado. La compilación y el lint del frontend también pasaron. Estas pruebas se documentan por separado de la persistencia real y no prueban responsive, P95 ni redirección visible inmediata tras un 401.

Trazabilidad: [T25 / SNK-40](../specs/001-sneakerzone-mvp/tasks.md#t25), TC-10–TC-14, TC-21–TC-27, TC-29 y TC-30. Commit/PR y cualquier evidencia visual adicional deben enlazarse por el responsable en Jira; esta ejecución no actualiza el issue.

## T38/T39: revisión final y manual técnico

La revisión del 12/12/2026 y las instrucciones de instalación, Atlas, respaldo, demostración y Git están en [entrega-T38-T39.md](../specs/001-sneakerzone-mvp/entrega-T38-T39.md). Ambas tareas se preparan como un solo conjunto de cambios; el usuario hará el commit y el push.

Después de actualizar develop, ejecuta `npm ci` si cambió el lockfile. En esta revisión faltaba connect-multiparty localmente: instalar las dependencias corrigió el error MODULE_NOT_FOUND. No se modificaron sus versiones.

La prueba de arranque real se activa desde backend:

```powershell
$env:RUN_ARRANQUE_TESTS = '1'
try {
    npm run test:arranque
} finally {
    Remove-Item Env:RUN_ARRANQUE_TESTS
}
```

Usa un proceso `node app.js`, puerto y base temporal propios; verifica Atlas, HTTP y las tres colecciones. No crea cuentas en la base de la aplicación. Sin la variable la prueba queda omitida.

Resultado actual: **42 tests backend aprobados, 0 fallidos y 3 omitidos** en modo local. Las integraciones activadas T32/T34/T38 fallaron por conexión MongoDB; no se presentan como aprobadas. El informe `npm audit` registra tres dependencias afectadas en la cadena de imágenes. Las comprobaciones y los pasos para volver a ejecutarlas constan en el manual conjunto.

El código integrado incluye subida de archivos, consulta de metadatos y `/imagenes` estático público. Las rutas adicionales y sus diferencias con SPEC se registran en el manual. Los archivos de `backend/imagenes` se respaldan por separado; no vienen en un clon Git.

## Pruebas

Archivos existentes:

- [proveedorControl.test.js](test/proveedorControl.test.js): validaciones de proveedores y alta de productos, con persistencia simulada.
- [permisos.test.js](test/permisos.test.js): autenticación y permisos sobre rutas HTTP, con consultas sustituidas.
- [catalogo.integracion.test.js](test/catalogo.integracion.test.js): T32 con HTTP y MongoDB reales, habilitada expresamente.
- [productos.integracion.test.js](test/productos.integracion.test.js): T34 con CRUD, rollback y concurrencia reales, habilitada expresamente.
- [arranque.integracion.test.js](test/arranque.integracion.test.js): T38, proceso real app.js y conexión aislada, habilitada expresamente.

Desde backend:

```powershell
npm test
$env:RUN_CATALOGO_TESTS = '1'
try {
    npm run test:catalogo
} finally {
    Remove-Item Env:RUN_CATALOGO_TESTS
}
```

La integración usa MONGODB_TEST_URI si está definida; de lo contrario usa la conexión del backend con un nombre de base temporal `snk_t32_<tiempo>_<aleatorio>`. Comprueba el nombre antes de eliminar exclusivamente esa base. Requiere permisos MongoDB y acceso HTTP local; no necesita que inicies el servidor habitual. Las pruebas omitidas no cuentan como aprobadas.

Guía general: [README](../README.md). Normas: [CONSTITUTION](../CONSTITUTION.md) y [AGENT](../AGENT.md). La documentación es un manual del código existente; no certifica pruebas no ejecutadas ni el cierre de tareas sin evidencia.
