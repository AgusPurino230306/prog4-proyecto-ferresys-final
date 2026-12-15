// Campo de búsqueda controlado: el valor vive en el componente padre.
// inputRef permite enfocarlo desde afuera y alEnter reacciona a la tecla Enter (lector de códigos de barras).
export default function Buscador({ valor, alCambiar, etiqueta = 'Buscar por nombre o código', inputRef, alEnter }) {
  return (
    <>
      <label htmlFor="buscar">{etiqueta}</label>
      <input type="search" id="buscar" ref={inputRef} placeholder={etiqueta + '...'} value={valor}
        onChange={(e) => alCambiar(e.target.value)} onKeyDown={alEnter} autoComplete="off" />
    </>
  )
}
