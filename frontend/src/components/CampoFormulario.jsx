import { useEffect, useRef } from 'react'

// Campo reutilizable (input o select) con su label y su mensaje de error.
// "foco" le indica cuándo debe recibir el foco (primer campo con error al enviar).
export default function CampoFormulario({ id, etiqueta, tipo = 'text', valor, error, alCambiar, opciones, foco, ...resto }) {
  const ref = useRef(null)
  useEffect(() => { if (foco && foco.campo === id) ref.current.focus() }, [foco, id])

  const comunes = { id, name: id, value: valor, onChange: alCambiar, ref, 'aria-invalid': Boolean(error), 'aria-describedby': 'err-' + id }
  return (
    <div className="field">
      <label htmlFor={id}>{etiqueta}</label>
      {tipo === 'select' ? (
        <select {...comunes}>
          <option value="">Elegí una opción</option>
          {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={tipo} {...comunes} {...resto} />
      )}
      <p className="error" id={'err-' + id} role="alert">{error}</p>
    </div>
  )
}
