import { useState } from 'react'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import CampoFormulario from '../components/CampoFormulario.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Confirmar from '../components/Confirmar.jsx'
import { pesos } from '../utils/formato.js'

export default function AumentoPrecios({ productos, hayPrevio, alAplicar, alDeshacer, avisar }) {
  const [pct, setPct] = useState('')
  const [categoria, setCategoria] = useState('')
  const [redondeo, setRedondeo] = useState('0')
  const [error, setError] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const valido = Number(pct) >= 0.1 && Number(pct) <= 100
  const m = Number(redondeo)
  const nuevo = (p) => { const n = p.precio * (1 + Number(pct) / 100); return m ? Math.round(n / m) * m : Math.round(n) }
  const afectados = productos.filter((p) => !categoria || p.categoria === categoria)
  const categorias = [...new Set(productos.map((p) => p.categoria))]

  function pedirConfirmacion(e) {
    e.preventDefault()
    if (!valido) { setError('Ingresá un porcentaje entre 0,1 y 100.'); return }
    setConfirmando(true)
  }
  async function aplicar() {
    const nuevos = {}
    afectados.forEach((p) => { nuevos[p.codigo] = nuevo(p) })
    setConfirmando(false); setEnviando(true)
    try {
      await alAplicar(nuevos)   // PATCH /api/productos/precios
      avisar('Aumento aplicado a ' + afectados.length + ' artículos.')
      setPct(''); setError('')
    } catch (e) { setError('No se pudo aplicar el aumento: ' + e.message) } finally { setEnviando(false) }
  }
  async function deshacer() {
    setEnviando(true)
    try { await alDeshacer(); avisar('Se volvió a los precios anteriores.') }
    catch (e) { avisar('No se pudo volver a los precios anteriores: ' + e.message) }
    finally { setEnviando(false) }
  }

  const columnas = [
    { titulo: 'Producto', orden: (p) => p.nombre, ver: (p) => <strong>{p.nombre}</strong> },
    { titulo: 'Categoría', ver: (p) => p.categoria },
    { titulo: 'Precio actual', num: true, orden: (p) => p.precio, ver: (p) => pesos(p.precio) },
    { titulo: 'Precio nuevo', num: true, clase: () => 'teal', ver: (p) => pesos(nuevo(p)) },
    { titulo: 'Diferencia', num: true, ver: (p) => '+' + pesos(nuevo(p) - p.precio) },
  ]

  return (
    <>
      <EncabezadoPagina titulo="Aumento masivo de precios" subtitulo="Actualizá los precios de venta de varios artículos a la vez." />
      <section className="card" aria-labelledby="t-aum">
        <h2 id="t-aum">Configurar aumento</h2>
        <form onSubmit={pedirConfirmacion} noValidate>
          <CampoFormulario id="porcentaje" etiqueta="Porcentaje de aumento (%)" tipo="number" min="0.1" max="100" step="0.1"
            placeholder="10" valor={pct} error={error} alCambiar={(e) => { setPct(e.target.value); setError('') }} />
          <div className="field">
            <label htmlFor="categoria-aum">Aplicar a</label>
            <select id="categoria-aum" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Todas las categorías</option>
              {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="redondeo">Redondeo</label>
            <select id="redondeo" value={redondeo} onChange={(e) => setRedondeo(e.target.value)}>
              <option value="0">Sin redondeo (al peso)</option>
              <option value="10">Múltiplos de $ 10</option>
              <option value="100">Múltiplos de $ 100</option>
            </select>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Aplicar aumento'}</button>
            <button className="btn" type="button" disabled={!hayPrevio || enviando} onClick={deshacer}>Volver al precio anterior</button>
          </div>
        </form>
      </section>
      <section aria-labelledby="t-prev">
        <h2 id="t-prev">Vista previa</h2>
        {valido
          ? <><p className="sub">Se {afectados.length === 1 ? 'actualizará 1 artículo' : `actualizarán ${afectados.length} artículos`}.</p><TablaDatos columnas={columnas} filas={afectados} clave={(p) => p.codigo} /></>
          : <p className="sub">Escribí un porcentaje entre 0,1 y 100 para ver cómo quedan los precios.</p>}
      </section>
      {confirmando && (
        <Confirmar titulo="Confirmar aumento de precios" textoAceptar="Aplicar aumento" alAceptar={aplicar} alCancelar={() => setConfirmando(false)}>
          <p>Se aumentará <strong>{pct}%</strong> el precio de <strong>{afectados.length}</strong> artículos{categoria ? ' de ' + categoria : ''}.</p>
          {afectados[0] && <p className="sub">Ejemplo: {afectados[0].nombre} pasa de {pesos(afectados[0].precio)} a {pesos(nuevo(afectados[0]))}.</p>}
          <p className="sub">Después podés volver a los precios anteriores.</p>
        </Confirmar>
      )}
    </>
  )
}
