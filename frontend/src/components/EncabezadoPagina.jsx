// Título de cada pantalla (único h1) con subtítulo y botón de acción opcionales
export default function EncabezadoPagina({ titulo, subtitulo, boton, alClick }) {
  return (
    <section className="page-head">
      <div><h1>{titulo}</h1>{subtitulo && <p className="sub">{subtitulo}</p>}</div>
      {boton && <button className="btn btn-primary" type="button" onClick={alClick}>{boton}</button>}
    </section>
  )
}
