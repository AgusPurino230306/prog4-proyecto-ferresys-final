// Convierte "$ 1.234,56", "1234.5", "u$s 12,50" en un número. Formato argentino por defecto: punto de miles, coma decimal.
// formato: 'ar' (1.234,56) · 'us' (1,234.56) · 'auto' (lo deduce de cada texto)
export function aNumero(texto, formato = 'auto') {
  if (texto == null) return null
  let t = String(texto).replace(/u\$s|us\$|usd|ars|\$/gi, '').replace(/[\s ]/g, '')
  if (!/^-?[\d.,]+$/.test(t) || !/\d/.test(t)) return null

  let decimal
  if (formato === 'ar') decimal = ','
  else if (formato === 'us') decimal = '.'
  else {
    const punto = t.lastIndexOf('.'), coma = t.lastIndexOf(',')
    if (punto >= 0 && coma >= 0) decimal = punto > coma ? '.' : ','       // el último que aparece es el decimal
    else if (coma >= 0) decimal = ','                                      // "12,5" o "1234,56"
    else if (punto >= 0) decimal = /\.\d{3}$/.test(t) || (t.match(/\./g) || []).length > 1 ? null : '.'  // "1.234" = mil doscientos treinta y cuatro
  }
  const miles = decimal === ',' ? '.' : decimal === '.' ? ',' : /[.,]/.exec(t)?.[0]
  if (miles) t = t.split(miles).join('')
  if (decimal && decimal !== miles) t = t.replace(decimal, '.')
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}
