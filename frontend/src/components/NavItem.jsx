import Icono from './Icono.jsx'
// Un ítem del menú lateral, con insignia opcional (por ejemplo, cantidad de alertas)
export default function NavItem({ icono, texto, activo, alClick, insignia }) {
  return (
    <li>
      <a href="#" aria-current={activo ? 'page' : undefined} onClick={(e) => { e.preventDefault(); alClick() }}>
        <span className="nav-txt"><Icono nombre={icono} />{texto}</span>
        {insignia > 0 && <span className="badge">{insignia}</span>}
      </a>
    </li>
  )
}
