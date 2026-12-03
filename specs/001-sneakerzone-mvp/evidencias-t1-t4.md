# Evidencias locales de T1–T4

Fecha: 2 de diciembre de 2026. Rama verificada: `rogelio`. Cambios locales, sin commit ni push.

## T1: base del proyecto

Existen `specs/001-sneakerzone-mvp/` y las carpetas base de backend y frontend. `git check-ignore` confirma la exclusión de `.env`, `.env.production` y `node_modules` en ambos proyectos. El frontend conserva su estructura actual; los modelos backend conservan sus nombres de archivo en minúsculas y nombres Mongoose `Usuario`, `Proveedor` y `Producto`. La conexión se renombró de `config/db.js` a `config/conexion.js`.

El lint del frontend terminó correctamente. La compilación no quedó verificada: Vite recibió un error de permisos al resolver su configuración dentro del entorno restringido y no se autorizó el reintento fuera de él. No se cambiaron los componentes React.

## T2: MongoDB y modelos

Las pruebas de integración crearon una base temporal independiente y persistieron documentos en exactamente `usuarios`, `proveedores` y `productos`. Se comprobó el índice único de correo, la relación mediante `populate`, y el rechazo de proveedor omitido y correo de contacto inválido. Las pruebas locales también comprobaron proveedor malformado, precio negativo, existencias fraccionarias, timestamps, rechazo de texto plano en `passwordHash` e índices por `proveedorId`, `nombre` y `marca`.

La conexión de la aplicación inicializa los tres modelos y sus índices antes de escuchar peticiones. No se modificaron registros de la base del equipo; la base temporal se eliminó en la limpieza de las pruebas.

La existencia real del proveedor y la coordinación entre altas y bajas siguen siendo trabajo de T11/T13. La evidencia inicial de TC-22/TC-27 no equivale a completar esas tareas.

## T3: Express y errores

Se comprobó el prefijo `/api` una sola vez, errores 404 estructurados, JSON malformado con 400 y mensaje público, estados 400/401/403/404/409/422, y ocultamiento de mensajes y detalles internos en 500 incluso con `err.status` explícito. CORS publica únicamente `CLIENT_ORIGIN`, con valor predeterminado `http://localhost:5173`. Se retiraron las rutas temporales de prueba. La comprobación TC-31 es de base; el login y los permisos de los futuros endpoints se comprobarán en sus tareas correspondientes.

## T4: registro público

Endpoint implementado: `POST /api/usuarios/registro`. Por acuerdo posterior, la validación, bcrypt y persistencia se concentran en `control/usuarioControl.js`; no se utiliza `usuarioService.js`. La carpeta `services` se reserva para integraciones externas.

- TC-01: respuesta 201, persistencia real, correo normalizado, contraseña bcrypt verificable y respuesta sin contraseña, hash ni token.
- TC-02: datos inválidos rechazados sin inserción, correo repetido con 409 y dos solicitudes simultáneas con resultados 201/409 y una sola cuenta.
- TC-03: payload con `rol=administrador` crea `cliente`; otros campos como `activo` y `passwordHash` tampoco se aceptan desde el cliente.
- TC-04: GET/PUT/PATCH/DELETE de usuarios no están expuestos; responden 404.

Regla técnica de contraseña: mínimo 8 caracteres y máximo 72 bytes UTF-8, costo bcrypt 12. El contrato y un ejemplo de solicitud están en `backend/README.md`.

## Resultado de ejecución

Desde `backend`, se ejecutó `npm test` con `RUN_MONGO_TESTS=1`: **12 pruebas aprobadas, 0 fallidas, 0 omitidas**. Archivos: `backend/test/registro.test.js` y `backend/test/integracion.test.js`.

`git diff --check` terminó sin errores de espacios. Quedan pendientes la revisión del equipo, el commit/PR de evidencia y la compilación del frontend; las casillas del documento original de tareas se conservan para el cierre acordado por el equipo.

## Ajuste posterior: registro en el controlador

Por solicitud de Rogelio, se movió la lógica completa a `backend/control/usuarioControl.js` y se eliminó `backend/services/usuarioService.js`. Se conserva el contrato HTTP y sus validaciones. La separación controlador/servicio del plan original queda sustituida para T4 por este acuerdo; `services/` se reserva para APIs externas.

Los archivos de la suite inicial ya no estaban presentes al comenzar este ajuste. No se recrearon. Se ejecutó una comprobación HTTP temporal con operaciones MongoDB sustituidas: registro válido, normalización, bcrypt, rol cliente forzado, omisión de credenciales en respuesta, rechazo de datos inválidos, correo existente, colisión de índice único, error interno, JSON malformado y métodos CRUD ausentes. Todas las comprobaciones pasaron. No se volvió a ejecutar integración con MongoDB real en este ajuste.
