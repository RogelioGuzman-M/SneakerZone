# T38 y T39 — Revisión final y manual técnico

**Fecha:** 12/12/2026 · **Base revisada:** `510b170d3c3e03abcaa0a9bab4d3b72774d93302` · **Rama local:** `rogelio`.

**Tareas:** [T38 / SNK-53](https://miniroyerguzman.atlassian.net/browse/SNK-53) y [T39 / SNK-54](https://miniroyerguzman.atlassian.net/browse/SNK-54). T39 conserva en la planificación a Andrew Morales; el usuario solicitó preparar su entregable junto con T38 en la rama de Rogelio. No se modifica la asignación ni el estado de Jira.

**Trazabilidad:** [spec.md](spec.md) → RF-01–RF-31, en particular RF-28–RF-31 → RNF-07/RNF-08 → [plan.md](plan.md) → [tasks.md](tasks.md#t38) y [T39](tasks.md#t39) → código, pruebas y referencias Git. Principios C-07/C-08 de [CONSTITUTION](../../CONSTITUTION.md).

## 1. Resultado de la revisión

El manual y las comprobaciones reproducibles quedan preparados como **un solo conjunto de cambios para un futuro commit**. No se ha creado commit, push, PR, merge ni despliegue.

El código local coincide con la punta de `develop` consultada en GitHub, pero **la verificación actual de arranque y conexión Atlas no pasó**: la selección de servidores MongoDB agotó el tiempo. Hay además hallazgos de dependencias y conformidad que deben resolverse o registrarse antes de declarar aprobada toda la entrega.

Jira mostraba SNK-53, SNK-54 y la dependencia SNK-41/T26 como **Listo** al consultar. Ese estado es información del tablero, no sustituye las verificaciones siguientes. No se cambió Jira.

## 2. Evidencias ejecutadas el 12/12/2026

| ID | Comprobación | Resultado observado | Relación |
|---|---|---|---|
| E38-01 | `node --version`, `npm --version` | Node 24.11.1, npm 11.6.2 | RNF-07 |
| E38-02 | Dependencias backend | Faltaba localmente connect-multiparty; se instaló con `npm ci` sin modificar el lockfile | T38, T39 |
| E38-03 | Manifiestos y lockfiles | Dependencias declaradas coherentes en ambas aplicaciones | RNF-07/RNF-08 |
| E38-04 | `npm test` backend, después de instalar | 42 aprobadas, 0 fallidas, 3 omitidas: integraciones T32/T34/T38 no activadas | TC de permisos/validación; RNF-08 |
| E38-05 | `npm test` frontend | 18 aprobadas, 0 fallidas | T25/T37; RNF-05/RNF-08 |
| E38-06 | `npm run build` y `npm run lint` frontend | Ambos terminaron con código 0 | RNF-07 |
| E38-07 | Vite real con puerto libre; GET `/` y `/src/main.jsx` | HTTP 200; servidor temporal cerrado al terminar | Arranque frontend |
| E38-08 | Integración T32/T34 con activación expresa | 2 suites fallaron al conectar a MongoDB; sus casos internos no llegaron a ejecutarse | No aprobada en esta revisión |
| E38-09 | `npm run test:arranque`, T38 activada | Falló al abrir la conexión aislada; `app.js` y sus peticiones HTTP no llegaron a ejecutarse | No aprobado en esta revisión |
| E38-10 | Diagnóstico MongoDB sin escrituras | MongooseServerSelectionError y servidores Unknown/MongoNetworkError; no se detectó error de autenticación en ese diagnóstico | Revisar conectividad/lista de acceso; causa exacta no confirmada |
| E38-11 | Archivos de entorno versionados | Solo `.env.example`; JWT_SECRET y datos ADMIN vacíos en el ejemplo | RNF-01/RNF-08 |
| E38-12 | `npm audit --json` backend | 3 dependencias afectadas: 2 altas y 1 moderada; sin corrección automática disponible en ese informe | Hallazgo de seguridad actual |

Las pruebas de T25/T32/T34 aprobadas el 11/12/2026 son evidencia histórica del código de entonces; no se reutilizan como aprobación de la conexión fallida del 12/12/2026. La revisión no generó capturas de navegador ni mediciones P95.

## 3. Git y pull requests

Consulta de GitHub el 12/12/2026, sin fetch/merge ni modificaciones de ramas:

- HEAD local `rogelio` y `origin/develop` conocido: `510b170`. GitHub confirmó esa punta para develop.
- `origin/rogelio` / rama remota `rogelio`: `1932c3e`, 12 commits detrás de develop. El local estaba 12 commits por delante de su remoto, antes de estos cambios.
- GitHub compara `main...develop`: **68 commits propios de develop y 1 propio de main**. Hay divergencia; no se puede afirmar que main ya contiene la entrega.
- El commit propio de main observado en las referencias locales es `51a489b`, un merge previo de develop. No se reescribe ni se fuerza el historial.
- Las ramas locales llamadas `main` y `develop` están atrasadas; una rama local y `origin/<rama>` no son la misma referencia.

| PR fusionado en develop | Trabajo identificado | Revisiones formales devueltas por GitHub |
|---|---|---|
| [#29](https://github.com/RogelioGuzman-M/SneakerZone/pull/29) | T25 / SNK-40 | Ninguna |
| [#30](https://github.com/RogelioGuzman-M/SneakerZone/pull/30) | T26 / SNK-41, incluye carga de imágenes | Ninguna |
| [#31](https://github.com/RogelioGuzman-M/SneakerZone/pull/31) | T36 / SNK-51 | Ninguna |
| [#32](https://github.com/RogelioGuzman-M/SneakerZone/pull/32) | T37 / SNK-52 | Ninguna |
| [#33](https://github.com/RogelioGuzman-M/SneakerZone/pull/33) | T27 / SNK-42 | Ninguna |
| [#34](https://github.com/RogelioGuzman-M/SneakerZone/pull/34) | T28 / SNK-43 | Ninguna |

Fusionado no equivale a revisión APPROVED. Si el criterio del equipo/docente exige aprobación formal, completar la evidencia correspondiente. Los enlaces de commit y PR de **T38/T39** quedan pendientes de que el responsable los cree y los añada a ambos issues. No se inventa un enlace para un commit que aún no existe.

## 4. Instalación desde un clon nuevo

```powershell
git clone https://github.com/RogelioGuzman-M/SneakerZone.git
cd SneakerZone
git switch develop
cd backend
npm ci
cd ..\frontend\mi-react
npm ci
```

Para revisar el futuro PR de T38/T39, sustituye la rama por la rama/commit que contenga ese PR. Ejecuta `npm ci` también después de bajar cambios que modifiquen un lockfile: el caso de connect-multiparty detectado en esta revisión se resolvió así.

Las dependencias de pruebas React son de desarrollo. `npm ci --omit=dev` en frontend no permite ejecutar tests ni construir Vite; la instalación completa es necesaria en la etapa de compilación. La carpeta `dist` es el resultado de `npm run build`, no todo el código del repositorio.

## 5. Atlas, configuración y secretos

1. Disponer de un clúster Atlas o réplica local con transacciones. Una instancia MongoDB independiente no satisface T11/T13/T14.
2. Verificar el usuario de base de datos, la URI y la autorización de red del equipo que ejecutará la API. Revisar conectividad, DNS y reglas de red si aparecen servidores Unknown o tiempo agotado; ese mensaje no confirma por sí solo cuál es la causa.
3. Copiar una vez `backend/.env.example` a `.env`; no sobrescribir un `.env` existente.
4. Completar los valores privados localmente; no incluirlos en Git ni en capturas.

```powershell
cd backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

| Variable | Uso | Configuración |
|---|---|---|
| PORT | Puerto API | 3000 por defecto |
| CLIENT_ORIGIN | Origen CORS del frontend | Habitualmente `http://localhost:5173` |
| MONGODB_ATLAS_URI | Conexión principal | URI privada del clúster |
| MONGODB_URI | Alternativa | Solo si hay un MongoDB alternativo disponible |
| JWT_SECRET | Firma/verificación JWT | Secreto privado, aleatorio y no vacío |
| JWT_EXPIRES_IN | Duración del token | Entero positivo; 432000 segundos por defecto |
| ADMIN_NOMBRE, ADMIN_CORREO, ADMIN_PASSWORD | Alta inicial del admin | Valores privados; contraseña mínima de 8 caracteres y máximo 72 bytes UTF-8 |
| MONGODB_TEST_URI | URI opcional exclusiva de pruebas | La suite reemplaza únicamente el nombre de base por uno temporal |
| RUN_CATALOGO_TESTS, RUN_PRODUCTOS_TESTS, RUN_ARRANQUE_TESTS | Activación expresa de integraciones | Definir en la terminal solo al ejecutar esas pruebas |

No se agrega un secreto de ejemplo que pueda confundirse con una credencial válida. Un JWT ya emitido no se revoca solo por cerrar sesión en el navegador.

Para crear el primer administrador, desde backend: `npm run crear-admin`. Es una operación que escribe en la base configurada; ejecútala únicamente en el entorno que vas a utilizar. El script no duplica ni cambia contraseñas de cuentas existentes. Cambiar ADMIN_PASSWORD en `.env` no cambia la contraseña de MongoDB.

## 6. Ejecutar y compilar

Terminal 1, desde backend: `npm start`. La API espera conexión MongoDB e índices antes de escuchar. Terminal 2, desde frontend/mi-react: `npm run dev`. Abrir la dirección real que indique Vite.

El proxy de desarrollo `/api` apunta a `http://localhost:3000`. Los componentes de imágenes también usan el backend en ese origen. Si se cambia el puerto/host, revisar ambos puntos y CLIENT_ORIGIN; no basta con cambiar solo PORT.

Para compilar, desde frontend/mi-react: `npm run build`. `npm run preview` inspecciona el resultado, pero no configura por sí solo `/api`, almacenamiento de imágenes ni reescritura de rutas de React en un hosting. No se declara un despliegue productivo verificado.

## 7. Pruebas reproducibles

Desde backend, `npm test`: validación y permisos locales; integraciones desactivadas por defecto. Desde frontend/mi-react: `npm test`, `npm run build` y `npm run lint`.

Integración real de catálogo y productos, desde backend:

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

Arranque real de `app.js` y Atlas en una base aislada, desde backend:

```powershell
$env:RUN_ARRANQUE_TESTS = '1'
try {
    npm run test:arranque
} finally {
    Remove-Item Env:RUN_ARRANQUE_TESTS
}
```

La nueva suite inicia `node app.js` como proceso real, verifica respuestas 401/404 y las tres colecciones, detiene el proceso y elimina exclusivamente su base `snk_t38_*`. Comprueba el nombre exacto antes de eliminarla. No imprime la salida privada del proceso. Si la conexión falla, no afirma haber validado el arranque. Una interrupción forzosa puede requerir revisar bases temporales remanentes.

No activar integraciones sin permisos de creación/limpieza en las bases temporales. No vaciar la base compartida para simular un catálogo sin productos.

## 8. Demostración y capturas de entrega

Pendiente de ejecutar en un navegador con Atlas disponible. No se reutilizan los usuarios efímeros de las suites, porque se eliminan al terminar.

| Paso | Acción con datos de demostración | Esperado / evidencia | Trazabilidad |
|---|---|---|---|
| D01 | Admin inicia sesión y crea cliente con POST `/api/usuarios/registro` | 200 login; 201 alta, rol cliente, sin hash expuesto | H1/H2; TC-01, TC-03, TC-05 |
| D02 | Cliente inicia sesión y consulta catálogo | Tarjetas y datos correctos; sin controles administrativos | H3; TC-10, TC-30 |
| D03 | Busca por nombre/marca y un texto inexistente | Coincidencias sin distinguir mayúsculas; estado vacío | H4; TC-12, TC-13 |
| D04 | Abre detalle | Datos, proveedor y stock correctos | TC-11, TC-23 |
| D05 | Admin crea proveedor y producto asociado | Ambos persistidos; rechaza alta sin proveedor | H5/H9; TC-15, TC-21, TC-22 |
| D06 | Edita producto y reasigna proveedor | Persiste y conserva identidad; error no altera registros | H11; TC-24, TC-26, TC-27 |
| D07 | Intenta borrar proveedor con productos | 409 y mensaje comprensible | H8; TC-19 |
| D08 | Elimina producto; después elimina proveedor libre | Producto desaparece; proveedor se puede eliminar | H8/H12; TC-18, TC-25 |
| D09 | Cliente intenta una operación administrativa y luego cierra sesión | 403; rutas protegidas sin sesión llevan al Login | TC-07, TC-14, TC-30 |

Adjuntar capturas o grabación con fecha, entorno, esperado, observado y resultado a los issues correspondientes. Ocultar tokens, contraseñas, URI y datos personales. Para RNF-04 se necesita una medición P95 con volúmenes/entorno declarados; un test rápido no sustituye ese informe.

## 9. Imágenes, respaldo y diferencias de contrato

El código de PR #30 agregó `connect-multiparty`, POST `/api/productos/subirImagen/:id`, GET `/api/productos/obtenerImagen/:id` y archivos estáticos `/imagenes`. El formulario carga JPG/JPEG/PNG/WEBP, escribe archivos en `backend/imagenes` y guarda su ruta relativa en el producto. Los archivos subidos están ignorados por Git: un clon nuevo no trae las imágenes. Respaldar MongoDB y la carpeta de imágenes por separado; recuperar ambos de forma consistente en el entorno correspondiente.

La consulta API de imagen exige JWT, pero los archivos bajo `/imagenes` se sirven públicamente por Express. SPEC indica que no se agregan rutas de carga y que solo Login es público; por ello hay una **diferencia de alcance/permiso que debe resolver el equipo con el docente**, no una ampliación aprobada tácitamente por este manual. No se cambió código ni se reescribió SPEC para ocultarla.

El catálogo ya permite admin y cliente en App.jsx. Persisten por verificar la limpieza del caché tras logout/401 y la redirección visible inmediata tras 401. El middleware de errores escribe el objeto de error en consola: revisar/redactar logs antes de adjuntar evidencias, porque pueden contener el cuerpo inválido recibido.

## 10. Dependencias y pendientes de cierre

`npm audit` encontró la cadena connect-multiparty/multiparty/qs con **2 dependencias de severidad alta y 1 moderada**. Referencias del informe: [connect-multiparty](https://github.com/advisories/GHSA-w2xw-44r3-4v9g), [multiparty](https://github.com/advisories/GHSA-65x3-rw7q-gx94), [qs](https://github.com/advisories/GHSA-6rw7-vpxm-498p). El informe no ofreció arreglo automático para la cadena. Se documenta para revisión; no se ejecutó `npm audit fix`, no se sustituyeron librerías ni se cambió el contrato de imágenes en estas tareas. npm también avisó que connect-multiparty y jwt-simple ya no se mantienen.

- [x] Versiones, lockfiles y plantilla sin secretos revisados.
- [x] Dependencia local faltante instalada y regresión local aprobada.
- [x] Frontend: 18 tests, compilación, lint y arranque HTTP aprobados.
- [x] Ramas, PR fusionados y ausencia de reviews formales documentados.
- [x] Manual reproducible y prueba de arranque aislada disponibles.
- [ ] Restablecer conexión Atlas y repetir T32/T34/T38 en la revisión actual.
- [ ] Resolver o registrar con el responsable el hallazgo de dependencias y la ampliación de imágenes.
- [ ] Completar demostración/capturas y evidencia P95 de T26 que corresponda; no verificada aquí.
- [ ] Añadir el futuro commit/PR conjunto a SNK-53 y SNK-54.
- [ ] Revisar main/develop antes de una futura integración; no usar force-push para ocultar divergencias.

Mensaje propuesto para el único commit que hará el usuario:

```text
SNK-53 SNK-54: T38 revision final y T39 manual tecnico de entrega
```

Este documento registra lo comprobado y lo pendiente. El estado Listo del tablero no convierte los pendientes anteriores en pruebas aprobadas.

## 11. Versiones fijadas para reproducción

Leídas de los manifiestos y lockfiles en esta revisión. Backend se instaló con npm ci; frontend se comprobó con npm ls --depth=0, build, tests y lint. No se afirma que estas sean las versiones más recientes del registro.

| Aplicación | Tipo | Paquete | Rango declarado | Versión lockfile |
|---|---|---|---|---|
| backend | Aplicación | bcryptjs | `^3.0.3` | 3.0.3 |
| backend | Aplicación | connect-multiparty | `^2.2.0` | 2.2.0 |
| backend | Aplicación | cors | `^2.8.5` | 2.8.6 |
| backend | Aplicación | dotenv | `^18.0.10` | 18.0.10 |
| backend | Aplicación | express | `^5.3.0` | 5.3.0 |
| backend | Aplicación | jwt-simple | `^0.6.1` | 0.6.1 |
| backend | Aplicación | mongoose | `^9.13.2` | 9.13.2 |
| frontend/mi-react | Aplicación | bootstrap | `^5.3.9` | 5.3.9 |
| frontend/mi-react | Aplicación | react | `^19.1.1` | 19.3.1 |
| frontend/mi-react | Aplicación | react-dom | `^19.1.1` | 19.3.1 |
| frontend/mi-react | Aplicación | react-router-dom | `^7.18.7` | 7.18.7 |
| frontend/mi-react | Desarrollo/pruebas | @eslint/js | `^9.36.0` | 9.39.5 |
| frontend/mi-react | Desarrollo/pruebas | @testing-library/react | `^16.3.3` | 16.3.3 |
| frontend/mi-react | Desarrollo/pruebas | @testing-library/user-event | `^14.6.15` | 14.6.15 |
| frontend/mi-react | Desarrollo/pruebas | @types/react | `^19.1.13` | 19.3.3 |
| frontend/mi-react | Desarrollo/pruebas | @types/react-dom | `^19.1.9` | 19.3.0 |
| frontend/mi-react | Desarrollo/pruebas | @vitejs/plugin-react | `^5.0.3` | 5.2.0 |
| frontend/mi-react | Desarrollo/pruebas | eslint | `^9.36.0` | 9.39.5 |
| frontend/mi-react | Desarrollo/pruebas | eslint-plugin-react-hooks | `^5.2.0` | 5.2.0 |
| frontend/mi-react | Desarrollo/pruebas | eslint-plugin-react-refresh | `^0.4.20` | 0.4.26 |
| frontend/mi-react | Desarrollo/pruebas | globals | `^16.4.0` | 16.5.0 |
| frontend/mi-react | Desarrollo/pruebas | jsdom | `^29.1.1` | 29.1.1 |
| frontend/mi-react | Desarrollo/pruebas | vite | `^7.1.7` | 7.3.8 |
| frontend/mi-react | Desarrollo/pruebas | vitest | `^5.1.2` | 5.1.2 |
