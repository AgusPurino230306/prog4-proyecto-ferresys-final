import { useEffect, useState } from 'react'
import { urlPublica } from '../utils/formato.js'

// Hook propio: carga un JSON de public/ con fetch y devuelve datos, cargando y error
export default function useDatos(ruta) {
  const [datos, setDatos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true // evita actualizar el estado si el componente ya se desmontó
    fetch(urlPublica(ruta))
      .then((r) => {
        if (!r.ok) throw new Error('Respuesta ' + r.status)
        return r.json()
      })
      .then((d) => { if (activo) { setDatos(d); setCargando(false) } })
      .catch(() => {
        if (activo) { setError('No pudimos cargar los datos. Revisá tu conexión e intentá de nuevo.'); setCargando(false) }
      })
    return () => { activo = false }
  }, [ruta])

  return { datos, cargando, error }
}
