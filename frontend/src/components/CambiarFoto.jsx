import { useState } from 'react'
import Confirmar from './Confirmar.jsx'
import CampoFoto from './CampoFoto.jsx'

// Cuadro para poner o cambiar la foto de un producto que ya existe
export default function CambiarFoto({ producto, alGuardar, alCancelar }) {
  const [nueva, setNueva] = useState('')
  return (
    <Confirmar titulo={'Foto de ' + producto.nombre} textoAceptar="Guardar foto"
      alAceptar={() => (nueva ? alGuardar(nueva) : alCancelar())} alCancelar={alCancelar}>
      <p className="sub">La foto reemplaza a la ilustración de la categoría en todo el sistema.</p>
      <CampoFoto id="foto-producto" imagen={nueva} alCambiar={setNueva} />
      {producto.imagen && <button className="btn" type="button" onClick={() => alGuardar(null)}>Quitar la foto actual</button>}
    </Confirmar>
  )
}
