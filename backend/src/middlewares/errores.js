// Error "esperado" de la API: lleva el código de estado y un mensaje pensado para el usuario.
// Los controladores lo lanzan con:  throw new ErrorApi(404, 'Producto no encontrado')
// En las validaciones se agrega "campos" con el mensaje de cada campo con problemas.
export class ErrorApi extends Error {
  constructor(status, mensaje, campos) {
    super(mensaje);
    this.status = status;
    this.campos = campos;
  }
}

// Manejo de errores centralizado. Express lo reconoce como tal porque recibe 4 parámetros.
// Express 5 también envía acá los errores de las funciones async, sin necesidad de try/catch.
// eslint-disable-next-line no-unused-vars
export function manejarErrores(err, req, res, next) {
  // Errores previstos (validación, no encontrado, etc.): se muestra su mensaje
  if (err instanceof ErrorApi) {
    const cuerpo = { error: err.message };
    if (err.campos) cuerpo.campos = err.campos;
    return res.status(err.status).json(cuerpo);
  }
  // El cuerpo del pedido no es un JSON válido (lo detecta express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo del pedido no es un JSON válido.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Los datos enviados son demasiado grandes (máximo 1 MB, o 10 MB para una lista de precios).' });
  }
  // Cualquier otro error es inesperado: el detalle queda en la consola del servidor,
  // pero al usuario solo le llega un mensaje genérico (sin datos internos).
  console.error(err);
  res.status(500).json({ error: 'Ocurrió un error en el servidor. Intentá de nuevo en unos minutos.' });
}
