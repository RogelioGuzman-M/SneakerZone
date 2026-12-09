# SneakerZone: backend

API con la arquitectura de [API-Deportes](https://github.com/RogelioGuzman-M/API-Deportes): CommonJS, Express, Mongoose, bcryptjs y jwt-simple. La lógica de registro y login está en `control/usuarioControl.js`; `middleware/encodeToken.js` genera el JWT. `services/` queda reservado para APIs externas.

## Ejecutar

Desde `backend`, instala con `npm ci`. En una instalación nueva, copia `.env.example` a `.env` y configura MongoDB y un `JWT_SECRET` privado. Conserva el `.env` existente si ya tienes uno. Ejecuta `npm start` o `npm run dev`.

La conexión de `config/db.js` intenta Atlas y después la alternativa configurada en `MONGODB_URI`. El puerto predeterminado es 3000. CORS permite `CLIENT_ORIGIN`, por defecto `http://localhost:5173`. El secreto JWT nunca se publica en Git. `JWT_EXPIRES_IN` es un entero positivo en segundos; por defecto, 432000 (cinco días, igual que clase).

## T4: crear cuenta

`POST /api/usuarios/registro`

 HEAD
{ "nombre": "Rogelio", "correo": "rogelio@example.com", "password": "MiClave123!" }
```

Nombre obligatorio, correo válido y normalizado, contraseña de al menos 8 caracteres y máximo 72 bytes UTF-8. El controlador genera el hash bcrypt con bcryptjs, guarda con Mongoose y devuelve 201 con datos públicos. Siempre asigna `cliente`, aunque el cuerpo incluya otro rol. Datos inválidos: 422; correo duplicado: 409, también ante una colisión del índice único. El registro no emite token.

## T5: iniciar sesión

`POST /api/login`

```json
{ "correo": "rogelio@example.com", "password": "MiClave123!" }
```

Se consulta internamente la cuenta y se compara la contraseña con `bcrypt.compare`. Responde 200 con `usuario` (id, nombre, correo y rol), `tipo: "Bearer"`, `token`, `expira_en_segundos` y `fecha_expiracion`.

El token se firma con HS256 mediante jwt-simple y contiene únicamente `sub`, `rol`, `iat` y `exp`. Correo inexistente, contraseña incorrecta, datos de credenciales inválidos o cuenta inactiva reciben el mismo 401, sin token ni confirmación de que el correo exista. Una configuración JWT inválida o fallo inesperado devuelve 500 sin detalles internos. Nunca se devuelven contraseña ni hash.

Solo están implementadas las rutas de registro y login. No hay listado, edición ni eliminación pública de usuarios. La verificación de tokens y permisos de las futuras rutas protegidas corresponde a T6; la firma de T5 no sustituye esa tarea. Las pantallas React siguen correspondiendo a T17.

## T7: alta inicial del administrador

El registro público siempre crea clientes, así que el primer administrador se crea desde la terminal con un script local. No existe ningún endpoint para esto.

1. En tu `.env` (nunca en Git) define `ADMIN_NOMBRE`, `ADMIN_CORREO` y `ADMIN_PASSWORD` (mínimo 8 caracteres).
2. Desde `backend` ejecuta `npm run crear-admin`.

El script `crearAdmin.js` se conecta a MongoDB, llama a `crearAdministradorInicial` de `control/usuarioControl.js`, guarda la contraseña como hash bcrypt con rol `administrador` y se desconecta. Si el correo ya existe no modifica nada: no duplica la cuenta ni convierte a un cliente en administrador. Después puedes iniciar sesión con `POST /api/login` y el token tendrá `rol: "administrador"`. Un intento de registrarse como administrador por `POST /api/usuarios/registro` sigue creando un cliente.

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

El alta de productos pertenece a T13 y todavía no está habilitada. Para probar con datos reales antes de T13, puedes insertar un producto de prueba en la colección `productos` desde MongoDB Compass, usando un proveedor existente de T8. `proveedorId` debe ser de tipo ObjectId y referenciar su `_id`; un texto con el mismo valor no sustituye esa referencia. Campos obligatorios: `nombre`, `marca`, `modelo`, `talla` (texto), `precio` (número no negativo), `existencias` (entero no negativo) y `proveedorId`.

`npm test` ejecuta `test/productos.test.js`, que prueba el router, los controladores y la autorización sustituyendo las consultas MongoDB. Estas pruebas no abren puertos ni verifican una conexión MongoDB real. La verificación manual de datos y de `populate` sigue pendiente hasta realizar los pasos anteriores. La medición de rendimiento RNF-04 también requiere una ejecución con datos reales.

## Pruebas

`npm test` ejecuta las pruebas locales HTTP y de modelos en `test/autenticacion.test.js`, sustituyendo las consultas MongoDB. La integración real se activa en PowerShell con:

```powershell
$env:RUN_MONGO_TESTS = '1'
npm test
Remove-Item Env:RUN_MONGO_TESTS
```

`test/mongo.test.js` utiliza `MONGODB_TEST_URI` si está definida; en otro caso intenta las conexiones configuradas en el proyecto. Siempre reemplaza el nombre de base por uno nuevo `sneakerzone_test_<pid>_<fecha>`. Crea registros de prueba y elimina exclusivamente esa base al terminar, comprobando su nombre. Requiere permisos MongoDB para crear y eliminar esa base temporal.

La comparación por tarea y las versiones instaladas están en `../specs/001-sneakerzone-mvp/comparacion-api-deportes.md`.

{ "nombre": "Rogelio", "correo": "rogelio@example.com", "password": "MiClave123!" }
 3aa2f01 (SNK-22 T7: alta inicial segura de administrador y documentacion)
