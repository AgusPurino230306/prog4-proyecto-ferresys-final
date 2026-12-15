import { useCallback, useEffect, useState } from 'react'
import { listarProductos } from '../api/productos.js'

// Hook propio: trae los productos de la API (GET /api/productos) y los guarda en el estado.
// Devuelve datos, cargando y error (igual que useDatos) y funciones para mantener la lista
// al día con lo que responde el servidor, sin volver a pedir todo ni recargar la página.
export default function useProductos() {
  const [datos, setDatos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const recargar = useCallback(() => {
    setCargando(true)
    setError('')
    listarProductos()
      .then(setDatos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => { recargar() }, [recargar])

  // Reemplaza en la lista los productos que devolvió el servidor después de un cambio
  const actualizar = useCallback((cambiados) => {
    setDatos((lista) => lista.map((p) => cambiados.find((c) => c.codigo === p.codigo) ?? p))
  }, [])
  const agregar = useCallback((nuevo) => setDatos((lista) => [...lista, nuevo]), [])
  const quitar = useCallback((codigo) => setDatos((lista) => lista.filter((p) => p.codigo !== codigo)), [])

  return { datos, cargando, error, recargar, actualizar, agregar, quitar }
}
