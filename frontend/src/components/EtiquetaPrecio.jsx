import ImagenProducto from './ImagenProducto.jsx'
import { pesos } from '../utils/formato.js'

// Producto presentado como la etiqueta de precio de una góndola. Al tocarla se elige el producto.
export default function EtiquetaPrecio({ producto, alElegir }) {
  const sinStock = producto.stock === 0
  return (
    <button type="button" className="etiqueta-precio" onClick={() => alElegir(producto)} disabled={sinStock}>
      <ImagenProducto producto={producto} clase="etiqueta-foto" />
      <span className="etiqueta-datos">
        <small className="etiqueta-categoria">{producto.categoria}</small>
        <strong>{producto.nombre}</strong>
        <small className="etiqueta-codigo">{producto.codigo} · {sinStock ? 'SIN STOCK' : 'Stock ' + producto.stock}</small>
      </span>
      <span className="etiqueta-precio-valor">{pesos(producto.precio)}</span>
    </button>
  )
}
