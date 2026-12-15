import { useCallback, useEffect, useState } from 'react'
import { listarVentas } from '../api/ventas.js'

// Hook propio: trae las ventas de la API (GET /api/ventas). Igual que useProductos,
// después de cada operación se reemplaza solo la venta que devolvió el servidor.
export default function useVentas() {
  const [datos, setDatos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(() => {
    setCargando(true)
    setError('')
    listarVentas()
      .then(setDatos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => { recargar() }, [recargar])

  // Agrega la venta nueva o reemplaza la que ya estaba (misma id)
  const guardar = useCallback((venta) => {
    setDatos((lista) => (lista.some((v) => v.id === venta.id) ? lista.map((v) => (v.id === venta.id ? venta : v)) : [...lista, venta]))
  }, [])

  return { datos, cargando, error, recargar, guardar }
}
