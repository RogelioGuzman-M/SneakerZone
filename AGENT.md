# Guía de colaboración de SneakerZone

Versión 1.0 · 10/12/2026. Archivo singular solicitado para la entrega: `AGENT.md`. No presupone que las herramientas lo carguen automáticamente como `AGENTS.md`.

Esta guía se dirige al equipo y a los asistentes que trabajan en el repositorio. Su alcance es documental y operativo; no añade funcionalidades al MVP.

## Lectura inicial

1. [CONSTITUTION.md](CONSTITUTION.md): principios C-01–C-08.
2. [spec.md](specs/001-sneakerzone-mvp/spec.md): historias H1–H12, RF-01–RF-31 y RNF-01–RNF-08.
3. [plan.md](specs/001-sneakerzone-mvp/plan.md): arquitectura, contratos e integridad.
4. [tasks.md](specs/001-sneakerzone-mvp/tasks.md): tarea concreta, dependencia, Jira y criterio de terminado.
5. [README.md](README.md): instalación y comandos vigentes.

La especificación, el plan y las tareas se conservan en `specs/001-sneakerzone-mvp/`; son los documentos canónicos. AGENT.md y CONSTITUTION.md se encuentran en la raíz. No mantener copias independientes con requisitos contradictorios.

## Procedimiento por tarea

1. Inspeccionar la rama y los cambios locales, respetando trabajo ajeno.
2. Identificar Tn, clave SNK, historia, RF/RNF y TC. Confirmar dependencias.
3. Revisar modelos, rutas, controladores y frontend afectados antes de editar.
4. Implementar únicamente lo solicitado, siguiendo CommonJS en backend y módulos de React en frontend.
5. Validar los escenarios relevantes y conservar resultados. Si el usuario pide solo lectura, no modificar archivos ni ejecutar pruebas.
6. Documentar archivos cambiados, validación, limitaciones y evidencia pendiente.
7. Hacer commit, push, PR, merge o despliegue únicamente si el usuario lo solicita explícitamente. La existencia de una tarea o clave Jira no autoriza esas acciones.

## Reglas técnicas

- `/api` se agrega una vez en `backend/app.js`; el router contiene rutas sin ese prefijo.
- El único endpoint público de negocio es `POST /api/login`. El alta de clientes exige administrador; siempre asigna rol cliente.
- Toda lectura de productos exige JWT; escrituras de productos y todo el CRUD de proveedores exigen administrador.
- Validar el cuerpo y usar listas explícitas de campos; no aceptar `_id`, roles o campos internos elegidos por el cliente.
- Conservar la coordinación transaccional de T11/T13/T14. No sustituirla por una comprobación aislada del proveedor.
- No agregar colecciones, endpoints de cuentas, compra, carrito ni librerías sin una necesidad del alcance y su trazabilidad.
- No exponer `.env`, URI con credenciales, tokens, contraseñas ni hashes en Git, mensajes, capturas o resultados.
- No alterar el contrato de caché de SPEC para ocultar errores de permisos o datos obsoletos.

## Validación y evidencias

`npm test` en backend ejecuta las pruebas locales. La integración T32 se activa separadamente según [backend/README.md](backend/README.md); utiliza una base temporal única y comprueba su nombre antes de eliminarla. No vaciar la base de desarrollo para simular estados vacíos.

Las capturas y resultados manuales pueden conservarse en Jira. Cada registro identifica TC, pasos, datos de prueba sin secretos, esperado, observado, entorno, fecha y resultado. No afirmar que un requerimiento pasó solo porque existe un test con un nombre parecido.

## Mapa de responsabilidades

| Trabajo | Reglas aplicables | Documentos y trazabilidad |
|---|---|---|
| Identidad, JWT y permisos | C-02, C-03, C-05 | H1–H2; T4–T7, T17–T18, T23, T31; TC-01–TC-09, TC-30, TC-31 |
| Catálogo y búsqueda | C-01, C-03, C-06 | H3–H4; T12, T19–T20, T25, T32; TC-10–TC-14 |
| Proveedores | C-03–C-05 | H5–H8; T8–T11, T21, T24, T29–T30; TC-15–TC-20, TC-27, TC-29, TC-30 |
| Productos e inventario | C-03–C-06 | H9–H12; T12–T15, T22, T25, T34; TC-21–TC-27, TC-29, TC-30 |
| Calidad y entrega | C-07, C-08 | T26–T28, T33–T39; RF/RNF aplicables en TASK |

## Informe de cambios

Comunicar resultado, archivos modificados y verificación realizada. Diferenciar código inspeccionado, pruebas automatizadas, integración real, pruebas declaradas por el usuario y cierre formal en Jira. Registrar contradicciones en TASK; no cambiar el estado remoto ni enviar mensajes a otros por iniciativa propia.
