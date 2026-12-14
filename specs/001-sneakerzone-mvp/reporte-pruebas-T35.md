# T35 – Reporte de pruebas de casos límite de autenticación y datos

**Jira:** SNK-50  
**Sprint:** Sprint 10  
**Responsable:** Andrew Morales  
**Fecha:** 11 de diciembre de 2026  
**Rama:** `andrew`

## 1. Objetivo

Documentar y verificar el comportamiento del backend ante casos límite de autenticación, datos inválidos, registros duplicados y referencias inexistentes o inconsistentes.

## 2. Casos de prueba ejecutados

| Caso | Escenario | Resultado esperado | Resultado |
|---|---|---|---|
| TC-08 | Solicitud sin token | HTTP 401 | Aprobado |
| TC-08 | Token manipulado | HTTP 401 | Aprobado |
| TC-08 | Token expirado | HTTP 401 | Aprobado |
| TC-08 | Usuario inexistente | HTTP 401 | Aprobado |
| T35 | Cuerpo JSON malformado | HTTP 400, JSON_INVALIDO | Aprobado |
| T35 | Correo duplicado al registrar usuario | HTTP 409, CORREO_DUPLICADO | Aprobado |
| T35 | Cuerpo de registro malformado | HTTP 422, DATOS_INVALIDOS | Aprobado |
| T35 | Precio enviado como texto | HTTP 422, DATOS_INVALIDOS | Aprobado |
| T35 | Precio negativo | HTTP 422, DATOS_INVALIDOS | Aprobado |
| T35 | Existencias negativas | HTTP 422, DATOS_INVALIDOS | Aprobado |
| T35 | Existencias decimales | HTTP 422, DATOS_INVALIDOS | Aprobado |
| T35 | Descripción e imagen con tipos inválidos | HTTP 422, DATOS_INVALIDOS | Aprobado |
| T35 | Referencia de proveedor inválida o inexistente | Error controlado | Aprobado |
| T35 | Eliminación de proveedor con productos asociados | HTTP 409 | Aprobado |

## 3. Ejecución de pruebas

Comando utilizado:

```powershell
npm test --prefix backend
```

**Resultado de ejecución:**

- Pruebas aprobadas: 42
- Pruebas fallidas: 0
- Pruebas canceladas: 0
- Pruebas omitidas: 0

## 4. Archivos involucrados

- `backend/test/permisos.test.js`
- `backend/test/proveedorControl.test.js`
- `backend/test/usuarioControl.test.js`

## 5. Verificación de cambios

Comando ejecutado:

```powershell
git diff --check
```

Resultado: sin errores de formato o espacios detectados.

## 6. Conclusión

Las pruebas ejecutadas verifican el manejo de tokens inválidos y expirados, solicitudes JSON malformadas, registros duplicados, validaciones de datos y referencias de proveedores.

La ejecución completa del conjunto de pruebas del backend finalizó con 42 pruebas aprobadas y ninguna fallida.

## 7. Evidencia y seguimiento

- **Rama:** `andrew`
- **Commit:** Pendiente de generar.
- **Pull Request:** Pendiente de crear.
- **Enlace Jira SNK-50:** Pendiente de registrar.
