// Se ejecuta solo si ninguna ruta anterior respondió: la ruta pedida no existe.
// Responde 404 en JSON (y no con la página HTML que Express muestra por defecto).
export function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.originalUrl}` });
}
