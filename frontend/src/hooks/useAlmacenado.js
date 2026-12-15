import { useEffect, useState } from 'react'

// Como useState, pero guarda el valor en el navegador (localStorage) para no perderlo al recargar
export default function useAlmacenado(clave, inicial) {
  const [valor, setValor] = useState(() => {
    try { const g = localStorage.getItem(clave); return g ? JSON.parse(g) : inicial } catch { return inicial }
  })
  useEffect(() => {
    try { localStorage.setItem(clave, JSON.stringify(valor)) } catch { /* sin espacio disponible */ }
  }, [clave, valor])
  return [valor, setValor]
}
