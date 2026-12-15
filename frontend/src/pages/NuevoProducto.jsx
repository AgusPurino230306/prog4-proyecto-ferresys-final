import { useState } from 'react'
import CampoFormulario from '../components/CampoFormulario.jsx'
import CampoFoto from '../components/CampoFoto.jsx'
import MensajeError from '../components/MensajeError.jsx'

const CATEGORIAS = ['Herramientas manuales', 'Herramientas eléctricas', 'Fijaciones', 'Pinturas', 'Plomería', 'Electricidad', 'Adhesivos', 'Seguridad', 'Jardín', 'Cerrajería']
const CAMPOS = [
  { id: 'codigo', etiqueta: 'Código', placeholder: 'TOR-001', autoComplete: 'off' },
  { id: 'nombre', etiqueta: 'Nombre', placeholder: 'Tornillo hexagonal 6mm' },
  { id: 'marca', etiqueta: 'Marca', placeholder: 'Stanley' },
  { id: 'proveedor', etiqueta: 'Proveedor', placeholder: 'Distribuidora Norte' },
  { id: 'categoria', etiqueta: 'Categoría', tipo: 'select', opciones: CATEGORIAS },
  { id: 'stock', etiqueta: 'Stock actual', tipo: 'number', min: 0, step: 1 },
  { id: 'minimo', etiqueta: 'Stock mínimo', tipo: 'number', min: 0, step: 1 },
  { id: 'costo', etiqueta: 'Costo unitario ($)', tipo: 'number', min: 0, step: 0.01 },
  { id: 'precio', etiqueta: 'Precio de venta ($)', tipo: 'number', min: 0, step: 0.01 },
  { id: 'ingreso', etiqueta: 'Fecha de ingreso (opcional)', tipo: 'date' },
  { id: 'emailProveedor', etiqueta: 'Email del proveedor (opcional)', tipo: 'email', placeholder: 'ventas@proveedor.com' },
]
const VACIO = Object.fromEntries(CAMPOS.map((c) => [c.id, '']))

// Pasa un producto guardado a los valores del formulario (todo como texto, como lo manejan los inputs)
const aValores = (p) => Object.fromEntries(CAMPOS.map((c) => [c.id, p[c.id] === undefined ? '' : String(p[c.id])]))

// Devuelve el mensaje de error de un campo ('' si está bien). "editando" evita marcar como repetido el propio código.
function validar(campo, v, productos, editando) {
  const enteroNoNegativo = (x) => x !== '' && Number.isInteger(Number(x)) && Number(x) >= 0
  switch (campo) {
    case 'codigo':
      if (editando) return ''
      if (!/^[A-Z]{3}-\d{3}$/.test(v.codigo)) return 'Usá 3 letras mayúsculas, guion y 3 números. Ej: TOR-001.'
      return productos.some((p) => p.codigo === v.codigo) ? 'Ya existe un producto con ese código.' : ''
    case 'nombre': return v.nombre.trim().length >= 3 ? '' : 'Escribí el nombre del artículo (mínimo 3 letras).'
    case 'categoria': return v.categoria ? '' : 'Elegí una categoría.'
    case 'stock': return enteroNoNegativo(v.stock) ? '' : 'Ingresá el stock actual (número entero, 0 o más).'
    case 'minimo': return enteroNoNegativo(v.minimo) ? '' : 'Ingresá el stock mínimo (número entero, 0 o más).'
    case 'costo': return Number(v.costo) > 0 ? '' : 'El costo debe ser mayor a 0.'
    case 'precio': return Number(v.precio) > 0 && Number(v.precio) >= Number(v.costo) ? '' : 'El precio debe ser mayor a 0 y no menor al costo.'
    case 'marca': return v.marca.trim().length >= 2 ? '' : 'Escribí la marca del artículo.'
    case 'proveedor': return v.proveedor.trim().length >= 2 ? '' : 'Escribí el nombre del proveedor.'
    case 'emailProveedor': return !v.emailProveedor || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.emailProveedor) ? '' : 'Escribí un email válido. Ej: ventas@proveedor.com.'
    default: return ''
  }
}

// Formulario controlado para crear un producto o, si recibe "inicial", para editarlo.
// alGuardar envía los datos a la API; si la API responde con error, se muestra su mensaje.
export default function NuevoProducto({ productos, inicial, alGuardar, alVolver }) {
  const editando = Boolean(inicial)
  const [valores, setValores] = useState(() => (editando ? aValores(inicial) : VACIO))
  const [errores, setErrores] = useState({})
  const [guardado, setGuardado] = useState(false)
  const [errorApi, setErrorApi] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [foco, setFoco] = useState({ campo: '', n: 0 })
  const [foto, setFoto] = useState(inicial?.imagen ?? '')
  const [claveFoto, setClaveFoto] = useState(0)   // cambia al guardar para vaciar el campo de archivo

  if (alVolver && !editando) {
    return <MensajeError mensaje="Ese producto ya no existe. Volvé al inventario y elegí otro." alReintentar={alVolver} textoBoton="Volver al inventario" />
  }

  function cambiar(e) {
    const { name, value } = e.target
    const nuevos = { ...valores, [name]: value }
    setValores(nuevos)
    setErrores({ ...errores, [name]: validar(name, nuevos, productos, editando) })
    setGuardado(false); setErrorApi('')
  }

  async function enviar(e) {
    e.preventDefault()
    const nuevos = {}
    CAMPOS.forEach((c) => { const m = validar(c.id, valores, productos, editando); if (m) nuevos[c.id] = m })
    setErrores(nuevos)
    setGuardado(false); setErrorApi('')
    const primero = Object.keys(nuevos)[0]
    if (primero) { setFoco({ campo: primero, n: foco.n + 1 }); return }

    setEnviando(true)
    try {
      await alGuardar({
        codigo: valores.codigo, nombre: valores.nombre.trim(), categoria: valores.categoria,
        marca: valores.marca.trim(), proveedor: valores.proveedor.trim(), imagen: foto || undefined,
        stock: Number(valores.stock), minimo: Number(valores.minimo), costo: Number(valores.costo), precio: Number(valores.precio),
        ingreso: valores.ingreso || undefined, emailProveedor: valores.emailProveedor.trim() || undefined,
      })
      setGuardado(true)
      if (!editando) { setValores(VACIO); setErrores({}); setFoto(''); setClaveFoto(claveFoto + 1) }
    } catch (err) {
      // Mensaje de la API (por ejemplo, una validación del servidor) y, si vino, el error de cada campo
      setErrorApi(err.message)
      if (err.campos) setErrores(err.campos)
    } finally {
      setEnviando(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })   // el mensaje (de éxito o de error) queda arriba del formulario
    }
  }

  return (
    <>
      <section className="page-head">
        <div>
          <h1>{editando ? 'Editar producto' : 'Nuevo producto'}</h1>
          <p className="sub">{editando ? inicial.codigo + ' · ' + inicial.nombre : 'Completá los datos para sumarlo al inventario.'}</p>
        </div>
        {alVolver && <button className="btn" type="button" onClick={alVolver}>Volver al inventario</button>}
      </section>
      <section className="card" aria-labelledby="t-form">
        <h2 id="t-form">Datos del artículo</h2>
        {guardado && <p className="alerta" role="status">{editando ? 'Cambios guardados en el servidor.' : 'Producto guardado. Ya figura en el inventario.'}</p>}
        {errorApi && <MensajeError mensaje={errorApi} />}
        <form onSubmit={enviar} noValidate>
          {CAMPOS.map((c) => (
            <CampoFormulario key={c.id} {...c} valor={valores[c.id]} error={errores[c.id]} alCambiar={cambiar} foco={foco}
              disabled={c.id === 'codigo' && editando} />
          ))}
          <CampoFoto key={claveFoto} id="foto" imagen={foto} alCambiar={setFoto} />
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={enviando}>
              {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar producto'}
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
