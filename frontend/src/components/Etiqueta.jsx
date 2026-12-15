// Etiqueta de estado de color (ok, warn, bad, pur)
export default function Etiqueta({ tipo, children }) {
  return <span className={'tag ' + tipo}>{children}</span>
}
