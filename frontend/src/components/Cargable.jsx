import Cargando from './Cargando.jsx'
import MensajeError from './MensajeError.jsx'

// Muestra "Cargando…" o el error; cuando los datos llegan, ejecuta children(datos)
export default function Cargable({ api, children }) {
  if (api.cargando) return <Cargando />
  if (api.error) return <MensajeError mensaje={api.error} alReintentar={api.recargar} />
  return children(api.datos)
}
