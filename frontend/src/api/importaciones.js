// Carga de listas de precios de proveedores (CSV). Ver backend/src/controllers/importaciones.controller.js
const API_URL = import.meta.env.VITE_API_URL

// Igual que pedir() de productos.js, pero el cuerpo puede ser JSON o los bytes de un archivo
async function pedir(ruta, { metodo = 'GET', cuerpo, archivo } = {}) {
  if (!API_URL) throw new Error('Falta configurar VITE_API_URL en frontend/.env (ver README).')
  let respuesta
  try {
    respuesta = await fetch(API_URL + '/importaciones' + ruta, {
      method: metodo,
      headers: archivo ? { 'Content-Type': 'application/octet-stream' } : cuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: archivo ?? (cuerpo ? JSON.stringify(cuerpo) : undefined),
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisá que el backend esté encendido.')
  }
  if (respuesta.status === 204) return null
  let datos = null
  try { datos = await respuesta.json() } catch { /* sin cuerpo JSON */ }
  if (!respuesta.ok) {
    const error = new Error(datos?.error ?? 'El servidor respondió con un error (' + respuesta.status + ').')
    error.campos = datos?.campos
    throw error
  }
  return datos
}

export const listarProveedores = () => pedir('/proveedores')
export const crearProveedor = (datos) => pedir('/proveedores', { metodo: 'POST', cuerpo: datos })
export const modificarProveedor = (id, datos) => pedir('/proveedores/' + id, { metodo: 'PUT', cuerpo: datos })
export const eliminarProveedor = (id) => pedir('/proveedores/' + id, { metodo: 'DELETE' })

// archivo = ArrayBuffer con el CSV tal cual
export const leerLista = (archivo, { separador, codificacion }) => pedir('/leer?' + new URLSearchParams({ separador, codificacion }), { metodo: 'POST', archivo })
export const vistaPrevia = (archivo, proveedor) => pedir('/vista-previa?proveedor=' + proveedor, { metodo: 'POST', archivo })
export const aplicarLista = (archivo, proveedor, nombre) => pedir('/?' + new URLSearchParams({ proveedor, archivo: nombre }), { metodo: 'POST', archivo })

export const listarImportaciones = () => pedir('')
export const deshacerImportacion = (id) => pedir('/' + id + '/deshacer', { metodo: 'POST' })
