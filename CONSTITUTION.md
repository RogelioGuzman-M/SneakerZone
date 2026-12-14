# Constitución de SneakerZone

Versión 1.0 · 10/12/2026 · Spec 001.

Este documento fija los principios del proyecto y los criterios de entrega. No certifica que todos estén verificados. El comportamiento se define en [spec.md](specs/001-sneakerzone-mvp/spec.md), la solución en [plan.md](specs/001-sneakerzone-mvp/plan.md) y la evidencia en [tasks.md](specs/001-sneakerzone-mvp/tasks.md). [AGENT.md](AGENT.md) aplica estas reglas al trabajo diario.

## Principios y trazabilidad

| ID | Principio obligatorio | Requisitos | Tareas y verificación |
|---|---|---|---|
| C-01 | El MVP es un catálogo autenticado. No incluye carrito, compras, pedidos ni pagos. | RF-10–RF-14, RF-28, RF-31 | T1, T12, T19, T20, T27; TC-10–TC-14, TC-28, TC-31 |
| C-02 | Existen tres colecciones de dominio: usuarios, proveedores y productos. Usuarios solo admite alta administrativa y autenticación; no CRUD público de cuentas. | RF-01–RF-04, RF-28, RF-31 | T2, T4, T7, T17, T23; TC-01–TC-04, TC-28, TC-31 |
| C-03 | La API verifica JWT y permisos. El cliente no modifica proveedores ni productos. Contraseñas con hash bcrypt; secretos fuera de Git. | RF-03, RF-05–RF-09, RF-30, RF-31; RNF-01–RNF-03 | T5–T7, T18, T23, T31; TC-03, TC-05–TC-09, TC-30, TC-31 |
| C-04 | Todo producto referencia un proveedor existente. Se bloquea su baja si tiene productos; no hay eliminación en cascada. Alta, reasignación y baja coordinan sus transacciones. | RF-19, RF-21, RF-22, RF-24, RF-27; RNF-06 | T2, T11, T13, T14, T24, T30; TC-19, TC-21, TC-22, TC-24, TC-27 |
| C-05 | Validación en el servidor, errores HTTP consistentes y rechazo sin escrituras parciales. | RF-02, RF-20, RF-26, RF-29; RNF-05 | T3, T4, T8, T10, T13, T14, T29, T34; TC-02, TC-20, TC-26, TC-29 |
| C-06 | React/Vite/Bootstrap, Express/CommonJS y Mongoose. Las capas respetan la estructura de PLAN. La caché nunca sustituye la autorización y se invalida según SPEC. | RF-10–RF-27; RNF-03–RNF-07 | T1–T3, T16, T19–T22, T26, T35; TC de cada flujo y evidencia de caché/rendimiento |
| C-07 | Cada cambio conserva H → RF/RNF → T/Jira → código → TC → resultado → commit/PR. Una prueba omitida o un archivo existente no prueban cumplimiento. | RNF-08 y RF-01–RF-31 | T23–T28, T29–T39; matrices de SPEC/PLAN/TASK |
| C-08 | La entrega tiene instalación reproducible, dependencias fijadas, evidencia sin secretos y revisión hacia develop. Las fechas y los estados reflejan hechos. | RF-28–RF-31; RNF-07, RNF-08 | T1, T27, T28, T33, T38, T39; README, lockfiles, registros y PR |

## Autoridad documental

1. Los principios anteriores delimitan el alcance y la integridad.
2. SPEC define comportamientos y criterios de aceptación, con prioridad sobre decisiones técnicas contradictorias.
3. PLAN implementa esos requisitos sin inventar funciones ni rebajar permisos.
4. TASK conserva responsables, dependencias, claves Jira, casos y evidencias.
5. README describe instalación y uso; AGENT regula la colaboración.

Si se detecta una contradicción, se registra con sus IDs y se resuelve antes de cambiar el contrato. Los documentos no se interpretan como autorización para publicar, desplegar o hacer cambios Git que el usuario no haya pedido.

## Definición de terminado

- Cumple el criterio «Hecho cuando» de la tarea y sus RF/RNF.
- Tiene TC ejecutados y resultados observados; los mocks, la integración real y la revisión visual se identifican por separado.
- Conserva evidencia reproducible en Jira o en el repositorio, sin credenciales.
- El issue enlaza el commit/PR y el PR indica la validación y los pendientes reales.
- Está revisado e integrado según el flujo del equipo. Código implementado, pruebas aprobadas e integración son estados distintos.

El panel visual de productos, los puntos de conformidad y los estados pendientes registrados en TASK impiden declarar completado todo el MVP por una actualización documental.

## Enmiendas

Cada modificación registra fecha, principio afectado, motivo, RF/RNF y tareas impactadas. Se actualizan SPEC, PLAN, TASK y README cuando corresponda. No se cambian retrospectivamente resultados ni se marcan pruebas planificadas como ejecutadas.

| Fecha | Versión | Cambio | Trazabilidad |
|---|---|---|---|
| 10/12/2026 | 1.0 | Consolidación de reglas ya presentes en la Spec 001 y del proceso de evidencia | C-01–C-08; RNF-08; T27, T38, T39 |
