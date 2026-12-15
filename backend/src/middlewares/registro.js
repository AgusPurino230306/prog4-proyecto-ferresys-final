// Middleware propio: muestra en la consola la hora, el método, la ruta, el código de respuesta
// y cuánto tardó cada pedido. Ejemplo:  [14:32:05] POST /api/productos → 201 (4 ms)
export function registrarPedido(req, res, next) {
  const inicio = Date.now();
  // "finish" se dispara cuando la respuesta ya se envió, así sabemos el código de estado final
  res.on('finish', () => {
    const hora = new Date().toLocaleTimeString('es-AR', { hour12: false });
    const ms = Date.now() - inicio;
    console.log(`[${hora}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${ms} ms)`);
  });
  next();
}
