import { Fragment } from 'react'
import NavItem from './NavItem.jsx'
import { urlPublica } from '../utils/formato.js'

// Barra lateral: marca + navegación agrupada por tema (Ventas, Stock, Administración)
export default function Sidebar({ pantallas, actual, alIr, alertas }) {
  const visibles = pantallas.filter((p) => !p.oculta)
  const grupos = [...new Set(visibles.map((p) => p.grupo))]
  return (
    <header className="sidebar" id="menu">
      <div className="brand">
        <img src={urlPublica('img/logo.svg')} alt="Logo de FerreSys: letra G sobre fondo verde azulado" />
        <div><strong>FerreSys</strong><small>Gestión ferretera</small></div>
      </div>
      <nav aria-label="Navegación principal">
        <ul className="menu">
          {grupos.map((g) => (
            <Fragment key={g || 'inicio'}>
              {g && <li className="menu-grupo">{g}</li>}
              {visibles.filter((p) => p.grupo === g).map((p) => (
                <NavItem key={p.id} icono={p.icono} texto={p.texto} activo={p.id === actual}
                  insignia={p.id === 'alertas' ? alertas : 0} alClick={() => alIr(p.id)} />
              ))}
            </Fragment>
          ))}
        </ul>
      </nav>
    </header>
  )
}
