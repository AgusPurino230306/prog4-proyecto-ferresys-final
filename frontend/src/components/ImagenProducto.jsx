import { slug, urlPublica } from '../utils/formato.js'

// Muestra la foto del producto o, si no tiene, la ilustración de su categoría
export default function ImagenProducto({ producto, clase }) {
  const propia = producto.imagen && (producto.imagen.startsWith('data:') ? producto.imagen : urlPublica(producto.imagen))
  const src = propia || urlPublica('img/categorias/' + slug(producto.categoria) + '.svg')
  return <img className={clase} src={src} alt={'Imagen de ' + producto.nombre} loading="lazy" />
}
