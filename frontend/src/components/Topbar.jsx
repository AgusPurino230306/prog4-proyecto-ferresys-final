import { useEffect, useState } from 'react'
import Icono from './Icono.jsx'
import BotonTema from './BotonTema.jsx'

// Fecha y hora actuales, por ejemplo "lun 15 dic · 16:40"
const ahora = () => {
  const d = new Date()
  return d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') + ' · ' +
    d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

// Barra superior: menú hamburguesa (mobile), título, alertas y tema
export default function Topbar({ icono, titulo, alertas, menuAbierto, alAlternarMenu, alIrAlertas, tema, alCambiarTema }) {
  const [fecha, setFecha] = useState(ahora)
  useEffect(() => {
    const id = setInterval(() => setFecha(ahora()), 30000)   // se actualiza cada 30 segundos
    return () => clearInterval(id)
  }, [])
  return (
    <div className="topbar">
      <button id="menuBtn" className="btn" type="button" aria-expanded={menuAbierto} aria-controls="menu" onClick={alAlternarMenu}>
        <Icono nombre="menu" />Menú
      </button>
      <strong className="titulo-barra"><Icono nombre={icono} />{titulo}</strong>
      <span className="fecha">{fecha}</span>
      <button className="btn" type="button" onClick={alIrAlertas}><Icono nombre="alertas" />{alertas} alertas</button>
      <BotonTema tema={tema} alCambiar={alCambiarTema} />
    </div>
  )
}
