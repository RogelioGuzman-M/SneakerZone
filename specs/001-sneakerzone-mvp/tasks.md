# Tareas — Spec 001: SneakerZone MVP

**Estado:** Planificación propuesta; todas las tareas permanecen pendientes hasta contar con ejecución y evidencia reales. Se programan 12 sprints diarios del 30 de noviembre al 11 de diciembre de 2026 (fechas inclusivas, incluidos fines de semana).
**Fuentes de verdad:** `spec.md` (qué debe cumplir) y `plan.md` (cómo se implementa). Cualquier cambio de alcance se actualiza primero en la spec.
**Formato:** como `habits-cli/specs/001-habits-mvp/tasks.md` de MoureDev: tareas `Tn`, checkbox, requisitos y criterio **Hecho cuando**. Se amplía la trazabilidad a historias (H), RF, RNF, TC, dependencias y módulos porque lo exige este proyecto.
**Reglas innegociables:** tres colecciones `usuarios`, `proveedores`, `productos`; usuarios solo creación y autenticación; CRUD completo de proveedores/productos; `proveedorId` siempre existente; catálogo solo autenticado; cliente sin permisos de modificación; no carrito/pedidos/compras.

## Convenciones de seguimiento

- Cada `RF-NN` se comprueba con `TC-NN`, prueba prevista en `spec.md` y `plan.md`. Un identificador TC no significa prueba ya ejecutada.
- Evidencia mínima al terminar: resultado de prueba, enlace a issue Jira (si el equipo lo usa), commit o PR Git/GitHub y captura o registro de demo según corresponda.
- Dependencias por identificador de tarea; los nombres y rutas corresponden a las secciones 3 y 5 del `plan.md`. Los responsables son **Rogelio (A), Ángel (B) y Luz María (C)**; la rama, issue y PR usan la clave Jira real cuando exista.
- En `routers/rutas.js` se utilizan las rutas de clase *sin* prefijo; `app.js` agrega `/api` una sola vez.
- En las pruebas, los endpoints de usuarios disponibles son solo `POST /api/usuarios/registro` y `POST /api/login`; consultas internas de credenciales no son endpoints públicos.

## Fase 1 — Base del proyecto

- [ ] **T1. Preparar repositorio y estructura**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 1** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-28, RF-31 | RNF-07, RNF-08.
  - **Depende de:** —.
  - **Archivos/módulos:** `backend/{config,control,imagenes,middleware,modelo,routers,services}/`, `backend/app.js`, `frontend/mi-react/{public,src/components,src/data,src/assets,src/Models}/`, `specs/001-sneakerzone-mvp/`.
  - **Trabajo:** Crear la estructura exacta prevista en el plan, instalar Express/Mongoose y React/Vite; configurar `.gitignore` para `.env` y `node_modules`; no agregar nuevas colecciones.
  - **Hecho cuando:** Backend y frontend inician en local, Git excluye secretos y dependencias y la estructura coincide con el apartado 3 del plan.

- [ ] **T2. Conexión MongoDB y modelos de las tres colecciones**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 2** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1, H5–H12 | RF-21, RF-22, RF-27, RF-28 | RNF-06, RNF-07.
  - **Depende de:** T1.
  - **Archivos/módulos:** `backend/config/conexion.js`, `backend/modelo/{Usuario,Proveedor,Producto}.js`.
  - **Trabajo:** Definir los campos del spec, hash de contraseña, rol, correo único, timestamps y `Producto.proveedorId` obligatorio (`ObjectId`, ref `Proveedor`); agregar índices previstos.
  - **Hecho cuando:** Se pueden persistir documentos de prueba en exactamente `usuarios`, `proveedores`, `productos`; la relación tiene el campo obligatorio y los datos inválidos se rechazan. **TC-28** y comprobación inicial de **TC-22/TC-27**.

- [ ] **T3. Configurar Express y manejo uniforme de errores**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 1** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-02, RF-08, RF-09, RF-20, RF-26, RF-29, RF-31 | RNF-03, RNF-05, RNF-07.
  - **Depende de:** T1.
  - **Archivos/módulos:** `backend/app.js`, `backend/middleware/errores.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Configurar JSON, CORS limitado al origen del frontend y montaje `/api`; respuesta de error estructurada; estados 400/422, 401, 403, 404, 409 y 500.
  - **Hecho cuando:** Las peticiones inválidas no filtran información interna y el router aplica el prefijo una sola vez; pruebas base para **TC-29, TC-31**.

## Fase 2 — Usuarios y autenticación

- [ ] **T4. Registrar clientes, sin CRUD de usuarios**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 3** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1 | RF-01, RF-02, RF-03, RF-04, RF-28, RF-31 | RNF-01, RNF-05, RNF-07.
  - **Depende de:** T2, T3.
  - **Archivos/módulos:** `backend/control/usuarioControl.js`, `backend/services/usuarioService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Implementar `POST /api/usuarios/registro` público; validación de nombre/correo/contraseña, hash bcrypt, duplicado 409, rol forzado `cliente`; no exponer listado, actualización ni eliminación de usuarios.
  - **Hecho cuando:** El registro válido crea cliente; correo duplicado/datos inválidos se rechazan; solicitud con `rol=administrador` crea cliente; no existen rutas de CRUD usuario. **TC-01, TC-02, TC-03, TC-04**.

- [ ] **T5. Login y emisión de JWT**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 4** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2 | RF-05, RF-06, RF-31 | RNF-01, RNF-02, RNF-03.
  - **Depende de:** T4.
  - **Archivos/módulos:** `backend/control/usuarioControl.js`, `backend/services/usuarioService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Implementar `POST /api/login`; consulta interna por correo, `bcrypt.compare`, JWT firmado con `sub`, `rol`, `exp`; error genérico para credenciales incorrectas.
  - **Hecho cuando:** Usuario válido recibe JWT firmado con expiración; credenciales incorrectas no emiten token ni revelan la existencia del correo. **TC-05, TC-06**.

- [ ] **T6. Middleware decodeToken y autorización de administrador**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 4** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2–H12 | RF-08, RF-09, RF-14, RF-30, RF-31 | RNF-02, RNF-03.
  - **Depende de:** T5.
  - **Archivos/módulos:** `backend/middleware/auth.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Verificar firma, caducidad y existencia interna de cuenta; exponer `decodeToken` y `verificarAdministrador`; exigir token para productos/proveedores y rol admin en operaciones administrativas.
  - **Hecho cuando:** Sin token, vencido o manipulado → 401; token cliente en administración → 403; tokens válidos acceden solo a rutas permitidas. **TC-08, TC-09, TC-14, TC-30, TC-31**.

- [ ] **T7. Alta inicial segura de administrador**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 5** (un día) · Estimación: **3 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2, H5–H12 | RF-03, RF-09, RF-30, RF-31 | RNF-01, RNF-02, RNF-03.
  - **Depende de:** T4–T6.
  - **Archivos/módulos:** `backend/services/usuarioService.js`, `backend/README.md`.
  - **Trabajo:** Documentar un procedimiento local controlado de creación de la primera cuenta administradora usando variables de entorno; no habilitar endpoint público nuevo ni roles elegibles en registro.
  - **Hecho cuando:** Existe un admin de prueba creado fuera del registro público, el procedimiento no expone secretos en Git y el intento de registrarse como admin sigue fallando. **TC-03, TC-09, TC-31**.

## Fase 3 — Backend de proveedores

- [ ] **T8. Crear proveedores con validación**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 5** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H5 | RF-15, RF-20, RF-30 | RNF-03, RNF-05.
  - **Depende de:** T2, T3, T6.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/services/proveedorService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `POST /api/proveedores/alta`; validar nombreComercial, correoContacto y telefono; acceso administrador.
  - **Hecho cuando:** Admin crea proveedor (201); cuerpo incompleto o correo inválido no se persiste; cliente recibe 403. **TC-15, TC-20, TC-30**.

- [ ] **T9. Consultar listado y detalle de proveedores**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 6** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H6 | RF-16, RF-29, RF-30 | RNF-03, RNF-04, RNF-05.
  - **Depende de:** T8.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/services/proveedorService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `GET /api/proveedores/obtenerVarios` y `GET /api/proveedores/obtenerUno/:id`, solo admin; proteger consultas y dar 404 en id inexistente.
  - **Hecho cuando:** Admin puede listar/ver detalle; identificador inexistente → 404; cliente → 403. **TC-16, TC-29, TC-30**.

- [ ] **T10. Actualizar proveedores conservando referencias**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 7** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H7 | RF-17, RF-20, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T9.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/services/proveedorService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `PUT /api/proveedores/actualizar/:id`; validar campos y preservar `_id` vinculado a productos.
  - **Hecho cuando:** Modificación válida persiste; inválida no deja cambios parciales; id inexistente → 404; token cliente → 403. **TC-17, TC-20, TC-29, TC-30**.

- [ ] **T11. Eliminar proveedores sin productos asociados**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 8** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H8, H9 | RF-18, RF-19, RF-27, RF-29, RF-30 | RNF-03, RNF-06.
  - **Depende de:** T9, T13.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/services/proveedorService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `DELETE /api/proveedores/baja/:id`; si `Producto.exists({proveedorId:id})`, devolver 409; en otro caso eliminar; coordinar con altas de productos según plan para evitar huérfanos.
  - **Hecho cuando:** Proveedor libre se elimina; asociado se bloquea 409; inexistente → 404 y nunca queda un producto huérfano. **TC-18, TC-19, TC-27, TC-29, TC-30**.

## Fase 4 — Backend de productos

- [ ] **T12. Consultar catálogo, inventario y detalle de productos**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 5** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3, H4, H10 | RF-10, RF-11, RF-12, RF-13, RF-14, RF-23, RF-29, RF-30 | RNF-02, RNF-03, RNF-04, RNF-05.
  - **Depende de:** T2, T3, T6.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/services/productoService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `GET /api/productos/obtenerVarios?buscar=` y `/api/productos/obtenerUno/:id`; consulta autenticada por nombre/marca sin distinguir mayúsculas; incluir proveedor mediante `populate`, estados vacíos y 404.
  - **Hecho cuando:** Cliente/admin consultan productos y proveedor, sin token → 401, búsqueda funciona, producto inexistente → 404. **TC-10, TC-11, TC-12, TC-13, TC-14, TC-23, TC-29, TC-30**.

- [ ] **T13. Crear producto con proveedor existente obligatorio**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 6** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H9 | RF-21, RF-22, RF-26, RF-27, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T8, T6.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/services/productoService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `POST /api/productos/alta`; validar nombre, marca, modelo, talla, precio, existencias y proveedorId; verificar existencia real del proveedor; preparar coordinación de concurrencia con T11.
  - **Hecho cuando:** Solo admin puede crear; proveedor omitido, malformado o inexistente → rechazo sin inserción; precio negativo/stock fraccionario → rechazo. **TC-21, TC-22, TC-26, TC-27, TC-30**.

- [ ] **T14. Actualizar producto y reasignar proveedor**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 7** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H11 | RF-24, RF-26, RF-27, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T12, T13.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/services/productoService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `PUT /api/productos/actualizar/:id`; validar valores y nuevo proveedor si cambia; no guardar cambios parciales ante error.
  - **Hecho cuando:** Cambio válido persiste; proveedor inexistente/valor inválido no altera producto; id inexistente → 404; cliente → 403. **TC-24, TC-26, TC-27, TC-29, TC-30**.

- [ ] **T15. Eliminar productos del catálogo**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 8** (un día) · Estimación: **3 h** (propuesta a validar en planning).
  - **Trazabilidad:** H12 | RF-25, RF-29, RF-30 | RNF-03, RNF-05.
  - **Depende de:** T12, T13.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/services/productoService.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `DELETE /api/productos/baja/:id`; borrado autorizado sin afectar al proveedor.
  - **Hecho cuando:** El producto eliminado deja de aparecer en catálogo/inventario; inexistente → 404; cliente → 403. **TC-25, TC-29, TC-30**.

## Fase 5 — Frontend React y Vite

- [ ] **T16. Cliente HTTP y estado de sesión en memoria**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 4** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-05, RF-07, RF-08, RF-09, RF-14, RF-30, RF-31 | RNF-02, RNF-03, RNF-05, RNF-07.
  - **Depende de:** T1, T5, T6.
  - **Archivos/módulos:** `frontend/mi-react/src/data/api.js`, `src/data/sesion.js`, `src/Models/{cache,productosModel,proveedoresModel}.js`.
  - **Trabajo:** Centralizar llamadas a `/api`, cabecera Bearer y errores; mantener JWT en memoria y controlar 401/403. Implementar caché en memoria con TTL de 60 s, clave por recurso/consulta, invalidación tras CRUD y limpieza tras logout/401 o cambio de cuenta; no guardar tokens en `Models`.
  - **Hecho cuando:** Las solicitudes protegidas llevan JWT; la segunda consulta igual dentro del TTL se reutiliza, una distinta o caducada vuelve a llamar al backend; logout/401 vacía sesión y caché, al recargar se vuelve a login. **TC-07, TC-08, TC-09, TC-14, TC-30, TC-31**.

- [ ] **T17. Login y registro de clientes**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 5** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1, H2 | RF-01, RF-02, RF-03, RF-05, RF-06, RF-31 | RNF-01, RNF-05.
  - **Depende de:** T4, T5, T16.
  - **Archivos/módulos:** `frontend/mi-react/src/components/Login.jsx`, `Registro.jsx`.
  - **Trabajo:** Implementar pantalla inicial con “Iniciar sesión” y “Crear cuenta”; formularios en español, errores comprensibles; registro no permite elegir rol.
  - **Hecho cuando:** Registro exitoso y errores visibles; login correcto guarda sesión; no hay acceso al catálogo sin login. **TC-01, TC-02, TC-03, TC-05, TC-06, TC-31**.

- [ ] **T18. Rutas React y protección de vistas**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 6** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2–H12 | RF-07, RF-08, RF-09, RF-14, RF-30, RF-31 | RNF-02, RNF-03, RNF-05.
  - **Depende de:** T16, T17.
  - **Archivos/módulos:** `frontend/mi-react/src/App.jsx`, `src/components/RutaProtegida.jsx`, `src/main.jsx`.
  - **Trabajo:** Enrutamiento de Login/Registro, catálogo/detalle y admin proveedores/productos; mostrar módulos según rol sin sustituir protección del backend; salida de sesión.
  - **Hecho cuando:** Sin sesión se redirige al Login; clientes no ven pantallas admin y API sigue rechazando intentos directos; logout funciona. **TC-07, TC-08, TC-09, TC-14, TC-30, TC-31**.

- [ ] **T19. Pantalla de catálogo y búsqueda**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 7** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3, H4 | RF-10, RF-12, RF-13, RF-14 | RNF-04, RNF-05.
  - **Depende de:** T12, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/Catalogo.jsx`, `src/Models/productosModel.js`, `src/App.css`.
  - **Trabajo:** Mostrar tenis con datos solicitados, permitir búsqueda nombre/marca; estado vacío y fallos de API; no agregar botones de compra.
  - **Hecho cuando:** Catálogo solo para autenticados, búsqueda indiferente a mayúsculas, vacío claro y diseño adaptable. **TC-10, TC-12, TC-13, TC-14**.

- [ ] **T20. Pantalla de detalle de tenis**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 8** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3 | RF-11, RF-14, RF-29 | RNF-05.
  - **Depende de:** T12, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/DetalleProducto.jsx`, `src/Models/productosModel.js`.
  - **Trabajo:** Consultar producto por id y mostrar nombre del proveedor; tratar producto inexistente y token inválido.
  - **Hecho cuando:** Detalle muestra proveedor, no incluye compra, falta de sesión → login y ausencia de producto → mensaje adecuado. **TC-11, TC-14, TC-29**.

- [ ] **T21. Panel administrativo de proveedores**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 9** (un día) · Estimación: **8 h** (propuesta a validar en planning).
  - **Trazabilidad:** H5–H8 | RF-15, RF-16, RF-17, RF-18, RF-19, RF-20, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T8–T11, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/AdminProveedores.jsx`, `src/Models/proveedoresModel.js`.
  - **Trabajo:** Formularios/tabla para crear, listar, ver, editar y eliminar proveedores; solicitar confirmación en baja y mostrar 409 si hay productos vinculados.
  - **Hecho cuando:** Administrador ejecuta las cuatro operaciones; cliente no accede; se ve el error de proveedor en uso. **TC-15 a TC-20, TC-29, TC-30**.

- [ ] **T22. Panel administrativo de productos**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 10** (un día) · Estimación: **9 h** (propuesta a validar en planning).
  - **Trazabilidad:** H9–H12 | RF-21, RF-22, RF-23, RF-24, RF-25, RF-26, RF-27, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T11–T15, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/AdminProductos.jsx`, `src/Models/{productosModel,proveedoresModel}.js`.
  - **Trabajo:** Formularios/tabla CRUD, selector de proveedor basado en `GET /api/proveedores/obtenerVarios`, edición y eliminación; validar proveedor antes de enviar e invalidar los cachés de productos/proveedores afectados.
  - **Hecho cuando:** CRUD administrativo completo; no permite alta sin proveedor, cambios inválidos ni borrados sin permisos. **TC-21 a TC-27, TC-29, TC-30**.

**Evidencia adicional de caché (T16, T19–T22):** registrar en Jira pruebas reproducibles de reutilización de GET (mismo parámetro, caché vigente), reconsulta tras TTL o cambio de búsqueda, invalidación tras CRUD, limpieza tras logout/401 y ausencia de JWT en `Models`. Esto corresponde a RNF-03–RNF-06 y no reemplaza los casos TC existentes.

## Fase 6 — Pruebas, calidad y SDD

- [ ] **T23. Pruebas de registro, login y permisos**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 9** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1, H2, H3–H12 | RF-01–RF-09, RF-14, RF-30, RF-31 | RNF-01, RNF-02, RNF-03, RNF-08.
  - **Depende de:** T4–T7, T16–T18.
  - **Archivos/módulos:** Pruebas backend (Supertest) y frontend (Vitest/React Testing Library) según plan §10.
  - **Trabajo:** Ejecutar casos de registro, hash, correo duplicado, rol forzado, login, logout, token ausente/expirado/manipulado, permisos y ausencia de rutas de usuarios.
  - **Hecho cuando:** Los escenarios **TC-01 a TC-09, TC-14, TC-30, TC-31** tienen resultados ejecutados y documentados; ninguna prueba de seguridad falla.

- [ ] **T24. Pruebas de proveedores e integridad**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 10** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H5–H9 | RF-15–RF-22, RF-27, RF-29, RF-30 | RNF-03, RNF-06, RNF-08.
  - **Depende de:** T8–T11, T13, T21.
  - **Archivos/módulos:** Pruebas de integración API, base aislada de pruebas.
  - **Trabajo:** Cubrir CRUD proveedor, validaciones, 404, 409, permiso admin y condición de concurrencia alta-producto/baja-proveedor con transacción o coordinación documentada según plan.
  - **Hecho cuando:** Los escenarios **TC-15 a TC-22, TC-27, TC-29, TC-30** están ejecutados; no quedan productos huérfanos.

- [ ] **T25. Pruebas de productos y catálogo**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 11** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3, H4, H9–H12 | RF-10–RF-14, RF-21–RF-27, RF-29, RF-30 | RNF-03, RNF-04, RNF-05, RNF-06, RNF-08.
  - **Depende de:** T12–T15, T19, T20, T22.
  - **Archivos/módulos:** Pruebas de integración API y de componentes React.
  - **Trabajo:** Probar búsqueda, catálogo vacío, detalle con proveedor, producto inexistente, altas, cambios, bajas, campos inválidos y seguridad por rol.
  - **Hecho cuando:** Los escenarios **TC-10 a TC-14, TC-21 a TC-27, TC-29, TC-30** están ejecutados y documentados.

- [ ] **T26. Verificación de rendimiento y usabilidad**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 11** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-10–RF-14, RF-16, RF-23, RF-28 | RNF-04, RNF-05, RNF-07, RNF-08.
  - **Depende de:** T17–T25.
  - **Archivos/módulos:** Frontend completo, API y datos de prueba.
  - **Trabajo:** Probar interfaz en móvil/escritorio, textos y errores en español; medir P95 local con hasta 100 usuarios, 100 proveedores y 500 productos (<2 s excluyendo red externa), tal como spec.
  - **Hecho cuando:** Resultados de rendimiento y evidencias visuales disponibles; cumple RNF-04/05/07 o quedan incidencias rastreables.

- [ ] **T27. Auditoría RF↔TC y entrega SDD**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 12** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-01–RF-31 | RNF-01–RNF-08.
  - **Depende de:** T23–T26.
  - **Archivos/módulos:** `spec.md`, `plan.md`, `tasks.md`, `README.md`, evidencia Git/GitHub/Jira.
  - **Trabajo:** Comprobar trazabilidad en ambas direcciones; vincular cada tarea con historia/RF/TC, issue Jira y commit/PR; registrar decisiones y discrepancias sin alterar spec silenciosamente.
  - **Hecho cuando:** Cada RF-01 a RF-31 tiene TC-01 a TC-31 y evidencia, cada RNF tiene validación, y documentos/commits/issues enlazados. No se presenta una prueba planeada como ejecutada.

- [ ] **T28. Demostración funcional del MVP**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `PENDIENTE` · Sprint: **Sprint 12** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-01–RF-31 | RNF-01–RNF-08.
  - **Depende de:** T27.
  - **Archivos/módulos:** Aplicación levantada; README y registro de evidencias.
  - **Trabajo:** Ejecutar la secuencia del spec: registro cliente → login → búsqueda catálogo → login admin → intento de alta producto sin proveedor (rechazo) → alta proveedor → alta/consulta/edición producto → intento baja proveedor ocupado (409) → baja producto → baja proveedor → logout.
  - **Hecho cuando:** Demo reproducible sin compras ni CRUD usuario; todas las funciones aprobadas por spec verificadas y evidencias enlazadas.

## Matriz bidireccional RF → prueba → tarea

Cada RF del `spec.md` tiene al menos una tarea ejecutable y el identificador de prueba acordado (`TC-NN`):

| RF | TC | Tareas responsables |
|---|---|---|
| RF-01 | TC-01 | T4, T17, T23, T27, T28 |
| RF-02 | TC-02 | T3, T4, T17, T23, T27, T28 |
| RF-03 | TC-03 | T4, T7, T17, T23, T27, T28 |
| RF-04 | TC-04 | T4, T23, T27, T28 |
| RF-05 | TC-05 | T5, T16, T17, T23, T27, T28 |
| RF-06 | TC-06 | T5, T17, T23, T27, T28 |
| RF-07 | TC-07 | T16, T18, T23, T27, T28 |
| RF-08 | TC-08 | T3, T6, T16, T18, T23, T27, T28 |
| RF-09 | TC-09 | T3, T6, T7, T16, T18, T23, T27, T28 |
| RF-10 | TC-10 | T12, T19, T25, T26, T27, T28 |
| RF-11 | TC-11 | T12, T20, T25, T26, T27, T28 |
| RF-12 | TC-12 | T12, T19, T25, T26, T27, T28 |
| RF-13 | TC-13 | T12, T19, T25, T26, T27, T28 |
| RF-14 | TC-14 | T6, T12, T16, T18, T19, T20, T23, T25, T26, T27, T28 |
| RF-15 | TC-15 | T8, T21, T24, T27, T28 |
| RF-16 | TC-16 | T9, T21, T24, T26, T27, T28 |
| RF-17 | TC-17 | T10, T21, T24, T27, T28 |
| RF-18 | TC-18 | T11, T21, T24, T27, T28 |
| RF-19 | TC-19 | T11, T21, T24, T27, T28 |
| RF-20 | TC-20 | T3, T8, T10, T21, T24, T27, T28 |
| RF-21 | TC-21 | T2, T13, T22, T24, T25, T27, T28 |
| RF-22 | TC-22 | T2, T13, T22, T24, T25, T27, T28 |
| RF-23 | TC-23 | T12, T22, T25, T26, T27, T28 |
| RF-24 | TC-24 | T14, T22, T25, T27, T28 |
| RF-25 | TC-25 | T15, T22, T25, T27, T28 |
| RF-26 | TC-26 | T3, T13, T14, T22, T25, T27, T28 |
| RF-27 | TC-27 | T2, T11, T13, T14, T22, T24, T25, T27, T28 |
| RF-28 | TC-28 | T1, T2, T4, T26, T27, T28 |
| RF-29 | TC-29 | T3, T9, T10, T11, T12, T14, T15, T20, T21, T22, T24, T25, T27, T28 |
| RF-30 | TC-30 | T6, T7, T8, T9, T10, T11, T12, T13, T14, T15, T16, T18, T21, T22, T23, T24, T25, T27, T28 |
| RF-31 | TC-31 | T1, T3, T4, T5, T6, T7, T16, T17, T18, T23, T27, T28 |

## Matriz historias → tareas

| Historia | Alcance | Tareas de implementación y verificación |
|---|---|---|
| H1 | Registro cliente, usuario solo Create | T2, T4, T17, T23, T27–T28 |
| H2 | Login, JWT y logout | T5–T7, T16–T18, T23, T27–T28 |
| H3 | Consultar catálogo/detalle | T12, T18–T20, T25–T28 |
| H4 | Buscar por nombre y marca | T12, T19, T25–T28 |
| H5 | Crear proveedores | T8, T21, T24, T27–T28 |
| H6 | Consultar proveedores | T9, T21, T24, T27–T28 |
| H7 | Actualizar proveedores | T10, T21, T24, T27–T28 |
| H8 | Eliminar proveedor no referenciado | T11, T21, T24, T27–T28 |
| H9 | Crear producto con proveedor | T13, T22, T24–T25, T27–T28 |
| H10 | Leer inventario | T12, T22, T25–T28 |
| H11 | Actualizar producto/proveedor | T14, T22, T25, T27–T28 |
| H12 | Eliminar producto | T15, T22, T25, T27–T28 |

## Matriz RNF → evidencias

| RNF | Verificación exigida | Tareas |
|---|---|---|
| RNF-01 | Hash de contraseñas, no exponer secretos ni hash | T2, T4, T5, T7, T23 |
| RNF-02 | JWT firmado, expiración, verificación y secreto fuera de Git | T5–T7, T16, T18, T23 |
| RNF-03 | 401/403 y rol validado en backend | T3, T6, T8–T15, T18, T23–T25 |
| RNF-04 | P95 local < 2 s con escala de prueba acordada | T12, T19, T26 |
| RNF-05 | Interfaz móvil/escritorio, español y errores comprensibles | T3, T17–T22, T26 |
| RNF-06 | Integridad entre producto y proveedor incluso en bajas y concurrencia | T2, T11, T13, T14, T24–T25 |
| RNF-07 | React/Vite + Node/Express + Mongo/Mongoose, 3 colecciones | T1–T3, T26 |
| RNF-08 | Evidencia RF↔TC↔tarea↔commit/issue/PR | T23–T28 |

## Comprobación de cobertura antes de dar por terminada la fase

- [ ] Los 31 RF están mapeados a los 31 TC y a tareas ejecutadas, con evidencias reproducibles.
- [ ] Las 12 historias H1–H12 y los 8 RNF tienen evidencias y referencias cruzadas.
- [ ] `routers/rutas.js` define **12 endpoints** exactamente: 2 públicos, 5 de proveedores y 5 de productos, con middleware según el plan.
- [ ] Los CRUD completos son solo Proveedor y Producto; Usuarios solo permite registro y autenticación.
- [ ] Un producto no se crea ni se reasigna a proveedor ausente; un proveedor con productos no se elimina.
- [ ] Queda demostrado el acceso JWT, la diferencia entre 401/403 y el catálogo únicamente de consulta.
- [ ] No se implementaron carrito, compras, pedidos, pagos ni subida de imágenes como un requisito nuevo.
- [ ] `README.md` describe instalación, `.env` sin secretos, pruebas y secuencia de demo; Git/GitHub/Jira enlazan las tareas.


## Organización del trabajo Scrum en Jira (propuesta para el equipo)

> **Estado de planificación:** los sprints, las horas y las historias siguientes son propuestas para que el equipo las revise con su capacidad real. `PENDIENTE` no es una clave Jira existente. No se afirma que exista un proyecto, sprint o issue creado en Jira.

### Product Backlog: historias y prioridad

Registrar **12 issues de tipo Historia (Story)** con las claves propias que asigne Jira, conservando el ID SDD en el título o descripción. No crear nuevas historias que alteren `spec.md`. Para cada historia incluir: enunciado original de `spec.md`, criterios de aceptación RF, prioridad, estimación en puntos y referencias a las tareas T relacionadas.

| Historia SDD | Nombre de historia en Jira | Prioridad propuesta | Puntos iniciales* | Tareas relacionadas |
|---|---|---|---:|---|
| H1 | Registrar cuenta de cliente | Alta | 3 | T2, T3, T4, T17, T23 |
| H2 | Iniciar/cerrar sesión y JWT | Máxima | 5 | T5, T6, T7, T16–T18, T23 |
| H3 | Consultar catálogo y detalle | Alta | 3 | T12, T19, T20, T25 |
| H4 | Buscar productos por nombre o marca | Media | 2 | T12, T19, T25 |
| H5 | Crear proveedor | Máxima | 3 | T8, T21, T24 |
| H6 | Listar y consultar proveedor | Alta | 2 | T9, T21, T24 |
| H7 | Actualizar proveedor | Alta | 3 | T10, T21, T24 |
| H8 | Eliminar proveedor sin productos | Máxima | 5 | T11, T21, T24 |
| H9 | Crear producto asociado a proveedor | Máxima | 5 | T13, T22, T24, T25 |
| H10 | Consultar inventario | Alta | 2 | T12, T22, T25 |
| H11 | Actualizar producto/proveedor | Alta | 5 | T14, T22, T25 |
| H12 | Eliminar producto | Alta | 2 | T15, T22, T25 |

*Los puntos son **estimaciones iniciales de ejemplo**, no mediciones del equipo; deben acordarse mediante Planning Poker u otra estimación grupal. Las horas de T1–T28 son estimaciones de tareas, distintas de los puntos de historia. No convertir puntos a horas de forma automática.*

**Tareas transversales:** T1 (repositorio), T2 (modelos), T3 (API), T26 (calidad), T27 (auditoría) y T28 (demo) pueden registrarse como issues de tipo **Task**, enlazados con las historias a las que dan soporte. Las tareas de implementación que pertenecen a una historia pueden registrarse como **Sub-task** de esa historia. Para actividades compartidas por varias historias, conservar una sola tarea técnica T y usar **issue links**, evitando duplicarla; la relación exacta T↔H ya consta en su campo Trazabilidad.

### Plan Scrum de 12 sprints diarios — 30 nov a 11 dic 2026

**Acuerdo solicitado por el docente:** **un Sprint por día**, es decir, **12 sprints de un día calendario**, desde el lunes **30/11/2026** hasta el viernes **11/12/2026**, ambos inclusive. Incluye el fin de semana del 5 y 6 de diciembre: verificar disponibilidad del equipo. Esta distribución **sustituye** la propuesta anterior de tres sprints; no modifica H1–H12, RF-01–RF-31, RNF-01–RNF-08 ni las condiciones «Hecho cuando» de T1–T28.

**Equipo y responsabilidad:** **Rogelio (A)** — backend de usuarios y productos; **Ángel (B)** — backend de proveedores, middleware y QA; **Luz María (C)** — frontend React/Vite y QA. Las estimaciones son iniciales y deben acordarse en Sprint Planning. **No se presume que los sprints pasados hayan sido ejecutados**; si se registran ahora, documentar fechas reales, bloqueos y tareas arrastradas, sin falsificar el historial.

| Sprint | Fecha | Sprint Goal (resultado demostrable) | Rogelio (A) | Ángel (B) | Luz María (C) | Total estimado |
|---|---|---|---|---|---|---:|
| **Sprint 1** | 30/11 | Estructura del repositorio y arranque local de ambas aplicaciones | T1 (4 h) | T3 (4 h) | — | **8 h** |
| **Sprint 2** | 01/12 | MongoDB conectado y tres modelos definidos | T2 (6 h) | — | — | **6 h** |
| **Sprint 3** | 02/12 | Registro público de clientes sin CRUD de usuarios | T4 (6 h) | — | — | **6 h** |
| **Sprint 4** | 03/12 | Login JWT, control de roles y cliente HTTP preparados | T5 (6 h) | T6 (7 h) | T16 (5 h) | **18 h** |
| **Sprint 5** | 04/12 | Administrador inicial, alta de proveedores, consultas de producto y registro React | T12 (6 h) | T7 (3 h), T8 (5 h) | T17 (6 h) | **20 h** |
| **Sprint 6** | 05/12 | Consultar proveedores, crear productos con proveedor y proteger vistas React | T13 (7 h) | T9 (4 h) | T18 (5 h) | **16 h** |
| **Sprint 7** | 06/12 | Edición de proveedores y productos, catálogo con búsqueda | T14 (5 h) | T10 (4 h) | T19 (6 h) | **15 h** |
| **Sprint 8** | 07/12 | Bajas seguras y detalle del catálogo | T15 (3 h) | T11 (6 h) | T20 (4 h) | **13 h** |
| **Sprint 9** | 08/12 | Panel de proveedores y pruebas de autenticación | — | T23 (7 h) | T21 (8 h) | **15 h** |
| **Sprint 10** | 09/12 | Panel de productos y pruebas de integridad de proveedores | — | T24 (7 h) | T22 (9 h) | **16 h** |
| **Sprint 11** | 10/12 | Pruebas de productos, rendimiento y usabilidad | T25 (7 h) | — | T26 (5 h) | **12 h** |
| **Sprint 12** | 11/12 | Auditoría SDD completa y demostración del MVP | — | T27 (5 h) | T28 (4 h) | **9 h** |

**Sprint Goal y evidencia mínima:** el resultado descrito en cada fila debe demostrarse con al menos una captura o salida de prueba, comentario en Jira y vínculo al commit/PR correspondiente. Los criterios detallados de terminación se encuentran en la tarea Tn. «Sprint Goal logrado» y «tarea completada» solo se registran si se verificaron realmente.

#### Dependencias y coordinación del calendario

- **Sprint 1:** T3 requiere T1; Rogelio debe compartir la estructura base con Ángel antes de que este cierre T3.
- **Sprint 4:** T6 depende de T5, y T16 depende de T5/T6. Es una **cadena crítica dentro del mismo día**. Para hacerla viable, Ángel y Luz María pueden preparar módulos y mocks previamente, pero solo cerrar sus tareas después de integrar y probar el JWT real. Si no termina, trasladar trabajo al siguiente sprint y registrarlo como *carry-over*.
- **Sprint 5:** T8 requiere T6 y T12 requiere T6; T17 requiere T16 y el registro/login operativos. Validar esas condiciones antes de integrar.
- **Sprint 6:** T13 requiere T8; T18 requiere T16/T17. El producto debe rechazar proveedores inexistentes.
- **Sprint 8:** T11 requiere T9 y T13. Bloquear la baja de proveedores referenciados; no habilitar eliminación en cascada.
- **Sprint 9–10:** T21 depende de T8–T11 y T18; T24 depende además de T21. T22 requiere T11–T15 y T18.
- **Sprint 11–12:** T25 requiere T22; T26 requiere T17–T25, por lo que debe cerrarse después de T25. T27 espera T23–T26 y T28 espera T27; **no anticipar su cierre**.

#### Capacidad estimada por integrante

| Integrante | Perfil | Tareas a cargo | Horas estimadas | Promedio sobre 12 días |
|---|---|---|---:|---:|
| **Rogelio** | Backend usuarios y productos | T1, T2, T4, T5, T12, T13, T14, T15, T25 | **50 h** | 4.2 h/día |
| **Ángel** | Backend proveedores y pruebas | T3, T6, T7, T8, T9, T10, T11, T23, T24, T27 | **52 h** | 4.3 h/día |
| **Luz María** | Frontend y pruebas | T16, T17, T18, T19, T20, T21, T22, T26, T28 | **52 h** | 4.3 h/día |

**Carga total:** **154 horas iniciales** para los tres integrantes. La tabla no incorpora reuniones, revisiones ni posibles imprevistos; algunos días tienen más carga o tareas de secuencia estricta. Ajustar la capacidad real y replanificar en Jira cuando sea necesario, sin dar por cumplidas actividades no ejecutadas.

#### Cómo configurar los 12 sprints en Jira

1. Crear **12 sprints**, llamados `Sprint 01 — 30 nov` a `Sprint 12 — 11 dic`; indicar inicio y cierre de **un solo día** y escribir el **Sprint Goal** de la fila correspondiente. Confirmar que la configuración del proyecto permita sprints diarios; los sprints deben iniciarse/cerrarse según el flujo real de trabajo, no todos de una vez.
2. En **Product Backlog**, registrar las **12 historias H1–H12**, con RF de aceptación, prioridad y Story Points aprobados por el equipo. Estas historias constituyen alcance de producto, no doce historias nuevas por día.
3. Registrar **T1–T28** como tareas o subtareas vinculadas a las historias; las transversales como *Task* enlazadas a varias historias. Añadir en cada issue la clave **real** que Jira genere, responsables, estimación, dependencia y criterio «Hecho cuando».
4. Distribuir los issues entre los sprints **exactamente según la tabla diaria como propuesta inicial**. Si una historia abarca varios días, **no duplicarla**: mantener su Story en Product Backlog y vincular las tareas planificadas por día. Si Jira exige que la Story y sus subtareas pertenezcan al mismo sprint, crear Tasks independientes vinculadas a esa Story para la planificación diaria y documentar el vínculo.
5. Todos los días realizar Planning breve (capacidad, bloqueos, objetivo), actualizar tablero **Por hacer → En progreso → En revisión → Hecho**, adjuntar pruebas/commits y guardar evidencia del **Sprint Review** y una mejora de retrospectiva; replanificar tareas incompletas sin falsificar su finalización.

#### Evidencia de Scrum Planning y seguimiento diario

Para **cada Sprint 01–12** conservar: captura de Sprint Goal, historias/tareas seleccionadas, responsable y estimación; captura del tablero durante el trabajo; resultado de pruebas y commits o PR vinculados; nota de revisión (qué se consiguió, qué se movió y por qué). Guardar además una captura general del Product Backlog H1–H12 y la matriz **H → RF/RNF → T → issue Jira → commit/PR → TC → evidencia**. Los sprints con fecha pasada solo deben reflejar hechos verificables realizados esos días; de lo contrario, registrar la planificación tardía y el estado real.

### Campos que debe registrar cada actividad (T1–T28)

1. **Título:** `T13 — Crear producto con proveedor obligatorio` (ejemplo).
2. **Tipo Jira:** Task o Sub-task según cómo se vincule a una Story; usar Story para H1–H12.
3. **Descripción:** acción concreta, carpeta/componente, endpoint, H/RF/RNF/TC correspondientes (copiar del apartado de la tarea).
4. **Responsable:** integrante real elegido por el equipo (sin inventarlo antes).
5. **Estimación:** horas iniciales T o puntos acordados para la Story; actualizar trabajo pendiente al avanzar si usan registro de tiempo.
6. **Sprint y prioridad:** elegidos durante el Sprint Planning; usar dependencias «blocks / is blocked by» cuando correspondan.
7. **Criterio de terminado:** copiar literalmente el **Hecho cuando** de Tn; añadir evidencia de TC ejecutado, commit/PR y captura si aplica.
8. **Estado:** Por hacer → En progreso → En revisión → Hecho; mover a Hecho solo tras prueba/validación.
9. **Evidencia:** enlace a commit o PR GitHub, ejecución/captura de prueba, comentario de resultado, evidencia de revisión y (cuando aplique) captura de interfaz.
10. **Trazabilidad cruzada:** anotar en `tasks.md` la **clave Jira real** recibida y colocar el identificador T, H y RF en el issue/PR, por ejemplo `SZ-23 / T13 / H9 / RF-21,RF-22` solo **como formato ilustrativo**, nunca como clave real preasignada.

### Evidencia Jira que debe conservarse

- **Product Backlog:** captura de H1–H12 priorizadas, con puntos y vínculo a la especificación.
- **Sprint Planning:** captura de cada sprint con su **Sprint Goal**, historias elegidas, tareas y estimaciones; fecha de inicio/fin según la configuración real del equipo.
- **Asignación/dependencias:** captura o export de issues con responsable, clave, prioridad, bloqueos y referencia Tn/RF/TC.
- **Seguimiento:** capturas del tablero Scrum en **dos o más momentos diferentes** con cambios reales de estado; registrar impedimentos y decisiones en comentarios.
- **Entrega:** capturas de issues en Hecho con criterio probado, commits o PR enlazados y resultados TC; reporte de sprint/velocidad o burndown si está disponible y hay datos reales.
- **Trazabilidad final:** tabla `H → RF/RNF → T → clave Jira → commit/PR → TC → evidencia`. No registrar una tarea como finalizada únicamente por haber escrito el código.

### Plantilla de issue Jira (copiar y completar)

```text
Título: T13 — Crear producto con proveedor obligatorio
Tipo: Task / Sub-task
Historia: H9 — Registrar tenis y asociar proveedor
Requisitos: RF-21, RF-22, RF-26, RF-27, RF-30; RNF-03, RNF-05, RNF-06
Dependencias: T8 y T6
Responsable: [integrante]
Sprint: [sprint acordado]
Estimación: 7 h iniciales (revisar con equipo)
Módulos: backend/control/productoControl.js, backend/services/productoService.js, backend/routers/rutas.js
Trabajo: POST /api/productos/alta con verificación de proveedor existente
Hecho cuando: Alta válida 201; sin proveedor/inexistente rechazo sin inserción;
             precio negativo/stock fraccionario rechazo; cliente 403.
Pruebas: TC-21, TC-22, TC-26, TC-27, TC-30
Evidencia: [enlace PR/commit] [captura/API test] [comentario de revisión]
Estado: Por hacer
Clave Jira real: [se completa al crearlo]
```

### Seguimiento mínimo por sprint

1. **Antes:** revisar prioridades; estimar y asignar historias; escribir Sprint Goal; comprobar dependencias.
2. **Durante:** cada integrante mueve tareas y comenta avances/bloqueos; vincula commits usando la clave **real** que genera Jira.
3. **Al terminar:** ejecutar las pruebas TC aplicables; adjuntar evidencias, revisar Hecho cuando, cerrar issues y conservar captura del tablero y del reporte del sprint.
4. **Revisión y retrospectiva:** anotar historias completadas/no completadas, objetivo logrado o no, problemas y mejora para siguiente sprint.

**Coherencia SDD:** `spec.md` define comportamientos, `plan.md` define implementación, este `tasks.md` define actividades, y Jira registra la asignación, estimación, ejecución y evidencia. Toda modificación de alcance debe reflejarse primero en la especificación y después en plan/tareas/links Jira.
