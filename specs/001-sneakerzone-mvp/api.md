# SneakerZone – Documentación de API

## 1. Información general

La API de SneakerZone permite la comunicación entre el frontend y el backend para gestionar usuarios, autenticación, productos y proveedores.

### Configuración

- **Tecnologías:** Node.js, Express y MongoDB con Mongoose.
- **Formato de intercambio:** JSON.
- **URL base local:** `http://localhost:3000`.
- **Prefijo de rutas:** `/api`.
- **Autenticación:** JWT mediante Bearer Token.
- **Puerto predeterminado:** 3000.

### Encabezados HTTP

Las solicitudes que envían información en formato JSON deben incluir:

`Content-Type: application/json`

Las rutas protegidas requieren:

`Authorization: Bearer <token>`

---

## 2. Autenticación y permisos

La API utiliza JSON Web Tokens (JWT) para proteger las rutas que requieren autenticación.

El token se obtiene al iniciar sesión mediante:

`POST /api/login`

Una vez obtenido, debe enviarse en el encabezado de las solicitudes protegidas:

`Authorization: Bearer <token>`

### Tipos de acceso

| Tipo de acceso | Descripción |
|---|---|
| Público | No requiere autenticación. |
| Usuario autenticado | Requiere un token válido. |
| Administrador | Requiere un token válido asociado a una cuenta con rol administrador. |

### Respuestas de autenticación y permisos

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `NO_AUTORIZADO` | No se proporcionó un token. |
| 401 | `TOKEN_INVALIDO` | El token no es válido. |
| 401 | `TOKEN_EXPIRADO` | El token ha expirado. |
| 401 | `CUENTA_NO_EXISTE` | La cuenta no existe o está inactiva. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |

**Importante:** el registro de usuarios requiere autenticación de administrador. Las cuentas registradas reciben automáticamente el rol `cliente`.

---

## 3. Autenticación

### 3.1 Iniciar sesión

**Método:** `POST`

**Ruta:** `/api/login`

**Acceso:** Público.

Permite autenticar a un usuario mediante su correo electrónico y contraseña.

#### Solicitud

```json
{
  "correo": "usuario@ejemplo.com",
  "password": "Password123"
}
```

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Inicio de sesión exitoso.",
  "usuario": {
    "id": "65f1a2b3c4d5e6f789012345",
    "nombre": "Juan Pérez",
    "correo": "usuario@ejemplo.com",
    "rol": "cliente"
  },
  "tipo": "Bearer",
  "token": "<jwt_token>",
  "expira_en_segundos": 3600,
  "fecha_expiracion": "2026-12-10T20:00:00.000Z"
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `CREDENCIALES_INVALIDAS` | El correo o la contraseña son incorrectos. |
| 422 | `DATOS_INVALIDOS` | Los datos enviados no cumplen las validaciones. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 3.2 Registrar usuario

**Método:** `POST`

**Ruta:** `/api/usuarios/registro`

**Acceso:** Administrador.

Permite registrar una nueva cuenta de usuario. El rol se asigna automáticamente como `cliente`.

#### Solicitud

```json
{
  "nombre": "Juan Pérez",
  "correo": "usuario@ejemplo.com",
  "password": "Password123"
}
```

#### Respuesta exitosa

**Código HTTP:** `201 Created`

```json
{
  "mensaje": "Cuenta creada correctamente.",
  "usuario": {
    "id": "65f1a2b3c4d5e6f789012345",
    "nombre": "Juan Pérez",
    "correo": "usuario@ejemplo.com",
    "rol": "cliente",
    "createdAt": "2026-12-10T18:00:00.000Z"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no es administrador. |
| 409 | `CORREO_DUPLICADO` | El correo electrónico ya está registrado. |
| 422 | `DATOS_INVALIDOS` | Los datos enviados no cumplen las validaciones. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

#### Validaciones

- El nombre es obligatorio.
- El correo debe tener un formato válido.
- El correo se almacena en minúsculas.
- La contraseña debe tener al menos 8 caracteres.
- La contraseña no debe superar los 72 bytes UTF-8.
- El rol se asigna automáticamente como `cliente`.

---

## 4. Productos

Las operaciones de consulta requieren un usuario autenticado. Las operaciones de alta, actualización y eliminación requieren permisos de administrador.

### 4.1 Obtener todos los productos

**Método:** `GET`

**Ruta:** `/api/productos/obtenerVarios`

**Acceso:** Usuario autenticado.

Permite consultar los productos registrados.

#### Parámetros opcionales

| Parámetro | Tipo | Descripción |
|---|---|---|
| `buscar` | String | Busca coincidencias parciales en el nombre o la marca del producto. |

#### Ejemplo de solicitud

`GET /api/productos/obtenerVarios`

También es posible buscar:

`GET /api/productos/obtenerVarios?buscar=nike`

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Productos obtenidos correctamente.",
  "productos": [
    {
      "_id": "65f1a2b3c4d5e6f789012345",
      "nombre": "Air Max",
      "marca": "Nike",
      "modelo": "Air Max 90",
      "talla": "27",
      "precio": 2500,
      "existencias": 10,
      "descripcion": "Tenis deportivos",
      "imagen": "",
      "proveedorId": {
        "_id": "65f1a2b3c4d5e6f789012346",
        "nombreComercial": "Proveedor Deportivo"
      }
    }
  ]
}
```

La respuesta puede contener un arreglo vacío cuando no existen productos que coincidan con la búsqueda.

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 422 | `DATOS_INVALIDOS` | El parámetro de búsqueda no es válido. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 4.2 Obtener un producto por ID

**Método:** `GET`

**Ruta:** `/api/productos/obtenerUno/:id`

**Acceso:** Usuario autenticado.

Permite consultar la información de un producto mediante su identificador.

#### Ejemplo de solicitud

`GET /api/productos/obtenerUno/65f1a2b3c4d5e6f789012345`

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Producto obtenido correctamente.",
  "producto": {
    "_id": "65f1a2b3c4d5e6f789012345",
    "nombre": "Air Max",
    "marca": "Nike",
    "modelo": "Air Max 90",
    "talla": "27",
    "precio": 2500,
    "existencias": 10,
    "descripcion": "Tenis deportivos",
    "imagen": "",
    "proveedorId": {
      "_id": "65f1a2b3c4d5e6f789012346",
      "nombreComercial": "Proveedor Deportivo"
    }
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 400 | `ID_INVALIDO` | El identificador no tiene un formato válido. |
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 404 | `PRODUCTO_NO_ENCONTRADO` | No existe un producto con ese identificador. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 4.3 Registrar un producto

**Método:** `POST`

**Ruta:** `/api/productos/alta`

**Acceso:** Administrador.

Permite registrar un nuevo producto en el catálogo.

#### Solicitud

```json
{
  "nombre": "Air Max",
  "marca": "Nike",
  "modelo": "Air Max 90",
  "talla": "27",
  "precio": 2500,
  "existencias": 10,
  "descripcion": "Tenis deportivos",
  "imagen": "",
  "proveedorId": "65f1a2b3c4d5e6f789012346"
}
```

#### Respuesta exitosa

**Código HTTP:** `201 Created`

```json
{
  "mensaje": "Producto registrado correctamente.",
  "producto": {
    "_id": "65f1a2b3c4d5e6f789012345",
    "nombre": "Air Max",
    "marca": "Nike",
    "modelo": "Air Max 90",
    "talla": "27",
    "precio": 2500,
    "existencias": 10,
    "descripcion": "Tenis deportivos",
    "imagen": "",
    "proveedorId": "65f1a2b3c4d5e6f789012346"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 422 | `DATOS_INVALIDOS` | Los datos del producto no cumplen las validaciones. |
| 422 | `PROVEEDOR_NO_EXISTE` | El proveedor indicado no existe. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 4.4 Actualizar un producto

**Método:** `PUT`

**Ruta:** `/api/productos/actualizar/:id`

**Acceso:** Administrador.

Permite actualizar la información de un producto existente. Se deben enviar todos los campos obligatorios.

#### Solicitud

```json
{
  "nombre": "Air Max actualizado",
  "marca": "Nike",
  "modelo": "Air Max 90",
  "talla": "27",
  "precio": 2700,
  "existencias": 15,
  "descripcion": "Tenis deportivos actualizados",
  "imagen": "",
  "proveedorId": "65f1a2b3c4d5e6f789012346"
}
```

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Producto actualizado correctamente.",
  "producto": {
    "_id": "65f1a2b3c4d5e6f789012345",
    "nombre": "Air Max actualizado",
    "marca": "Nike",
    "modelo": "Air Max 90",
    "talla": "27",
    "precio": 2700,
    "existencias": 15,
    "descripcion": "Tenis deportivos actualizados",
    "imagen": "",
    "proveedorId": "65f1a2b3c4d5e6f789012346"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 400 | `ID_INVALIDO` | El identificador no tiene un formato válido. |
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 404 | `PRODUCTO_NO_ENCONTRADO` | No existe un producto con ese identificador. |
| 422 | `DATOS_INVALIDOS` | Los datos enviados no cumplen las validaciones. |
| 422 | `PROVEEDOR_NO_EXISTE` | El proveedor indicado no existe. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 4.5 Eliminar un producto

**Método:** `DELETE`

**Ruta:** `/api/productos/baja/:id`

**Acceso:** Administrador.

Permite eliminar un producto mediante su identificador.

#### Ejemplo de solicitud

`DELETE /api/productos/baja/65f1a2b3c4d5e6f789012345`

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Producto eliminado correctamente.",
  "producto": {
    "_id": "65f1a2b3c4d5e6f789012345",
    "nombre": "Air Max",
    "marca": "Nike"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 400 | `ID_INVALIDO` | El identificador no tiene un formato válido. |
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 404 | `PRODUCTO_NO_ENCONTRADO` | No existe un producto con ese identificador. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

---

## 5. Proveedores

Todas las operaciones de proveedores requieren autenticación y permisos de administrador.

### 5.1 Registrar proveedor

**Método:** `POST`

**Ruta:** `/api/proveedores/alta`

**Acceso:** Administrador.

Permite registrar un nuevo proveedor.

#### Solicitud

```json
{
  "nombreComercial": "Proveedor Deportivo",
  "correoContacto": "contacto@proveedor.com",
  "telefono": "5512345678",
  "direccion": "Ciudad de México"
}
```

#### Respuesta exitosa

**Código HTTP:** `201 Created`

```json
{
  "mensaje": "Proveedor registrado correctamente.",
  "proveedor": {
    "id": "65f1a2b3c4d5e6f789012346",
    "nombreComercial": "Proveedor Deportivo",
    "correoContacto": "contacto@proveedor.com",
    "telefono": "5512345678",
    "direccion": "Ciudad de México",
    "createdAt": "2026-12-10T18:00:00.000Z"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 422 | `DATOS_INVALIDOS` | Los datos del proveedor no cumplen las validaciones. |
| 409 | `REGISTRO_DUPLICADO` | Existe un registro duplicado. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 5.2 Obtener todos los proveedores

**Método:** `GET`

**Ruta:** `/api/proveedores/obtenerVarios`

**Acceso:** Administrador.

Permite consultar todos los proveedores registrados.

#### Ejemplo de solicitud

`GET /api/proveedores/obtenerVarios`

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "total": 1,
  "proveedores": [
    {
      "id": "65f1a2b3c4d5e6f789012346",
      "nombreComercial": "Proveedor Deportivo",
      "correoContacto": "contacto@proveedor.com",
      "telefono": "5512345678",
      "direccion": "Ciudad de México",
      "activo": true,
      "createdAt": "2026-12-10T18:00:00.000Z",
      "updatedAt": "2026-12-10T18:00:00.000Z"
    }
  ]
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 5.3 Obtener proveedor por ID

**Método:** `GET`

**Ruta:** `/api/proveedores/obtenerUno/:id`

**Acceso:** Administrador.

Permite consultar la información de un proveedor mediante su identificador.

#### Ejemplo de solicitud

`GET /api/proveedores/obtenerUno/65f1a2b3c4d5e6f789012346`

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "proveedor": {
    "id": "65f1a2b3c4d5e6f789012346",
    "nombreComercial": "Proveedor Deportivo",
    "correoContacto": "contacto@proveedor.com",
    "telefono": "5512345678",
    "direccion": "Ciudad de México",
    "activo": true,
    "createdAt": "2026-12-10T18:00:00.000Z",
    "updatedAt": "2026-12-10T18:00:00.000Z"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 400 | `ID_INVALIDO` | El identificador no tiene un formato válido. |
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 404 | `PROVEEDOR_NO_ENCONTRADO` | No existe un proveedor con ese identificador. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

### 5.4 Actualizar proveedor

**Método:** `PUT`

**Ruta:** `/api/proveedores/actualizar/:id`

**Acceso:** Administrador.

Permite actualizar los datos de un proveedor existente.

#### Solicitud

```json
{
  "nombreComercial": "Proveedor Deportivo Actualizado",
  "correoContacto": "nuevo@proveedor.com",
  "telefono": "5598765432",
  "direccion": "Estado de México"
}
```

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Proveedor actualizado correctamente.",
  "proveedor": {
    "id": "65f1a2b3c4d5e6f789012346",
    "nombreComercial": "Proveedor Deportivo Actualizado",
    "correoContacto": "nuevo@proveedor.com",
    "telefono": "5598765432",
    "direccion": "Estado de México",
    "activo": true,
    "createdAt": "2026-12-10T18:00:00.000Z",
    "updatedAt": "2026-12-10T19:00:00.000Z"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 400 | `ID_INVALIDO` | El identificador no tiene un formato válido. |
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 404 | `PROVEEDOR_NO_ENCONTRADO` | No existe un proveedor con ese identificador. |
| 422 | `DATOS_INVALIDOS` | Los datos enviados no cumplen las validaciones. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

#### Validaciones

- `nombreComercial` es obligatorio.
- `correoContacto` debe tener un formato válido.
- `telefono` es obligatorio.
- `direccion` es opcional.
- No se permiten propiedades adicionales.
- Si se omite `direccion`, se conserva su valor anterior.

### 5.5 Eliminar proveedor

**Método:** `DELETE`

**Ruta:** `/api/proveedores/baja/:id`

**Acceso:** Administrador.

Permite eliminar un proveedor siempre que no tenga productos asociados.

#### Ejemplo de solicitud

`DELETE /api/proveedores/baja/65f1a2b3c4d5e6f789012346`

#### Respuesta exitosa

**Código HTTP:** `200 OK`

```json
{
  "mensaje": "Proveedor eliminado correctamente.",
  "proveedor": {
    "id": "65f1a2b3c4d5e6f789012346",
    "nombreComercial": "Proveedor Deportivo",
    "correoContacto": "contacto@proveedor.com",
    "telefono": "5512345678",
    "direccion": "Ciudad de México"
  }
}
```

#### Posibles errores

| Código HTTP | Código de error | Descripción |
|---|---|---|
| 400 | `ID_INVALIDO` | El identificador no tiene un formato válido. |
| 401 | `NO_AUTORIZADO` | No se proporcionó un token válido. |
| 403 | `PROHIBIDO` | El usuario no tiene permisos de administrador. |
| 404 | `PROVEEDOR_NO_ENCONTRADO` | No existe un proveedor con ese identificador. |
| 409 | `PROVEEDOR_CON_PRODUCTOS` | No se puede eliminar porque tiene productos asociados. |
| 500 | `ERROR_INTERNO` | Error interno del servidor. |

**Importante:** la API no elimina automáticamente los productos asociados. Primero debe resolverse esa relación para permitir la eliminación del proveedor.

---

## 6. Formato general de errores

La API utiliza una estructura uniforme para comunicar los errores al cliente.

#### Estructura de respuesta

```json
{
  "error": {
    "codigo": "DATOS_INVALIDOS",
    "mensaje": "Los datos enviados no son válidos.",
    "detalles": {
      "correo": "El correo electrónico no tiene un formato válido."
    }
  }
}
```

El campo `detalles` es opcional y puede contener información adicional sobre los campos que no cumplieron las validaciones. Los errores internos del servidor no exponen detalles técnicos.

### Códigos HTTP generales

| Código HTTP | Descripción |
|---|---|
| 200 | Solicitud procesada correctamente. |
| 201 | Recurso creado correctamente. |
| 400 | Solicitud incorrecta o identificador inválido. |
| 401 | Falta autenticación o las credenciales no son válidas. |
| 403 | El usuario no tiene permisos suficientes. |
| 404 | Recurso o ruta no encontrada. |
| 409 | Conflicto con un recurso existente o relacionado. |
| 413 | El cuerpo de la solicitud supera el tamaño permitido. |
| 422 | Los datos enviados no cumplen las validaciones. |
| 500 | Error interno del servidor. |

### Otros códigos de error

| Código de error | Código HTTP | Descripción |
|---|---|---|
| `JSON_INVALIDO` | 400 | El cuerpo JSON tiene un formato incorrecto. |
| `ID_INVALIDO` | 400 | El identificador no es válido. |
| `RUTA_NO_ENCONTRADA` | 404 | La ruta solicitada no existe. |
| `CUERPO_DEMASIADO_GRANDE` | 413 | El cuerpo de la solicitud supera el límite permitido. |
| `CONFIGURACION_FALTANTE` | 500 | Falta una configuración necesaria del servidor. |
| `ERROR_INTERNO` | 500 | Ocurrió un error inesperado en el servidor. |

---

## 7. Consideraciones para el frontend

- Todas las respuestas de la API utilizan formato JSON.
- Las rutas protegidas deben enviar el token JWT en el encabezado `Authorization`.
- El frontend debe conservar el token recibido al iniciar sesión para utilizarlo en las siguientes solicitudes.
- Los usuarios con rol `cliente` pueden consultar productos, pero no realizar operaciones administrativas.
- Las operaciones administrativas requieren una cuenta con rol `admin`.
- Los errores deben procesarse mediante el código HTTP y el campo `error.codigo`.
- Los campos numéricos, como `precio` y `existencias`, deben enviarse como números JSON y no como cadenas de texto.
- Los identificadores de MongoDB deben enviarse como cadenas.
- Las solicitudes de actualización de productos deben incluir todos los campos obligatorios.

**Fin de la documentación de API de SneakerZone.**