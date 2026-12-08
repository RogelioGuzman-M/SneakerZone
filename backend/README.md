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
