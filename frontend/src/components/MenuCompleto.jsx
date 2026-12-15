import { Fragment, useEffect, useRef } from 'react'
import Icono from './Icono.jsx'

// Menú a pantalla completa con todas las pantallas, agrupadas. Marca la pantalla actual (aria-current).
export default function MenuCompleto({ pantallas, actual, alIr, alCerrar, tema, alCambiarTema }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const visibles = pantallas.filter((p) => !p.oculta)
  const grupos = [...new Set(visibles.map((p) => p.grupo))]
  return (
    <dialog ref={ref} className="menu-completo" aria-label="Menú principal" onClose={alCerrar}
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}>
      <div className="menu-cuerpo">
        <div className="menu-cabeza">
          <strong>Todas las pantallas</strong>
          <button className="btn btn-chico" type="button" onClick={() => ref.current.close()}><Icono nombre="cerrar" />Cerrar</button>
        </div>
        {grupos.map((g) => (
          <Fragment key={g || 'general'}>
            {g && <h2 className="menu-grupo-titulo">{g}</h2>}
            <ul className="menu-lista">
              {visibles.filter((p) => p.grupo === g).map((p) => (
                <li key={p.id}>
                  <button type="button" className="menu-item" aria-current={p.id === actual ? 'page' : undefined} onClick={() => alIr(p.id)}>
                    <Icono nombre={p.icono} />{p.texto}
                  </button>
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
        <button className="btn menu-salir" type="button" onClick={alCambiarTema}>{tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}</button>
      </div>
    </dialog>
  )
}
