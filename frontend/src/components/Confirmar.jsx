import { useEffect, useRef } from 'react'

// Cuadro de confirmación propio (reemplaza a window.confirm). Muestra el impacto de la acción antes de aceptar.
export default function Confirmar({ titulo, children, textoAceptar = 'Confirmar', alAceptar, alCancelar }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="confirmar" aria-labelledby="conf-tit" onClose={alCancelar}>
      <h2 id="conf-tit">{titulo}</h2>
      <div>{children}</div>
      <div className="ticket-botones">
        <button className="btn btn-primary" type="button" onClick={alAceptar}>{textoAceptar}</button>
        <button className="btn" type="button" onClick={() => ref.current.close()}>Cancelar</button>
      </div>
    </dialog>
  )
}
