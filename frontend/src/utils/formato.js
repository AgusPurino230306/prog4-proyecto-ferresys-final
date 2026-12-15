// Funciones auxiliares de formato
export const pesos = (n) => '$ ' + n.toLocaleString('es-AR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })
export const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-')
export const urlPublica = (ruta) => import.meta.env.BASE_URL + ruta
// Fecha de hoy en formato AAAA-MM-DD según la hora local (sirve para agrupar ventas por día)
export const hoyISO = () => new Date().toLocaleDateString('sv-SE')
