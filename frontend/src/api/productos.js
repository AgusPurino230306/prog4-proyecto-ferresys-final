// Único lugar del frontend que habla con la API propia (backend/).
// La dirección sale de la variable de entorno VITE_API_URL (archivo frontend/.env),
// así no queda escrita a mano en ningún componente.
const API_URL = import.meta.env.VITE_API_URL

// Hace el pedido y devuelve el JSON. Si la API responde con error, lanza un Error con el
// mensaje que mandó el servidor ({ "error": "..." }) para mostrarlo tal cual en la interfaz.
export async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  if (!API_URL) throw new Error('Falta configurar VITE_API_URL en frontend/.env (ver README).')
  let respuesta
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisá que el backend esté encendido.')
  }
  if (respuesta.status === 204) return null   // DELETE: sin contenido
  let datos = null
  try { datos = await respuesta.json() } catch { /* respuesta sin cuerpo JSON */ }
  if (!respuesta.ok) {
    const error = new Error(datos?.error ?? 'El servidor respondió con un error (' + respuesta.status + ').')
    error.campos = datos?.campos   // mensajes por campo, cuando falla una validación
    throw error
  }
  return datos
}

const ruta = (codigo) => '/productos/' + encodeURIComponent(codigo)

export const listarProductos = () => pedir('/productos')
export const crearProducto = (producto) => pedir('/productos', { metodo: 'POST', cuerpo: producto })
export const modificarProducto = (codigo, producto) => pedir(ruta(codigo), { metodo: 'PUT', cuerpo: producto })
export const eliminarProducto = (codigo) => pedir(ruta(codigo), { metodo: 'DELETE' })
// movimientos = [{ codigo, cantidad }]: negativa sale del stock (venta), positiva vuelve (devolución)
export const moverStock = (movimientos) => pedir('/productos/stock', { metodo: 'PATCH', cuerpo: { movimientos } })
// precios = { codigo: precioNuevo }
export const actualizarPrecios = (precios) => pedir('/productos/precios', { metodo: 'PATCH', cuerpo: { precios } })
