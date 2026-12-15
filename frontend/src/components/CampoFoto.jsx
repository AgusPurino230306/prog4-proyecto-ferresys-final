import { useState } from 'react'
import { reducirImagen } from '../utils/imagen.js'

// Campo para elegir una foto: valida, la reduce y avisa al padre con alCambiar(dataURL). Muestra vista previa.
export default function CampoFoto({ id, etiqueta = 'Foto del artículo (opcional)', imagen, alCambiar }) {
  const [error, setError] = useState('')

  async function elegir(e) {
    const archivo = e.target.files[0]
    setError('')
    if (!archivo) return
    try {
      alCambiar(await reducirImagen(archivo))
    } catch (err) {
      setError(err.message)
      e.target.value = ''
    }
  }

  return (
    <div className="field">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} type="file" accept="image/*" onChange={elegir} aria-describedby={id + '-err'} />
      <p className="error" id={id + '-err'} role="alert">{error}</p>
      {imagen && <img className="preview" src={imagen} alt="Vista previa de la foto del artículo" />}
    </div>
  )
}
