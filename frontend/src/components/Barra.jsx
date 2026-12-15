import Icono from './Icono.jsx'
import BotonTema from './BotonTema.jsx'
import { urlPublica } from '../utils/formato.js'

// Barra superior, igual en todas las pantallas: marca (vuelve al inicio), en qué pantalla estás,
// alertas de stock, tema claro u oscuro y el botón que abre el menú con todas las pantallas.
export default function Barra({ titulo, enInicio, alertas, tema, alCambiarTema, alInicio, alMenu, alIrAlertas }) {
  return (
    <header className="barra-sup">
      <div className="cinta" aria-hidden="true" />
      <div className="barra-fila">
        <button type="button" className="marca" onClick={alInicio} aria-label="Ir al inicio">
          <img src={urlPublica('img/logo.svg')} alt="" />
          <span>FerreSys</span>
        </button>
        {!enInicio && <strong className="donde"><span aria-hidden="true">/</span> {titulo}</strong>}
        <span className="barra-espacio" />
        {alertas > 0 && (
          <button className="btn btn-chico" type="button" onClick={alIrAlertas} aria-label={alertas + ' artículos con stock bajo'}>
            <Icono nombre="alertas" />{alertas}<span className="solo-ancho"> alertas</span>
          </button>
        )}
        <span className="solo-ancho-bloque"><BotonTema tema={tema} alCambiar={alCambiarTema} /></span>
        <button className="btn btn-primary btn-chico" type="button" onClick={alMenu} aria-haspopup="dialog"><Icono nombre="menu" />Menú</button>
      </div>
    </header>
  )
}
