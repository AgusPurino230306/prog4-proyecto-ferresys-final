import Icono from './Icono.jsx'

// Mensaje de error. Si recibe "alReintentar", muestra un botón (por defecto, para volver a intentar el pedido).
export default function MensajeError({ mensaje, alReintentar, textoBoton = 'Reintentar' }) {
  return (
    <div className="alerta" role="alert">
      <p><Icono nombre="alertas" />{mensaje}</p>
      {alReintentar && <button className="btn" type="button" onClick={alReintentar}>{textoBoton}</button>}
    </div>
  )
}
