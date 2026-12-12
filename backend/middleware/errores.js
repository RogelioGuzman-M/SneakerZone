
const crearError = (
  status,
  mensaje,
  codigo = "ERROR_SOLICITUD",
  detalles = null
) => {
  const err = new Error(mensaje);

  err.status = status;
  err.codigo = codigo;

  if (detalles) {
    err.detalles = detalles;
  }

  return err;
};

const manejadorErrores = (err, req, res, next) => {
  console.error('ERROR REAL DEL SERVIDOR:', err);
  let status = Number.isInteger(err.status) && err.status >= 400 && err.status <= 599
    ? err.status : 500;
  let codigo = err.codigo || "ERROR_INTERNO";
  let mensaje = err.message || "Ocurrió un error inesperado.";

  if (err.type === 'entity.parse.failed') {
    status = 400;
    codigo = 'JSON_INVALIDO';
    mensaje = 'El cuerpo de la solicitud debe contener JSON válido.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    codigo = 'CUERPO_DEMASIADO_GRANDE';
    mensaje = 'El cuerpo de la solicitud supera el tamaño permitido.';
  } else if (err.name === "CastError") {
    status = 400;
    codigo = "ID_INVALIDO";
    mensaje = "El identificador enviado no tiene un formato válido.";

  } else if (err.name === "ValidationError") {
    status = 422;
    codigo = "DATOS_INVALIDOS";
    mensaje = "Revisa los datos enviados; algunos campos no son válidos.";

  } else if (err.code === 11000) {
    status = 409;
    codigo = "REGISTRO_DUPLICADO";
    mensaje = "Ya existe un registro con ese dato único.";
  }

  if (status >= 500) {
    status = 500;
    codigo = "ERROR_INTERNO";
    mensaje = "Error interno del servidor.";
  }

  const respuesta = {
    error: {
      codigo,
      mensaje
    }
  };

  if (err.detalles && status < 500) {
    respuesta.error.detalles = err.detalles;
  }

  res.status(status).json(respuesta);
};

// Exportaciones CommonJS
module.exports = {
  crearError,
  manejadorErrores
};
