// Botón que alterna entre modo claro y oscuro (el estado vive en App)
export default function BotonTema({ tema, alCambiar }) {
  return (
    <button className="btn" type="button" onClick={alCambiar}>
      {tema === 'dark' ? 'Modo claro' : 'Modo oscuro'}
    </button>
  )
}
