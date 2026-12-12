# Tareas — Spec 001: SneakerZone MVP

> Documentación SDD de entrega. Actualizada el 11/12/2026 mediante inspección del repositorio; esta revisión documental no ejecuta pruebas ni consulta el estado actual de Jira.
>
> Cadena verificable: [CONSTITUTION.md](../../CONSTITUTION.md) → [spec.md](spec.md) → [plan.md](plan.md) → [tasks.md](tasks.md) → código, TC, evidencia y commit/PR. [AGENT.md](../../AGENT.md) define la colaboración; [README.md](../../README.md), la instalación y uso.

**Registro histórico de Jira al 7 de diciembre de 2026 (no revalidado en esta revisión):** T1–T6 y T16 constan como Listo; las tareas T7–T15 y T17–T39 están planificadas y pendientes hasta disponer de evidencia. No se registran retroactivamente ejecuciones. Se programan 12 sprints diarios del 30 de noviembre al 11 de diciembre de 2026 (fechas inclusivas, incluidos fines de semana).
**Fuentes de verdad:** [spec.md](spec.md) (qué debe cumplir) y [plan.md](plan.md) (cómo se implementa). Cualquier cambio de alcance se actualiza primero en la spec.
**Formato:** como `habits-cli/specs/001-habits-mvp/tasks.md` de MoureDev: tareas `Tn`, checkbox, requisitos y criterio **Hecho cuando**. Se amplía la trazabilidad a historias (H), RF, RNF, TC, dependencias y módulos porque lo exige este proyecto.
**Reglas innegociables:** tres colecciones `usuarios`, `proveedores`, `productos`; usuarios solo creación y autenticación; CRUD completo de proveedores/productos; `proveedorId` siempre existente; catálogo solo autenticado; cliente sin permisos de modificación; no carrito/pedidos/compras.

**Ajuste de arquitectura (3 de diciembre de 2026):** los controladores contienen validación y operaciones MongoDB; `services/` se reserva para APIs externas. T4 usa bcryptjs y T5 firma con `jwt-simple` en `middleware/encodeToken.js`, siguiendo API-Deportes. Las casillas conservan el cierre formal del equipo.

## Registro de trazabilidad de entrega (cotejo local T27, 11/12/2026)

Las casillas conservan el cierre formal histórico: no se marcan todas como terminadas por existir código. Un commit demuestra un cambio, no que todas sus pruebas pasaron. Jira y el PR deben completar las evidencias faltantes.

| Tarea | Jira declarado | RF de referencia | Commit/PR localizado |
|---|---|---|---|
| [T1: Preparar repositorio y estructura](#t1) | `SNK-15` | [RF-28](spec.md#rf-28), [RF-31](spec.md#rf-31) | [074ee70](https://github.com/RogelioGuzman-M/SneakerZone/commit/074ee70ea370765e81b5f6c0a3940e4d46b5c2d3) |
| [T2: Conexión MongoDB y modelos de las tres colecciones](#t2) | `SNK-17` | [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-27](spec.md#rf-27), [RF-28](spec.md#rf-28) | [d43ba7d](https://github.com/RogelioGuzman-M/SneakerZone/commit/d43ba7d0784dffabbd3310fdc832811ded5308e9) |
| [T3: Configurar Express y manejo uniforme de errores](#t3) | `SNK-18` | [RF-02](spec.md#rf-02), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-20](spec.md#rf-20), [RF-26](spec.md#rf-26), [RF-29](spec.md#rf-29), [RF-31](spec.md#rf-31) | [ea0a0d8](https://github.com/RogelioGuzman-M/SneakerZone/commit/ea0a0d8ac3199b9d10639975fed9b2c06d1c281d) |
| [T4: Registrar clientes, sin CRUD de usuarios](#t4) | `SNK-19` | [RF-01](spec.md#rf-01), [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-04](spec.md#rf-04), [RF-28](spec.md#rf-28), [RF-31](spec.md#rf-31) | [2726711](https://github.com/RogelioGuzman-M/SneakerZone/commit/27267115bc8730fceecebe5fd72e9215b107d518) |
| [T5: Login y emisión de JWT](#t5) | [`SNK-20`](https://miniroyerguzman.atlassian.net/browse/SNK-20) | [RF-05](spec.md#rf-05), [RF-06](spec.md#rf-06), [RF-31](spec.md#rf-31) | [a209615](https://github.com/RogelioGuzman-M/SneakerZone/commit/a209615ef3b53f51d350a118cbff8bef7386b1cc) |
| [T6: Middleware decodeToken y autorización de administrador](#t6) | `SNK-21` | [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-14](spec.md#rf-14), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | [5fbb534](https://github.com/RogelioGuzman-M/SneakerZone/commit/5fbb534fbfce8fefb7c48002d38ef2db531b5c22) |
| [T7: Alta inicial segura de administrador](#t7) | `SNK-22` | [RF-03](spec.md#rf-03), [RF-09](spec.md#rf-09), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | [0d3c43d](https://github.com/RogelioGuzman-M/SneakerZone/commit/0d3c43dde08456c67370cb23bb92ea688c96fe8d) |
| [T8: Crear proveedores con validación](#t8) | `SNK-23` | [RF-15](spec.md#rf-15), [RF-20](spec.md#rf-20), [RF-30](spec.md#rf-30) | [7b87208](https://github.com/RogelioGuzman-M/SneakerZone/commit/7b872083513d552c13c94805d62b856f24d14c6a) |
| [T9: Consultar listado y detalle de proveedores](#t9) | `SNK-24` | [RF-16](spec.md#rf-16), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [026b794](https://github.com/RogelioGuzman-M/SneakerZone/commit/026b7940417c2771473250f678914f38e2be5d4c) |
| [T10: Actualizar proveedores conservando referencias](#t10) | `SNK-25` | [RF-17](spec.md#rf-17), [RF-20](spec.md#rf-20), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [c60e751](https://github.com/RogelioGuzman-M/SneakerZone/commit/c60e751046c9201099c7c135cabcf6811ae6d5d6) |
| [T11: Eliminar proveedores sin productos asociados](#t11) | `SNK-26` | [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-27](spec.md#rf-27), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [3615d9c](https://github.com/RogelioGuzman-M/SneakerZone/commit/3615d9c14dbc16d8a2b56da8af751bcde83c0060) |
| [T12: Consultar catálogo, inventario y detalle de productos](#t12) | `SNK-27` | [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-23](spec.md#rf-23), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [6ef1874](https://github.com/RogelioGuzman-M/SneakerZone/commit/6ef187427ad11abc8ec852207872c9d98feba5a6) |
| [T13: Crear producto con proveedor existente obligatorio](#t13) | `SNK-28` | [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-30](spec.md#rf-30) | [f416034](https://github.com/RogelioGuzman-M/SneakerZone/commit/f4160348c25722309f84acf181a301f27bdce7c2) |
| [T14: Actualizar producto y reasignar proveedor](#t14) | `SNK-29` | [RF-24](spec.md#rf-24), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [6082e1c](https://github.com/RogelioGuzman-M/SneakerZone/commit/6082e1ce7831bc6a5f64df9430c64dd4a959e8a8) |
| [T15: Eliminar productos del catálogo](#t15) | `SNK-30` | [RF-25](spec.md#rf-25), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [c698f10](https://github.com/RogelioGuzman-M/SneakerZone/commit/c698f10336cbe7ea5ca6da2099922cf9b4281ed8) |
| [T16: Cliente HTTP y estado de sesión en memoria](#t16) | [`SNK-31`](https://miniroyerguzman.atlassian.net/browse/SNK-31) | [RF-05](spec.md#rf-05), [RF-07](spec.md#rf-07), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-14](spec.md#rf-14), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | [db9ed5c](https://github.com/RogelioGuzman-M/SneakerZone/commit/db9ed5cde52836274ee34405bce71d89429d599e) · [PR #2](https://github.com/RogelioGuzman-M/SneakerZone/pull/2) |
| [T17: Login y registro de clientes](#t17) | `SNK-32` | [RF-01](spec.md#rf-01), [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-05](spec.md#rf-05), [RF-06](spec.md#rf-06), [RF-31](spec.md#rf-31) | [5b30967](https://github.com/RogelioGuzman-M/SneakerZone/commit/5b3096749d75306256461cf8226abd8109ed35bd) |
| [T18: Rutas React y protección de vistas](#t18) | `SNK-33` | [RF-07](spec.md#rf-07), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-14](spec.md#rf-14), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | [30fab18](https://github.com/RogelioGuzman-M/SneakerZone/commit/30fab18ebbfd22676c0bdaab494b910fba3e3968) |
| [T19: Pantalla de catálogo y búsqueda](#t19) | `SNK-34` | [RF-10](spec.md#rf-10), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14) | [f21618c](https://github.com/RogelioGuzman-M/SneakerZone/commit/f21618ca6b076db1b484c4798e096ad0acf15977) |
| [T20: Pantalla de detalle de tenis](#t20) | [`SNK-35`](https://miniroyerguzman.atlassian.net/browse/SNK-35) | [RF-11](spec.md#rf-11), [RF-14](spec.md#rf-14), [RF-29](spec.md#rf-29) | [e34be4c](https://github.com/RogelioGuzman-M/SneakerZone/commit/e34be4c2c960171f32dcf3d6537687ed85b2887d) · [PR #19](https://github.com/RogelioGuzman-M/SneakerZone/pull/19) |
| [T21: Panel administrativo de proveedores](#t21) | [`SNK-36`](https://miniroyerguzman.atlassian.net/browse/SNK-36) | [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [00271b4](https://github.com/RogelioGuzman-M/SneakerZone/commit/00271b4e38ac3b2db47b85beb78c816f4dddc18d) · [PR #21](https://github.com/RogelioGuzman-M/SneakerZone/pull/21) |
| [T22: Panel administrativo de productos](#t22) | [`SNK-37`](https://miniroyerguzman.atlassian.net/browse/SNK-37) | [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [c626e07](https://github.com/RogelioGuzman-M/SneakerZone/commit/c626deaae00ad343f26d47bc85c2881bf24d032a) · [PR #25](https://github.com/RogelioGuzman-M/SneakerZone/pull/25) |
| [T23: Pruebas de registro, login y permisos](#t23) | [`SNK-38`](https://miniroyerguzman.atlassian.net/browse/SNK-38) | [RF-01](spec.md#rf-01), [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-04](spec.md#rf-04), [RF-05](spec.md#rf-05), [RF-06](spec.md#rf-06), [RF-07](spec.md#rf-07), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-14](spec.md#rf-14), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | [f8d7bec](https://github.com/RogelioGuzman-M/SneakerZone/commit/f8d7bec4bf48c86d25f6be7ce905e6b33829cdcb) · PR no localizado |
| [T24: Pruebas de proveedores e integridad](#t24) | [`SNK-39`](https://miniroyerguzman.atlassian.net/browse/SNK-39) | [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-27](spec.md#rf-27), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [3334e07](https://github.com/RogelioGuzman-M/SneakerZone/commit/3334e0718208f16dd9fa4f8eec45a4c897a6924d) · [PR #26](https://github.com/RogelioGuzman-M/SneakerZone/pull/26) |
| [T25: Pruebas de productos y catálogo](#t25) | [`SNK-40`](https://miniroyerguzman.atlassian.net/browse/SNK-40) | [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | [1932c3e](https://github.com/RogelioGuzman-M/SneakerZone/commit/1932c3e9427fc16bdf0d64dfc8dc5ee2173ef484) · [PR #29](https://github.com/RogelioGuzman-M/SneakerZone/pull/29) |
| [T26: Verificación de rendimiento y usabilidad](#t26) | [`SNK-41`](https://miniroyerguzman.atlassian.net/browse/SNK-41) | [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-16](spec.md#rf-16), [RF-23](spec.md#rf-23), [RF-28](spec.md#rf-28) | [ee07860](https://github.com/RogelioGuzman-M/SneakerZone/commit/ee07860a98b5f4aa1ed4480a7ae8e6aaa2281d42) · [PR #30](https://github.com/RogelioGuzman-M/SneakerZone/pull/30) |
| [T27: Auditoría RF↔TC y entrega SDD](#t27) | [`SNK-42`](https://miniroyerguzman.atlassian.net/browse/SNK-42) | [RF-01](spec.md#rf-01), [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-04](spec.md#rf-04), [RF-05](spec.md#rf-05), [RF-06](spec.md#rf-06), [RF-07](spec.md#rf-07), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-28](spec.md#rf-28), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | Pendiente de commit/PR de auditoría |
| [T28: Demostración funcional del MVP](#t28) | `SNK-43` | [RF-01](spec.md#rf-01), [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-04](spec.md#rf-04), [RF-05](spec.md#rf-05), [RF-06](spec.md#rf-06), [RF-07](spec.md#rf-07), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-28](spec.md#rf-28), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | Pendiente de vincular |
| [T29: Validar integración de alta de proveedores en Atlas](#t29) | `SNK-44` | [RF-15](spec.md#rf-15), [RF-20](spec.md#rf-20), [RF-30](spec.md#rf-30) | Pendiente de vincular |
| [T30: Pruebas automatizadas de validación de proveedores y productos](#t30) | `SNK-45` | [RF-15](spec.md#rf-15), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27) | [782c5e2](https://github.com/RogelioGuzman-M/SneakerZone/commit/782c5e2e2950efb1ff312306b8cc5c61b3114edd) |
| [T31: Pruebas de regresión de permisos en operaciones administrativas](#t31) | `SNK-46` | [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-30](spec.md#rf-30) | [00703de](https://github.com/RogelioGuzman-M/SneakerZone/commit/00703de32d8c06113806ae9b41635778aff2e889) |
| [T32: Pruebas de integración del catálogo y búsqueda](#t32) | `SNK-47` | [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14) | [b68430c](https://github.com/RogelioGuzman-M/SneakerZone/commit/b68430c5774940def1ae84d2fd84f6277ad948a4) |
| [T33: Documentar contratos y ejemplos de API para frontend](#t33) | `SNK-48` | [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-28](spec.md#rf-28), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | Pendiente de vincular |
| [T34: Corrección e integración de endpoints de productos](#t34) | `SNK-49` | [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30) | Pendiente de vincular |
| [T35: Pruebas de casos límite de autenticación y datos](#t35) | `SNK-50` | [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-22](spec.md#rf-22), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27) | Pendiente de vincular |
| [T36: Revisión de seguridad y manejo uniforme de errores API](#t36) | [`SNK-51`](https://miniroyerguzman.atlassian.net/browse/SNK-51) | [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | [633d40f](https://github.com/RogelioGuzman-M/SneakerZone/commit/633d40f154ecf936c7f3d4e88c1feee2c0ced500) |
| [T37: Revisión de accesibilidad y compatibilidad de interfaz](#t37) | `SNK-52` | [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27) | Pendiente de vincular |
| [T38: Revisión final de integración Git, versiones y demostración](#t38) | `SNK-53` | [RF-01](spec.md#rf-01), [RF-02](spec.md#rf-02), [RF-03](spec.md#rf-03), [RF-04](spec.md#rf-04), [RF-05](spec.md#rf-05), [RF-06](spec.md#rf-06), [RF-07](spec.md#rf-07), [RF-08](spec.md#rf-08), [RF-09](spec.md#rf-09), [RF-10](spec.md#rf-10), [RF-11](spec.md#rf-11), [RF-12](spec.md#rf-12), [RF-13](spec.md#rf-13), [RF-14](spec.md#rf-14), [RF-15](spec.md#rf-15), [RF-16](spec.md#rf-16), [RF-17](spec.md#rf-17), [RF-18](spec.md#rf-18), [RF-19](spec.md#rf-19), [RF-20](spec.md#rf-20), [RF-21](spec.md#rf-21), [RF-22](spec.md#rf-22), [RF-23](spec.md#rf-23), [RF-24](spec.md#rf-24), [RF-25](spec.md#rf-25), [RF-26](spec.md#rf-26), [RF-27](spec.md#rf-27), [RF-28](spec.md#rf-28), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | Pendiente de vincular |
| [T39: Manual técnico de instalación y evidencias de entrega](#t39) | `SNK-54` | [RF-28](spec.md#rf-28), [RF-29](spec.md#rf-29), [RF-30](spec.md#rf-30), [RF-31](spec.md#rf-31) | Pendiente de vincular |

### Evidencia disponible y diferencias abiertas

- **Auditoría T27 — 11/12/2026 (solo repositorio):** la matriz de [spec.md](spec.md) contiene RF-01–RF-31, cada uno vinculado al TC con el mismo número; la matriz inversa de [tasks.md](tasks.md) contiene también los 31 pares sin faltantes. La matriz H1–H12 y la matriz RNF-01–RNF-08 existen. La correspondencia documental no significa que cada caso se haya ejecutado; no se consultó el estado actual de Jira ni se repitieron pruebas.
- **Referencias Git cotejadas:** T20 → commit `e34be4c` / PR #19; T21 → `00271b4` / PR #21; T22 → `c626e07` / PR #25; T23 → `f8d7bec` (no se localizó PR); T24 → `3334e07` / PR #26; T25 → `1932c3e` / PR #29; T26 → `ee07860` / PR #30. T16 y T36 también tienen commit/PR o commit referenciados en el registro. Las claves Jira vinculadas en la tabla son las declaradas, no estados Jira revalidados.
- **Discrepancias de referencias:** el commit de T21 tiene `SNK-35` en su mensaje aunque PR #21 y T21 declaran `SNK-36`; el commit de T24 dice `SNK-37` aunque PR #26 y T24 declaran `SNK-39`. No se reescribe el historial ni se cambia la clave Jira. Se corrigió el vínculo de commit de T20, que apuntaba al panel de proveedores y no a la pantalla de detalle.
- **Evidencia pendiente:** `Pruebas_23.txt` registra resultados sin comando, conteo ni pasos reproducibles; `Pruebas_24.txt` declara pendientes los 404/409 y la concurrencia real. T25 documenta pruebas de componentes e integración, pero T26 no presenta medición P95 ni evidencia visual móvil/escritorio; RNF-04/05 y parte de RNF-08 no pueden darse por validados. Los estados de las tareas continúan pendientes hasta acreditar los criterios y su registro en Jira.
- **Discrepancia de alcance sin resolver:** el commit/PR de T26 añadió `POST /api/productos/subirImagen/:id` y `GET /api/productos/obtenerImagen/:id`; [spec.md](spec.md) limita la API a 12 endpoints y dice que no se agregan rutas para subir imágenes. Se registra para decisión del equipo; esta auditoría no modifica el spec ni el código.
- T7-T15: los doce endpoints del contrato están implementados; el commit T26 añadió además dos rutas de imágenes, cuya discrepancia con el alcance del spec queda registrada arriba.
- T19/T20: existen catálogo, búsqueda y detalle. T21: existen AdminProveedores.jsx y su modelo. T22: App.jsx enruta AdminProductos.jsx; T25 prueba sus interacciones en jsdom, pero esto no acredita por sí solo la inspección visual/responsive de T26.
- T23/T29-T31: existen backend/test/proveedorControl.test.js y backend/test/permisos.test.js; T23 cuenta con un reporte, pero necesita comando, conteo y pasos reproducibles para enlazar todos los TC que declara.
- T32/SNK-47: existe backend/test/catalogo.integracion.test.js y commit b68430c. Ejecución anterior en esta sesión: 10 pruebas de integración reales y 32 pruebas existentes aprobadas. El usuario informó que las pruebas visuales pasaron; capturas, fecha y detalle deben conservarse en Jira. Esta revisión documental no repite pruebas.
- Pendientes de conformidad: acceso de admin al catálogo en React, limpieza de caché al cerrar sesión y redirección visible tras 401. Evaluar API e interfaz por separado.
- T26 tiene commit/PR, pero requiere evidencias P95 y móvil/escritorio específicas; no se deducen de que el catálogo cargue.
- T27/T38/T39: esta documentación aporta a auditoría y manual, sin aprobar toda la entrega ni actualizar Jira automáticamente. T27 requiere cerrar las discrepancias y adjuntar la auditoría a SNK-42 con su commit/PR.

## Convenciones de seguimiento

- Cada `RF-NN` se comprueba con `TC-NN`, prueba prevista en [spec.md](spec.md) y [plan.md](plan.md). Un identificador TC no significa prueba ya ejecutada.
- Evidencia mínima al terminar: resultado de prueba, enlace a issue Jira (si el equipo lo usa), commit o PR Git/GitHub y captura o registro de demo según corresponda.
- Dependencias por identificador de tarea; los nombres y rutas corresponden a las secciones 3 y 5 del [plan.md](plan.md). Los responsables son **Rogelio (A), Ángel (B), Luz María (C) y Andrew Morales (D)**; la rama, issue y PR usan la clave Jira real cuando exista.
- En `routers/rutas.js` se utilizan las rutas de clase *sin* prefijo; `app.js` agrega `/api` una sola vez.
- En las pruebas, los endpoints de usuarios disponibles son solo `POST /api/usuarios/registro` (solo admin) y `POST /api/login` (público); consultas internas de credenciales no son endpoints públicos.

## Fase 1 — Base del proyecto

<a id="t1"></a>

- [x] **T1. Preparar repositorio y estructura**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-15` · Sprint: **Sprint 1** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-28, RF-31 | RNF-07, RNF-08.
  - **Depende de:** —.
  - **Archivos/módulos:** `backend/{config,control,imagenes,middleware,modelo,routers,services}/`, `backend/app.js`, `frontend/mi-react/{public,src/components,src/data,src/assets,src/Models}/`, `specs/001-sneakerzone-mvp/`.
  - **Trabajo:** Crear la estructura exacta prevista en el plan, instalar Express/Mongoose y React/Vite; configurar `.gitignore` para `.env` y `node_modules`; no agregar nuevas colecciones.
  - **Hecho cuando:** Backend y frontend inician en local, Git excluye secretos y dependencias y la estructura coincide con el apartado 3 del plan.

<a id="t2"></a>

- [x] **T2. Conexión MongoDB y modelos de las tres colecciones**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-17` · Sprint: **Sprint 2** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1, H5–H12 | RF-21, RF-22, RF-27, RF-28 | RNF-06, RNF-07.
  - **Depende de:** T1.
  - **Archivos/módulos:** `backend/config/db.js`, `backend/modelo/{usuario,proveedor,producto}.js`.
  - **Trabajo:** Definir los campos del spec, hash de contraseña, rol, correo único, timestamps y `Producto.proveedorId` obligatorio (`ObjectId`, ref `Proveedor`); agregar índices previstos.
  - **Hecho cuando:** Se pueden persistir documentos de prueba en exactamente `usuarios`, `proveedores`, `productos`; la relación tiene el campo obligatorio y los datos inválidos se rechazan. **TC-28** y comprobación inicial de **TC-22/TC-27**.

<a id="t3"></a>

- [x] **T3. Configurar Express y manejo uniforme de errores**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-18` · Sprint: **Sprint 1** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-02, RF-08, RF-09, RF-20, RF-26, RF-29, RF-31 | RNF-03, RNF-05, RNF-07.
  - **Depende de:** T1.
  - **Archivos/módulos:** `backend/app.js`, `backend/middleware/errores.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Configurar JSON, CORS limitado al origen del frontend y montaje `/api`; respuesta de error estructurada; estados 400/422, 401, 403, 404, 409 y 500.
  - **Hecho cuando:** Las peticiones inválidas no filtran información interna y el router aplica el prefijo una sola vez; pruebas base para **TC-29, TC-31**.

## Fase 2 — Usuarios y autenticación

<a id="t4"></a>

- [x] **T4. Registrar clientes, sin CRUD de usuarios**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-19` · Sprint: **Sprint 3** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1 | RF-01, RF-02, RF-03, RF-04, RF-28, RF-31 | RNF-01, RNF-05, RNF-07.
  - **Depende de:** T2, T3.
  - **Archivos/módulos:** `backend/control/usuarioControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Implementar `POST /api/usuarios/registro` protegido por JWT y rol administrador; validación de nombre/correo/contraseña, hash bcrypt, duplicado 409, rol forzado `cliente`; no exponer listado, actualización ni eliminación de usuarios.
  - **Hecho cuando:** El alta administrativa válida crea cliente; correo duplicado/datos inválidos se rechazan; solicitud sin rol administrador falla y el alta autorizada asigna `cliente`; no existen rutas de CRUD usuario. **TC-01, TC-02, TC-03, TC-04**.

<a id="t5"></a>

- [x] **T5. Login y emisión de JWT**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-20` · Sprint: **Sprint 4** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2 | RF-05, RF-06, RF-31 | RNF-01, RNF-02, RNF-03.
  - **Depende de:** T4.
  - **Archivos/módulos:** `backend/control/usuarioControl.js`, `backend/middleware/encodeToken.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Implementar `POST /api/login`; consulta interna por correo, `bcrypt.compare`, JWT firmado con `sub`, `rol`, `exp`; error genérico para credenciales incorrectas.
  - **Hecho cuando:** Usuario válido recibe JWT firmado con expiración; credenciales incorrectas no emiten token ni revelan la existencia del correo. **TC-05, TC-06**.

<a id="t6"></a>

- [x] **T6. Middleware decodeToken y autorización de administrador**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-21` · Sprint: **Sprint 4** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2–H12 | RF-08, RF-09, RF-14, RF-30, RF-31 | RNF-02, RNF-03.
  - **Depende de:** T5.
  - **Archivos/módulos:** `backend/middleware/auth.js`, `backend/routers/rutas.js`.
  - **Trabajo:** Verificar firma, caducidad y existencia interna de cuenta; exponer `decodeToken` y `verificarAdministrador`; exigir token para productos/proveedores y rol admin en operaciones administrativas.
  - **Hecho cuando:** Sin token, vencido o manipulado → 401; token cliente en administración → 403; tokens válidos acceden solo a rutas permitidas. **TC-08, TC-09, TC-14, TC-30, TC-31**.

<a id="t7"></a>

- [ ] **T7. Alta inicial segura de administrador**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-22` · Sprint: **Sprint 5** (un día) · Estimación: **3 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2, H5–H12 | RF-03, RF-09, RF-30, RF-31 | RNF-01, RNF-02, RNF-03.
  - **Depende de:** T4–T6.
  - **Archivos/módulos:** `backend/control/usuarioControl.js`, `backend/README.md`.
  - **Trabajo:** Documentar un procedimiento local controlado de creación de la primera cuenta administradora usando variables de entorno; no habilitar endpoint público nuevo ni roles elegibles en registro.
  - **Hecho cuando:** Existe un admin de prueba creado fuera del alta administrativa, el procedimiento no expone secretos en Git y el intento de registrarse como admin sigue fallando. **TC-03, TC-09, TC-31**.

## Fase 3 — Backend de proveedores

<a id="t8"></a>

- [ ] **T8. Crear proveedores con validación**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-23` · Sprint: **Sprint 5** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H5 | RF-15, RF-20, RF-30 | RNF-03, RNF-05.
  - **Depende de:** T2, T3, T6.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `POST /api/proveedores/alta`; validar nombreComercial, correoContacto y telefono; acceso administrador.
  - **Hecho cuando:** Admin crea proveedor (201); cuerpo incompleto o correo inválido no se persiste; cliente recibe 403. **TC-15, TC-20, TC-30**.

<a id="t9"></a>

- [ ] **T9. Consultar listado y detalle de proveedores**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-24` · Sprint: **Sprint 6** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H6 | RF-16, RF-29, RF-30 | RNF-03, RNF-04, RNF-05.
  - **Depende de:** T8.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `GET /api/proveedores/obtenerVarios` y `GET /api/proveedores/obtenerUno/:id`, solo admin; proteger consultas y dar 404 en id inexistente.
  - **Hecho cuando:** Admin puede listar/ver detalle; identificador inexistente → 404; cliente → 403. **TC-16, TC-29, TC-30**.

<a id="t10"></a>

- [ ] **T10. Actualizar proveedores conservando referencias**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-25` · Sprint: **Sprint 7** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H7 | RF-17, RF-20, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T9.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `PUT /api/proveedores/actualizar/:id`; validar campos y preservar `_id` vinculado a productos.
  - **Hecho cuando:** Modificación válida persiste; inválida no deja cambios parciales; id inexistente → 404; token cliente → 403. **TC-17, TC-20, TC-29, TC-30**.

<a id="t11"></a>

- [ ] **T11. Eliminar proveedores sin productos asociados**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-26` · Sprint: **Sprint 8** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H8, H9 | RF-18, RF-19, RF-27, RF-29, RF-30 | RNF-03, RNF-06.
  - **Depende de:** T9, T13.
  - **Archivos/módulos:** `backend/control/proveedorControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `DELETE /api/proveedores/baja/:id`; si `Producto.exists({proveedorId:id})`, devolver 409; en otro caso eliminar; coordinar con altas de productos según plan para evitar huérfanos.
  - **Hecho cuando:** Proveedor libre se elimina; asociado se bloquea 409; inexistente → 404 y nunca queda un producto huérfano. **TC-18, TC-19, TC-27, TC-29, TC-30**.

## Fase 4 — Backend de productos

<a id="t12"></a>

- [ ] **T12. Consultar catálogo, inventario y detalle de productos**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-27` · Sprint: **Sprint 5** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3, H4, H10 | RF-10, RF-11, RF-12, RF-13, RF-14, RF-23, RF-29, RF-30 | RNF-02, RNF-03, RNF-04, RNF-05.
  - **Depende de:** T2, T3, T6.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `GET /api/productos/obtenerVarios?buscar=` y `/api/productos/obtenerUno/:id`; consulta autenticada por nombre/marca sin distinguir mayúsculas; incluir proveedor mediante `populate`, estados vacíos y 404.
  - **Hecho cuando:** Cliente/admin consultan productos y proveedor, sin token → 401, búsqueda funciona, producto inexistente → 404. **TC-10, TC-11, TC-12, TC-13, TC-14, TC-23, TC-29, TC-30**.

<a id="t13"></a>

- [ ] **T13. Crear producto con proveedor existente obligatorio**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-28` · Sprint: **Sprint 6** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H9 | RF-21, RF-22, RF-26, RF-27, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T8, T6.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `POST /api/productos/alta`; validar nombre, marca, modelo, talla, precio, existencias y proveedorId; verificar existencia real del proveedor; preparar coordinación de concurrencia con T11.
  - **Hecho cuando:** Solo admin puede crear; proveedor omitido, malformado o inexistente → rechazo sin inserción; precio negativo/stock fraccionario → rechazo. **TC-21, TC-22, TC-26, TC-27, TC-30**.

<a id="t14"></a>

- [ ] **T14. Actualizar producto y reasignar proveedor**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-29` · Sprint: **Sprint 7** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H11 | RF-24, RF-26, RF-27, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T12, T13.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `PUT /api/productos/actualizar/:id`; validar valores y nuevo proveedor si cambia; no guardar cambios parciales ante error.
  - **Hecho cuando:** Cambio válido persiste; proveedor inexistente/valor inválido no altera producto; id inexistente → 404; cliente → 403. **TC-24, TC-26, TC-27, TC-29, TC-30**.

<a id="t15"></a>

- [ ] **T15. Eliminar productos del catálogo**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-30` · Sprint: **Sprint 8** (un día) · Estimación: **3 h** (propuesta a validar en planning).
  - **Trazabilidad:** H12 | RF-25, RF-29, RF-30 | RNF-03, RNF-05.
  - **Depende de:** T12, T13.
  - **Archivos/módulos:** `backend/control/productoControl.js`, `backend/routers/rutas.js`.
  - **Trabajo:** `DELETE /api/productos/baja/:id`; borrado autorizado sin afectar al proveedor.
  - **Hecho cuando:** El producto eliminado deja de aparecer en catálogo/inventario; inexistente → 404; cliente → 403. **TC-25, TC-29, TC-30**.

## Fase 5 — Frontend React y Vite

<a id="t16"></a>

- [x] **T16. Cliente HTTP y estado de sesión en memoria**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-31` · Sprint: **Sprint 4** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-05, RF-07, RF-08, RF-09, RF-14, RF-30, RF-31 | RNF-02, RNF-03, RNF-05, RNF-07.
  - **Depende de:** T1, T5, T6.
  - **Archivos/módulos:** `frontend/mi-react/src/data/api.js`, `src/data/sesion.js`, `src/Models/{cache,productosModel,proveedoresModel}.js`.
  - **Trabajo:** Centralizar llamadas a `/api`, cabecera Bearer y errores; mantener JWT en memoria y controlar 401/403. Implementar caché en memoria con TTL de 60 s, clave por recurso/consulta, invalidación tras CRUD y limpieza tras logout/401 o cambio de cuenta; no guardar tokens en `Models`.
  - **Hecho cuando:** Las solicitudes protegidas llevan JWT; la segunda consulta igual dentro del TTL se reutiliza, una distinta o caducada vuelve a llamar al backend; logout/401 vacía sesión y caché, al recargar se vuelve a login. **TC-07, TC-08, TC-09, TC-14, TC-30, TC-31**.

<a id="t17"></a>

- [ ] **T17. Login y registro de clientes**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-32` · Sprint: **Sprint 5** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1, H2 | RF-01, RF-02, RF-03, RF-05, RF-06, RF-31 | RNF-01, RNF-05.
  - **Depende de:** T4, T5, T16.
  - **Archivos/módulos:** `frontend/mi-react/src/components/Login.jsx`, `AltaClienteAdmin.jsx`.
  - **Trabajo:** Implementar pantalla inicial exclusivamente de “Iniciar sesión” sin botón de registro; errores comprensibles; alta de clientes solo en vista protegida para administrador.
  - **Hecho cuando:** Alta administrativa protegida y errores visibles; login correcto guarda sesión; no hay acceso al catálogo sin login. **TC-01, TC-02, TC-03, TC-05, TC-06, TC-31**.

<a id="t18"></a>

- [ ] **T18. Rutas React y protección de vistas**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-33` · Sprint: **Sprint 6** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H2–H12 | RF-07, RF-08, RF-09, RF-14, RF-30, RF-31 | RNF-02, RNF-03, RNF-05.
  - **Depende de:** T16, T17.
  - **Archivos/módulos:** `frontend/mi-react/src/App.jsx`, `src/components/RutaProtegida.jsx`, `src/main.jsx`.
  - **Trabajo:** Enrutamiento de Login, alta administrativa, catálogo/detalle y admin proveedores/productos; mostrar módulos según rol sin sustituir protección del backend; salida de sesión.
  - **Hecho cuando:** Sin sesión se redirige al Login; clientes no ven pantallas admin y API sigue rechazando intentos directos; logout funciona. **TC-07, TC-08, TC-09, TC-14, TC-30, TC-31**.

<a id="t19"></a>

- [ ] **T19. Pantalla de catálogo y búsqueda**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-34` · Sprint: **Sprint 7** (un día) · Estimación: **6 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3, H4 | RF-10, RF-12, RF-13, RF-14 | RNF-04, RNF-05.
  - **Depende de:** T12, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/Catalogo.jsx`, `src/Models/productosModel.js`, `src/App.css`.
  - **Trabajo:** Mostrar tenis con datos solicitados, permitir búsqueda nombre/marca; estado vacío y fallos de API; no agregar botones de compra.
  - **Hecho cuando:** Catálogo solo para autenticados, búsqueda indiferente a mayúsculas, vacío claro y diseño adaptable. **TC-10, TC-12, TC-13, TC-14**.

<a id="t20"></a>

- [ ] **T20. Pantalla de detalle de tenis**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-35` · Sprint: **Sprint 8** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3 | RF-11, RF-14, RF-29 | RNF-05.
  - **Depende de:** T12, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/DetalleProducto.jsx`, `src/Models/productosModel.js`.
  - **Trabajo:** Consultar producto por id y mostrar nombre del proveedor; tratar producto inexistente y token inválido.
  - **Hecho cuando:** Detalle muestra proveedor, no incluye compra, falta de sesión → login y ausencia de producto → mensaje adecuado. **TC-11, TC-14, TC-29**.

<a id="t21"></a>

- [ ] **T21. Panel administrativo de proveedores**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-36` · Sprint: **Sprint 9** (un día) · Estimación: **8 h** (propuesta a validar en planning).
  - **Trazabilidad:** H5–H8 | RF-15, RF-16, RF-17, RF-18, RF-19, RF-20, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T8–T11, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/AdminProveedores.jsx`, `src/Models/proveedoresModel.js`.
  - **Trabajo:** Formularios/tabla para crear, listar, ver, editar y eliminar proveedores; solicitar confirmación en baja y mostrar 409 si hay productos vinculados.
  - **Hecho cuando:** Administrador ejecuta las cuatro operaciones; cliente no accede; se ve el error de proveedor en uso. **TC-15 a TC-20, TC-29, TC-30**.

<a id="t22"></a>

- [ ] **T22. Panel administrativo de productos**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-37` · Sprint: **Sprint 10** (un día) · Estimación: **9 h** (propuesta a validar en planning).
  - **Trazabilidad:** H9–H12 | RF-21, RF-22, RF-23, RF-24, RF-25, RF-26, RF-27, RF-29, RF-30 | RNF-03, RNF-05, RNF-06.
  - **Depende de:** T11–T15, T18.
  - **Archivos/módulos:** `frontend/mi-react/src/components/AdminProductos.jsx`, `src/Models/{productosModel,proveedoresModel}.js`.
  - **Trabajo:** Formularios/tabla CRUD, selector de proveedor basado en `GET /api/proveedores/obtenerVarios`, edición y eliminación; validar proveedor antes de enviar e invalidar los cachés de productos/proveedores afectados.
  - **Hecho cuando:** CRUD administrativo completo; no permite alta sin proveedor, cambios inválidos ni borrados sin permisos. **TC-21 a TC-27, TC-29, TC-30**.

**Evidencia adicional de caché (T16, T19–T22):** registrar en Jira pruebas reproducibles de reutilización de GET (mismo parámetro, caché vigente), reconsulta tras TTL o cambio de búsqueda, invalidación tras CRUD, limpieza tras logout/401 y ausencia de JWT en `Models`. Esto corresponde a RNF-03–RNF-06 y no reemplaza los casos TC existentes.

## Fase 6 — Pruebas, calidad y SDD

<a id="t23"></a>

- [ ] **T23. Pruebas de registro, login y permisos**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-38` · Sprint: **Sprint 9** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1, H2, H3–H12 | RF-01–RF-09, RF-14, RF-30, RF-31 | RNF-01, RNF-02, RNF-03, RNF-08.
  - **Depende de:** T4–T7, T16–T18.
  - **Archivos/módulos:** Pruebas backend (Supertest) y frontend (Vitest/React Testing Library) según plan §10.
  - **Trabajo:** Ejecutar casos de registro, hash, correo duplicado, rol forzado, login, logout, token ausente/expirado/manipulado, permisos y ausencia de rutas de usuarios.
  - **Hecho cuando:** Los escenarios **TC-01 a TC-09, TC-14, TC-30, TC-31** tienen resultados ejecutados y documentados; ninguna prueba de seguridad falla.

<a id="t24"></a>

- [ ] **T24. Pruebas de proveedores e integridad**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-39` · Sprint: **Sprint 10** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H5–H9 | RF-15–RF-22, RF-27, RF-29, RF-30 | RNF-03, RNF-06, RNF-08.
  - **Depende de:** T8–T11, T13, T21.
  - **Archivos/módulos:** Pruebas de integración API, base aislada de pruebas.
  - **Trabajo:** Cubrir CRUD proveedor, validaciones, 404, 409, permiso admin y condición de concurrencia alta-producto/baja-proveedor con transacción o coordinación documentada según plan.
  - **Hecho cuando:** Los escenarios **TC-15 a TC-22, TC-27, TC-29, TC-30** están ejecutados; no quedan productos huérfanos.

<a id="t25"></a>

- [ ] **T25. Pruebas de productos y catálogo**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-40` · Sprint: **Sprint 11** (un día) · Estimación: **7 h** (propuesta a validar en planning).
  - **Trazabilidad:** H3, H4, H9–H12 | RF-10–RF-14, RF-21–RF-27, RF-29, RF-30 | RNF-03, RNF-04, RNF-05, RNF-06, RNF-08.
  - **Depende de:** T12–T15, T19, T20, T22.
  - **Archivos/módulos:** Pruebas de integración API y de componentes React.
  - **Trabajo:** Probar búsqueda, catálogo vacío, detalle con proveedor, producto inexistente, altas, cambios, bajas, campos inválidos y seguridad por rol.
  - **Hecho cuando:** Los escenarios **TC-10 a TC-14, TC-21 a TC-27, TC-29, TC-30** están ejecutados y documentados.
  - **Evidencia T25 — 11/12/2026:** integración real de catálogo y CRUD en Atlas reutilizando T32/T34: **23 aprobadas, 0 fallidas, 0 omitidas**. Regresión backend: **42 aprobadas, 0 fallidas, 2 omitidas** (integraciones desactivadas por defecto).
  - **Componentes React:** `frontend/mi-react/test/productos.test.jsx`, con Vitest, Testing Library y jsdom: **16 aprobadas, 0 fallidas**. Usa componentes, Router, Models y cliente HTTP reales; sustituye `fetch`. No se presenta como navegador real ni conexión React–Atlas de extremo a extremo.
  - **Cobertura cruzada:** TC-10/11 catálogo y detalle con proveedor; TC-12 búsqueda por nombre/marca; TC-13 vacío; TC-14 rutas sin sesión y API con JWT inválido; TC-21/22 alta y proveedor obligatorio; TC-23 inventario; TC-24 edición/reasignación; TC-25 confirmación/cancelación de baja e invalidación; TC-26 campos inválidos; TC-27 rechazo y rollback; TC-29 inexistentes; TC-30 cliente sin acceso al panel y API protegida. Las comprobaciones de persistencia y concurrencia se ejecutan en Atlas; las interacciones de componentes usan jsdom.
  - **Reproducción:** `npm test` en frontend para componentes; `RUN_CATALOGO_TESTS=1`, `RUN_PRODUCTOS_TESTS=1` y `npm run test:t25` desde backend para integración. `npm run build` y `npm run lint` del frontend también terminaron correctamente. No se mide P95 ni usabilidad visual móvil/escritorio en esta suite; corresponde a T26.
  - **Cierre:** pendiente de que el responsable enlace commit/PR y adjunte resultados en SNK-40. No se hace commit, push ni cambio de estado Jira. La conformidad visual de redirección inmediata tras 401 y los puntos transversales de caché siguen requiriendo evidencia específica.

<a id="t26"></a>

- [ ] **T26. Verificación de rendimiento y usabilidad**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-41` · Sprint: **Sprint 11** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-10–RF-14, RF-16, RF-23, RF-28 | RNF-04, RNF-05, RNF-07, RNF-08.
  - **Depende de:** T17–T25.
  - **Archivos/módulos:** Frontend completo, API y datos de prueba.
  - **Trabajo:** Probar interfaz en móvil/escritorio, textos y errores en español; medir P95 local con hasta 100 usuarios, 100 proveedores y 500 productos (<2 s excluyendo red externa), tal como spec.
  - **Hecho cuando:** Resultados de rendimiento y evidencias visuales disponibles; cumple RNF-04/05/07 o quedan incidencias rastreables.

<a id="t27"></a>

- [ ] **T27. Auditoría RF↔TC y entrega SDD**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-42` · Sprint: **Sprint 12** (un día) · Estimación: **5 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-01–RF-31 | RNF-01–RNF-08.
  - **Depende de:** T23–T26.
  - **Archivos/módulos:** [spec.md](spec.md), [plan.md](plan.md), [tasks.md](tasks.md), `README.md`, evidencia Git/GitHub/Jira.
  - **Trabajo:** Comprobar trazabilidad en ambas direcciones; vincular cada tarea con historia/RF/TC, issue Jira y commit/PR; registrar decisiones y discrepancias sin alterar spec silenciosamente.
  - **Hecho cuando:** Cada RF-01 a RF-31 tiene TC-01 a TC-31 y evidencia, cada RNF tiene validación, y documentos/commits/issues enlazados. No se presenta una prueba planeada como ejecutada.

<a id="t28"></a>

- [ ] **T28. Demostración funcional del MVP**
  - **Seguimiento Jira:** Responsable: **Luz María** · Clave Jira: `SNK-43` · Sprint: **Sprint 12** (un día) · Estimación: **4 h** (propuesta a validar en planning).
  - **Trazabilidad:** H1–H12 | RF-01–RF-31 | RNF-01–RNF-08.
  - **Depende de:** T27.
  - **Archivos/módulos:** Aplicación levantada; README y registro de evidencias.
  - **Trabajo:** Ejecutar la secuencia del spec: alta administrativa de cliente → login → búsqueda catálogo → login admin → intento de alta producto sin proveedor (rechazo) → alta proveedor → alta/consulta/edición producto → intento baja proveedor ocupado (409) → baja producto → baja proveedor → logout.
  - **Hecho cuando:** Demo reproducible sin compras ni CRUD usuario; todas las funciones aprobadas por spec verificadas y evidencias enlazadas.


## Fase 7 — Integración, pruebas y documentación añadidas (4 integrantes)

<a id="t29"></a>

- [ ] **T29. Validar integración de alta de proveedores en Atlas**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-44` · Sprint: **Sprint 6** · Estimación: **4 h**.
  - **Trazabilidad:** RF-15, RF-20, RF-30 | TC-15, TC-20, TC-30.
  - **Depende de:** T8.
  - **Trabajo:** Verificar POST de proveedores en Atlas con datos válidos, inválidos y duplicados; evidencias Postman y vínculo commit/PR.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t30"></a>

- [ ] **T30. Pruebas automatizadas de validación de proveedores y productos**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-45` · Sprint: **Sprint 7** · Estimación: **5 h**.
  - **Trazabilidad:** RF-15, RF-20–RF-22, RF-26–RF-27 | TC-15, TC-20–TC-22, TC-26–TC-27.
  - **Depende de:** T8, T13.
  - **Trabajo:** Crear pruebas reproducibles para validaciones, duplicados y proveedor obligatorio; registrar incidencias.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t31"></a>

- [ ] **T31. Pruebas de regresión de permisos en operaciones administrativas**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-46` · Sprint: **Sprint 8** · Estimación: **5 h**.
  - **Trazabilidad:** RF-08–RF-09, RF-30 | TC-08–TC-09, TC-30.
  - **Depende de:** T6, T11, T15.
  - **Trabajo:** Probar respuestas 401/403 y operaciones autorizadas en productos/proveedores.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t32"></a>

- [ ] **T32. Pruebas de integración del catálogo y búsqueda**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-47` · Sprint: **Sprint 9** · Estimación: **4 h**.
  - **Trazabilidad:** RF-10–RF-14 | TC-10–TC-14.
  - **Depende de:** T12, T19.
  - **Trabajo:** Probar consulta, búsqueda, filtros, detalles e inventario; documentar resultados.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t33"></a>

- [ ] **T33. Documentar contratos y ejemplos de API para frontend**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-48` · Sprint: **Sprint 9** · Estimación: **5 h**.
  - **Trazabilidad:** RF-08–RF-09, RF-15–RF-30 | TC-08–TC-09, TC-15–TC-30.
  - **Depende de:** T9, T11, T15.
  - **Trabajo:** Documentar rutas, JSON, 401/403/404/409/422 y ejemplos curl/Postman.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t34"></a>

- [ ] **T34. Corrección e integración de endpoints de productos**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-49` · Sprint: **Sprint 10** · Estimación: **5 h**.
  - **Trazabilidad:** RF-21–RF-27, RF-29–RF-30 | TC-21–TC-27, TC-29–TC-30.
  - **Depende de:** T12–T15.
  - **Trabajo:** Revisar defectos reportados de la API de productos y corregirlos con pruebas.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.
  - **Evidencia local — 11/12/2026:** `backend/test/productos.integracion.test.js` ejecutada contra Atlas mediante HTTP y MongoDB reales en una base temporal `snk_t34_*`: **13 pruebas aprobadas, 0 fallidas, 0 omitidas** (12 casos y su contenedor). `npm test`: **32 aprobadas, 0 fallidas, 2 omitidas**; T32/T34 se omiten por defecto y se activan expresamente.
  - **Revisión de defectos:** SNK-49 consultada el 11/12/2026, sin comentarios ni defectos específicos enumerados. Se reprodujeron T12–T15 sin detectar fallos funcionales en los casos ejecutados. Se sustituyó la opción obsoleta `new: true` por `returnDocument: 'after'` en las dos consultas de proveedor de `productoControl.js`, manteniendo el comportamiento.
  - **Cobertura:** TC-21–TC-27, TC-29–TC-30; alta, consulta, reasignación, baja, validación sin persistencia, errores 400/401/403/404/422, rollback real de alta/edición con fallo controlado después de `save`, alta concurrente con baja de proveedor y doble baja simultánea. Las dos carreras de proveedor son casos reproducibles, no una prueba de carga ni una demostración exhaustiva de todas las planificaciones posibles.
  - **Reproducción:** `RUN_PRODUCTOS_TESTS=1` y `npm run test:productos` desde backend; procedimiento en `backend/README.md`. Solo se crean y eliminan fixtures en una base temporal independiente, cuyo nombre se comprueba antes del borrado.
  - **Cierre formal pendiente:** el responsable agrega commit/PR y resultados en [SNK-49](https://miniroyerguzman.atlassian.net/browse/SNK-49). No se cambia la casilla ni el estado de Jira durante esta implementación; no se realiza commit ni push.

<a id="t35"></a>

- [ ] **T35. Pruebas de casos límite de autenticación y datos**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-50` · Sprint: **Sprint 10** · Estimación: **5 h**.
  - **Trazabilidad:** RF-02–RF-03, RF-08–RF-09, RF-22, RF-26–RF-27 | TC-02–TC-03, TC-08–TC-09, TC-22, TC-26–TC-27.
  - **Depende de:** T23, T13.
  - **Trabajo:** Probar JWT expirados/incorrectos, entradas malformadas, duplicados y referencias rotas.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t36"></a>

- [ ] **T36. Revisión de seguridad y manejo uniforme de errores API**
  - **Seguimiento Jira:** Responsable: **Ángel** · Clave Jira: `SNK-51` · Sprint: **Sprint 11** · Estimación: **4 h**.
  - **Trazabilidad:** RF-08–RF-09, RF-29–RF-31 | TC-08–TC-09, TC-29–TC-31.
  - **Depende de:** T23, T24.
  - **Trabajo:** Verificar roles, HTTP 401/403/404/409/422 y ausencia de secretos en commits.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.

<a id="t37"></a>

- [ ] **T37. Revisión de accesibilidad y compatibilidad de interfaz**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-52` · Sprint: **Sprint 11** · Estimación: **5 h**.
  - **Trazabilidad:** RF-10–RF-14, RF-15–RF-27 | RNF-05, RNF-07.
  - **Depende de:** T19–T22.
  - **Trabajo:** Probar teclado, etiquetas, mensajes, responsive móvil; registrar y corregir defectos.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.
  - **Evidencia local:** [Pruebas_37.txt](../../frontend/mi-react/Pruebas_37.txt). T37 permanece abierta hasta adjuntar en Jira la evidencia solicitada y los enlaces a commit/PR.

<a id="t38"></a>

- [ ] **T38. Revisión final de integración Git, versiones y demostración**
  - **Seguimiento Jira:** Responsable: **Rogelio** · Clave Jira: `SNK-53` · Sprint: **Sprint 12** · Estimación: **4 h**.
  - **Trazabilidad:** RF-01–RF-31 | RNF-07–RNF-08.
  - **Depende de:** T25, T26.
  - **Trabajo:** Comprobar PR, ramas, arranque, conexión Atlas y checklist de entrega.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.
  - **Revisión del 12/12/2026:** [manual conjunto T38/T39](entrega-T38-T39.md). Base local `510b170`, igual a develop consultado en GitHub. Remoto rogelio 12 commits detrás; main/develop divergentes. PR #29–#34 fusionados, sin reviews formales devueltas por GitHub. No se realiza integración Git.
  - **Ejecución actual:** 42 tests backend aprobados, 3 integraciones omitidas; 18 tests React aprobados; build, lint y arranque HTTP de Vite correctos. Dependencia local connect-multiparty instalada con `npm ci`. T32/T34 y prueba de arranque T38 activadas fallaron por conexión MongoDB, por lo que no se aprueban en esta revisión. `backend/test/arranque.integracion.test.js` permite repetir el arranque real sin usar la base de la aplicación.
  - **Hallazgos y cierre:** npm audit: 2 dependencias altas y 1 moderada; diferencias de rutas/imágenes respecto de SPEC; evidencia de demo/P95 pendiente de verificar. Jira mostraba SNK-53 como Listo, pero no se modifica su estado ni se confunde con aprobación técnica. Futuro commit/PR conjunto con SNK-54 a cargo del usuario.

<a id="t39"></a>

- [ ] **T39. Manual técnico de instalación y evidencias de entrega**
  - **Seguimiento Jira:** Responsable: **Andrew Morales** · Clave Jira: `SNK-54` · Sprint: **Sprint 12** · Estimación: **4 h**.
  - **Trazabilidad:** RF-28–RF-31 | RNF-07–RNF-08.
  - **Depende de:** T25, T26.
  - **Trabajo:** Documentar README, Atlas, .env.example sin secretos, instalación, pruebas y capturas.
  - **Hecho cuando:** hay pruebas o entregables reproducibles, resultados documentados y enlaces a commits/PR en Jira. No declarar finalizada sin evidencia.
  - **Entrega conjunta solicitada el 12/12/2026:** el usuario asume la preparación en rogelio sin cambiar la asignación histórica a Andrew ni el estado Jira (observado Listo). Manual de clon/instalación, Atlas, variables privadas, administrador, ejecución, pruebas, respaldo de imágenes, demo y checklist en [entrega-T38-T39.md](entrega-T38-T39.md). README y `.env.example` actualizados sin secretos.
  - **Evidencias:** comprobaciones E38-01–E38-12 del manual; 0 archivos `.env` privados versionados y campos sensibles vacíos en el ejemplo. No se fabrican capturas ni evidencia de Atlas. Las incidencias actuales, los pasos de reproducción y las capturas pendientes quedan explícitos. Se prepara con T38 para un único commit futuro `SNK-53 SNK-54`; no se hace commit, push, PR ni actualización Jira.

## Matriz bidireccional RF → prueba → tarea

Cada RF del [spec.md](spec.md) tiene al menos una tarea ejecutable y el identificador de prueba acordado (`TC-NN`):

| RF | TC | Tareas responsables |
|---|---|---|
| [RF-01](spec.md#rf-01) | TC-01 | [T4](#t4), [T17](#t17), [T23](#t23), [T27](#t27), [T28](#t28), [T38](#t38) |
| [RF-02](spec.md#rf-02) | TC-02 | [T3](#t3), [T4](#t4), [T17](#t17), [T23](#t23), [T27](#t27), [T28](#t28), [T35](#t35), [T38](#t38) |
| [RF-03](spec.md#rf-03) | TC-03 | [T4](#t4), [T7](#t7), [T17](#t17), [T23](#t23), [T27](#t27), [T28](#t28), [T35](#t35), [T38](#t38) |
| [RF-04](spec.md#rf-04) | TC-04 | [T4](#t4), [T23](#t23), [T27](#t27), [T28](#t28), [T38](#t38) |
| [RF-05](spec.md#rf-05) | TC-05 | [T5](#t5), [T16](#t16), [T17](#t17), [T23](#t23), [T27](#t27), [T28](#t28), [T38](#t38) |
| [RF-06](spec.md#rf-06) | TC-06 | [T5](#t5), [T17](#t17), [T23](#t23), [T27](#t27), [T28](#t28), [T38](#t38) |
| [RF-07](spec.md#rf-07) | TC-07 | [T16](#t16), [T18](#t18), [T23](#t23), [T27](#t27), [T28](#t28), [T38](#t38) |
| [RF-08](spec.md#rf-08) | TC-08 | [T3](#t3), [T6](#t6), [T16](#t16), [T18](#t18), [T23](#t23), [T27](#t27), [T28](#t28), [T31](#t31), [T33](#t33), [T35](#t35), [T36](#t36), [T38](#t38) |
| [RF-09](spec.md#rf-09) | TC-09 | [T3](#t3), [T6](#t6), [T7](#t7), [T16](#t16), [T18](#t18), [T23](#t23), [T27](#t27), [T28](#t28), [T31](#t31), [T33](#t33), [T35](#t35), [T36](#t36), [T38](#t38) |
| [RF-10](spec.md#rf-10) | TC-10 | [T12](#t12), [T19](#t19), [T25](#t25), [T26](#t26), [T27](#t27), [T28](#t28), [T32](#t32), [T37](#t37), [T38](#t38) |
| [RF-11](spec.md#rf-11) | TC-11 | [T12](#t12), [T20](#t20), [T25](#t25), [T26](#t26), [T27](#t27), [T28](#t28), [T32](#t32), [T37](#t37), [T38](#t38) |
| [RF-12](spec.md#rf-12) | TC-12 | [T12](#t12), [T19](#t19), [T25](#t25), [T26](#t26), [T27](#t27), [T28](#t28), [T32](#t32), [T37](#t37), [T38](#t38) |
| [RF-13](spec.md#rf-13) | TC-13 | [T12](#t12), [T19](#t19), [T25](#t25), [T26](#t26), [T27](#t27), [T28](#t28), [T32](#t32), [T37](#t37), [T38](#t38) |
| [RF-14](spec.md#rf-14) | TC-14 | [T6](#t6), [T12](#t12), [T16](#t16), [T18](#t18), [T19](#t19), [T20](#t20), [T23](#t23), [T25](#t25), [T26](#t26), [T27](#t27), [T28](#t28), [T32](#t32), [T37](#t37), [T38](#t38) |
| [RF-15](spec.md#rf-15) | TC-15 | [T8](#t8), [T21](#t21), [T24](#t24), [T27](#t27), [T28](#t28), [T29](#t29), [T30](#t30), [T33](#t33), [T37](#t37), [T38](#t38) |
| [RF-16](spec.md#rf-16) | TC-16 | [T9](#t9), [T21](#t21), [T24](#t24), [T26](#t26), [T27](#t27), [T28](#t28), [T33](#t33), [T37](#t37), [T38](#t38) |
| [RF-17](spec.md#rf-17) | TC-17 | [T10](#t10), [T21](#t21), [T24](#t24), [T27](#t27), [T28](#t28), [T33](#t33), [T37](#t37), [T38](#t38) |
| [RF-18](spec.md#rf-18) | TC-18 | [T11](#t11), [T21](#t21), [T24](#t24), [T27](#t27), [T28](#t28), [T33](#t33), [T37](#t37), [T38](#t38) |
| [RF-19](spec.md#rf-19) | TC-19 | [T11](#t11), [T21](#t21), [T24](#t24), [T27](#t27), [T28](#t28), [T33](#t33), [T37](#t37), [T38](#t38) |
| [RF-20](spec.md#rf-20) | TC-20 | [T3](#t3), [T8](#t8), [T10](#t10), [T21](#t21), [T24](#t24), [T27](#t27), [T28](#t28), [T29](#t29), [T30](#t30), [T33](#t33), [T37](#t37), [T38](#t38) |
| [RF-21](spec.md#rf-21) | TC-21 | [T2](#t2), [T13](#t13), [T22](#t22), [T24](#t24), [T25](#t25), [T27](#t27), [T28](#t28), [T30](#t30), [T33](#t33), [T34](#t34), [T37](#t37), [T38](#t38) |
| [RF-22](spec.md#rf-22) | TC-22 | [T2](#t2), [T13](#t13), [T22](#t22), [T24](#t24), [T25](#t25), [T27](#t27), [T28](#t28), [T30](#t30), [T33](#t33), [T34](#t34), [T35](#t35), [T37](#t37), [T38](#t38) |
| [RF-23](spec.md#rf-23) | TC-23 | [T12](#t12), [T22](#t22), [T25](#t25), [T26](#t26), [T27](#t27), [T28](#t28), [T33](#t33), [T34](#t34), [T37](#t37), [T38](#t38) |
| [RF-24](spec.md#rf-24) | TC-24 | [T14](#t14), [T22](#t22), [T25](#t25), [T27](#t27), [T28](#t28), [T33](#t33), [T34](#t34), [T37](#t37), [T38](#t38) |
| [RF-25](spec.md#rf-25) | TC-25 | [T15](#t15), [T22](#t22), [T25](#t25), [T27](#t27), [T28](#t28), [T33](#t33), [T34](#t34), [T37](#t37), [T38](#t38) |
| [RF-26](spec.md#rf-26) | TC-26 | [T3](#t3), [T13](#t13), [T14](#t14), [T22](#t22), [T25](#t25), [T27](#t27), [T28](#t28), [T30](#t30), [T33](#t33), [T34](#t34), [T35](#t35), [T37](#t37), [T38](#t38) |
| [RF-27](spec.md#rf-27) | TC-27 | [T2](#t2), [T11](#t11), [T13](#t13), [T14](#t14), [T22](#t22), [T24](#t24), [T25](#t25), [T27](#t27), [T28](#t28), [T30](#t30), [T33](#t33), [T34](#t34), [T35](#t35), [T37](#t37), [T38](#t38) |
| [RF-28](spec.md#rf-28) | TC-28 | [T1](#t1), [T2](#t2), [T4](#t4), [T26](#t26), [T27](#t27), [T28](#t28), [T33](#t33), [T38](#t38), [T39](#t39) |
| [RF-29](spec.md#rf-29) | TC-29 | [T3](#t3), [T9](#t9), [T10](#t10), [T11](#t11), [T12](#t12), [T14](#t14), [T15](#t15), [T20](#t20), [T21](#t21), [T22](#t22), [T24](#t24), [T25](#t25), [T27](#t27), [T28](#t28), [T33](#t33), [T34](#t34), [T36](#t36), [T38](#t38), [T39](#t39) |
| [RF-30](spec.md#rf-30) | TC-30 | [T6](#t6), [T7](#t7), [T8](#t8), [T9](#t9), [T10](#t10), [T11](#t11), [T12](#t12), [T13](#t13), [T14](#t14), [T15](#t15), [T16](#t16), [T18](#t18), [T21](#t21), [T22](#t22), [T23](#t23), [T24](#t24), [T25](#t25), [T27](#t27), [T28](#t28), [T29](#t29), [T31](#t31), [T33](#t33), [T34](#t34), [T36](#t36), [T38](#t38), [T39](#t39) |
| [RF-31](spec.md#rf-31) | TC-31 | [T1](#t1), [T3](#t3), [T4](#t4), [T5](#t5), [T6](#t6), [T7](#t7), [T16](#t16), [T17](#t17), [T18](#t18), [T23](#t23), [T27](#t27), [T28](#t28), [T36](#t36), [T38](#t38), [T39](#t39) |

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

> **Estado verificado:** proyecto Jira SNK, historias H1–H12, T1–T39 y 12 sprints existentes. Se conservan los enlaces y el estado real de las tareas ya completadas. Sprints 05–12 actualizados para cuatro integrantes el 7 de diciembre; el plan no implica trabajo ejecutado.

### Product Backlog: historias y prioridad

Registrar **12 issues de tipo Historia (Story)** con las claves propias que asigne Jira, conservando el ID SDD en el título o descripción. No crear nuevas historias que alteren [spec.md](spec.md). Para cada historia incluir: enunciado original de [spec.md](spec.md), criterios de aceptación RF, prioridad, estimación en puntos y referencias a las tareas T relacionadas.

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

*Los puntos son **estimaciones iniciales de ejemplo**, no mediciones del equipo; deben acordarse mediante Planning Poker u otra estimación grupal. Las horas de T1–T39 son estimaciones de tareas, distintas de los puntos de historia. No convertir puntos a horas de forma automática.*

**Tareas transversales:** T1 (repositorio), T2 (modelos), T3 (API), T26 (calidad), T27 (auditoría) y T28 (demo) pueden registrarse como issues de tipo **Task**, enlazados con las historias a las que dan soporte. Las tareas de implementación que pertenecen a una historia pueden registrarse como **Sub-task** de esa historia. Para actividades compartidas por varias historias, conservar una sola tarea técnica T y usar **issue links**, evitando duplicarla; la relación exacta T↔H ya consta en su campo Trazabilidad.

### Plan Scrum de 12 sprints diarios — 30 nov a 11 dic 2026

**Estado:** Jira contiene los 12 sprints; T1–T6 y T16 figuran como Listo. Desde Sprint 05 (04/12) se redistribuye el trabajo pendiente entre cuatro integrantes; 04–06/12 son fechas ya transcurridas sin ejecución acreditada según el equipo, por lo que esta tabla es planificación, no evidencia de trabajo terminado. Los Sprint Goals 05–12 se actualizaron en Jira el 7/12. No cambiar estados sin ejecución verificable.

| Sprint | Fecha | Rogelio (A) | Ángel (B) | Luz María (C) | Andrew (D) |
|---|---|---|---|---|---|
| 01–04 | 30/11–03/12 | T1, T2, T4, T5 | T3, T6 | T16 | No formaba parte del equipo |
| **05** | 04/12 | T12 (6 h) | T7 (3 h) | T17 (6 h) | T8 (5 h) |
| **06** | 05/12 | T13 (7 h) | T9 (4 h) | T18 (5 h) | T29 (4 h) |
| **07** | 06/12 | T14 (5 h) | T10 (4 h) | T19 (6 h) | T30 (5 h) |
| **08** | 07/12 | T15 (3 h) | T11 (6 h) | T20 (4 h) | T31 (5 h) |
| **09** | 08/12 | T32 (4 h) | T23 (7 h) | T21 (8 h) | T33 (5 h) |
| **10** | 09/12 | T34 (5 h) | T24 (7 h) | T22 (9 h) | T35 (5 h) |
| **11** | 10/12 | T25 (7 h) | T36 (4 h) | T26 (5 h) | T37 (5 h) |
| **12** | 11/12 | T38 (4 h) | T27 (5 h) | T28 (4 h) | T39 (4 h) |

**Sprint Goals 05–12:** administración/proveedores/catalogo/login; consultar proveedores/crear producto/proteger React/validar API; editar proveedores/productos/catálogo/pruebas; eliminar seguro/detalle/permisos; pruebas de login/panel proveedores/catálogo/documentación; panel productos/integración y casos límite; calidad/seguridad/accesibilidad; auditoría SDD/demostración/integración/manual.

**Equidad comprobable:** cada integrante tiene **8 tareas pendientes**, una en cada Sprint 05–12. Horas pendientes: Rogelio 41 h; Ángel 40 h; Luz María 47 h; Andrew 38 h. Las 32 tareas suman 166 h. La estimación es de esfuerzo planificado, no horas ejecutadas; las dependencias exigen coordinación.

#### Dependencias y coordinación del calendario

- Sprint 05: la T17 implementa login y alta administrativa de clientes (nunca registro público); T8 corresponde a Andrew. T7 y T8 requieren autenticación y permisos ya integrados.
- Sprint 06: la T29 de Andrew necesita la T8; T13 requiere proveedor real creado por T8.
- Sprint 07: la T30 de Andrew requiere T8 y T13; las pruebas documentan errores reproducibles.
- Sprint 08: eliminar proveedores T11 solo si no tienen productos T13; T31 verifica restricciones de permisos.
- Sprint 09–10: T21/T22 dependen de endpoints y rutas previos; pruebas y documentación de Andrew no sustituyen el desarrollo de estos módulos.
- Sprint 11–12: T26 se cierra tras T25 cuando dependa de las pruebas de productos; T27 espera T23–T26 y T28 espera T27. El resto aporta evidencias de integración para la entrega.

#### Capacidad estimada por integrante

| Integrante | Área | Tareas pendientes Sprint 05–12 | Horas previstas |
|---|---|---|---:|
| Rogelio | Backend productos e integración | T12–T15, T32, T34, T25, T38 | **41 h** |
| Ángel | Seguridad, proveedores y QA | T7, T9–T11, T23, T24, T36, T27 | **40 h** |
| Luz María | Frontend React y QA | T17–T22, T26, T28 | **47 h** |
| Andrew Morales | Proveedores, pruebas y documentación | T8, T29–T31, T33, T35, T37, T39 | **38 h** |

**Total:** 166 horas pendientes. Para sprints en fechas pasadas, registrar replanificación y trabajo real, nunca fingir ejecución.

#### Cómo configurar los 12 sprints en Jira

1. Crear **12 sprints**, llamados `Sprint 01 — 30 nov` a `Sprint 12 — 11 dic`; indicar inicio y cierre de **un solo día** y escribir el **Sprint Goal** de la fila correspondiente. Confirmar que la configuración del proyecto permita sprints diarios; los sprints deben iniciarse/cerrarse según el flujo real de trabajo, no todos de una vez.
2. En **Product Backlog**, registrar las **12 historias H1–H12**, con RF de aceptación, prioridad y Story Points aprobados por el equipo. Estas historias constituyen alcance de producto, no doce historias nuevas por día.
3. Registrar **T1–T39** como tareas o subtareas vinculadas a las historias; las transversales como *Task* enlazadas a varias historias. Añadir en cada issue la clave **real** que Jira genere, responsables, estimación, dependencia y criterio «Hecho cuando».
4. Distribuir los issues entre los sprints **exactamente según la tabla diaria como propuesta inicial**. Si una historia abarca varios días, **no duplicarla**: mantener su Story en Product Backlog y vincular las tareas planificadas por día. Si Jira exige que la Story y sus subtareas pertenezcan al mismo sprint, crear Tasks independientes vinculadas a esa Story para la planificación diaria y documentar el vínculo.
5. Todos los días realizar Planning breve (capacidad, bloqueos, objetivo), actualizar tablero **Por hacer → En progreso → En revisión → Hecho**, adjuntar pruebas/commits y guardar evidencia del **Sprint Review** y una mejora de retrospectiva; replanificar tareas incompletas sin falsificar su finalización.

#### Evidencia de Scrum Planning y seguimiento diario

Para **cada Sprint 01–12** conservar: captura de Sprint Goal, historias/tareas seleccionadas, responsable y estimación; captura del tablero durante el trabajo; resultado de pruebas y commits o PR vinculados; nota de revisión (qué se consiguió, qué se movió y por qué). Guardar además una captura general del Product Backlog H1–H12 y la matriz **H → RF/RNF → T → issue Jira → commit/PR → TC → evidencia**. Los sprints con fecha pasada solo deben reflejar hechos verificables realizados esos días; de lo contrario, registrar la planificación tardía y el estado real.

### Campos que debe registrar cada actividad (T1–T39)

1. **Título:** `T13 — Crear producto con proveedor obligatorio` (ejemplo).
2. **Tipo Jira:** Task o Sub-task según cómo se vincule a una Story; usar Story para H1–H12.
3. **Descripción:** acción concreta, carpeta/componente, endpoint, H/RF/RNF/TC correspondientes (copiar del apartado de la tarea).
4. **Responsable:** integrante real elegido por el equipo (sin inventarlo antes).
5. **Estimación:** horas iniciales T o puntos acordados para la Story; actualizar trabajo pendiente al avanzar si usan registro de tiempo.
6. **Sprint y prioridad:** elegidos durante el Sprint Planning; usar dependencias «blocks / is blocked by» cuando correspondan.
7. **Criterio de terminado:** copiar literalmente el **Hecho cuando** de Tn; añadir evidencia de TC ejecutado, commit/PR y captura si aplica.
8. **Estado:** Por hacer → En progreso → En revisión → Hecho; mover a Hecho solo tras prueba/validación.
9. **Evidencia:** enlace a commit o PR GitHub, ejecución/captura de prueba, comentario de resultado, evidencia de revisión y (cuando aplique) captura de interfaz.
10. **Trazabilidad cruzada:** anotar en [tasks.md](tasks.md) la **clave Jira real** recibida y colocar el identificador T, H y RF en el issue/PR, por ejemplo `SZ-23 / T13 / H9 / RF-21,RF-22` solo **como formato ilustrativo**, nunca como clave real preasignada.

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
Módulos: backend/control/productoControl.js, backend/routers/rutas.js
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

**Coherencia SDD:** [spec.md](spec.md) define comportamientos, [plan.md](plan.md) define implementación, este [tasks.md](tasks.md) define actividades, y Jira registra la asignación, estimación, ejecución y evidencia. Toda modificación de alcance debe reflejarse primero en la especificación y después en plan/tareas/links Jira.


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

**Nota de trazabilidad:** las tareas T29–T39 amplían pruebas, integración y documentación; no agregan requisitos RF, historias ni colecciones. Las claves SNK-44 a SNK-54 corresponden respectivamente a T29–T39. En Jira cada tarea debe tener evidencia GitHub específica, no solo URL del repositorio.
