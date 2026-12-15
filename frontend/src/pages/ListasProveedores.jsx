import { useCallback, useEffect, useState } from 'react'
import * as api from '../api/importaciones.js'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import MensajeError from '../components/MensajeError.jsx'
import Cargando from '../components/Cargando.jsx'
import Confirmar from '../components/Confirmar.jsx'
import { pesos } from '../utils/formato.js'
import { CATEGORIAS } from '../utils/categorias.js'

const PERFIL_BASE = { codificacion: 'auto', separador: 'auto', fila_inicial: 2, modo_codigo: 'columna', col_codigo: 0, col_nombre: 1, col_precio: 2, formato_numero: 'auto', margen_pct: 0, solo_codigo_numerico: false, categoria: CATEGORIAS[0] }
const letra = (i) => String.fromCharCode(65 + i)
const fechaHora = (s) => (s ? new Date(s).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca')
const variacion = (n) => (n === null ? 'nuevo precio' : (n > 0 ? '+' : '') + n.toLocaleString('es-AR') + ' %')

// Revisa el formulario del proveedor antes de mandarlo. El servidor vuelve a revisar todo.
function validarProveedor(nombre, prefijo, perfil) {
  const e = {}
  if (nombre.trim().length < 2) e.nombre = 'Escribí el nombre del proveedor.'
  if (prefijo.trim() && !/^[A-Za-z0-9]{1,8}-?$/.test(prefijo.trim())) e.prefijo = 'Hasta 8 letras o números (ej.: BRE), o dejalo vacío.'
  if (!Number.isInteger(perfil.fila_inicial) || perfil.fila_inicial < 1) e.fila_inicial = 'Indicá un número de fila, 1 o más.'
  if (perfil.col_nombre === perfil.col_precio) e.col_precio = 'El precio no puede estar en la misma columna que el nombre.'
  if (perfil.margen_pct === null || perfil.margen_pct < 0 || perfil.margen_pct > 1000) e.margen_pct = 'El margen va de 0 a 1000 %.'
  return e
}

// Cargar la lista de precios de un proveedor: cada uno manda su CSV distinto, y se le enseña UNA vez cómo leerlo.
export default function ListasProveedores({ avisar, alCambiarProductos }) {
  const [proveedores, setProveedores] = useState(null)
  const [historial, setHistorial] = useState([])
  const [error, setError] = useState('')
  const [provId, setProvId] = useState('')            // '' = sin elegir, 'nuevo' = alta
  const [archivo, setArchivo] = useState(null)        // { nombre, bytes }
  const [lectura, setLectura] = useState(null)        // primeras filas del archivo
  const [editando, setEditando] = useState(false)
  const [nombre, setNombre] = useState('')
  const [prefijo, setPrefijo] = useState('')
  const [perfil, setPerfil] = useState(PERFIL_BASE)
  const [errores, setErrores] = useState({})
  const [vista, setVista] = useState(null)
  const [revise, setRevise] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [falla, setFalla] = useState('')
  const [hecho, setHecho] = useState(null)
  const [aDeshacer, setADeshacer] = useState(null)

  const cargar = useCallback(async () => {
    setError('')
    try {
      const [p, h] = await Promise.all([api.listarProveedores(), api.listarImportaciones()])
      setProveedores(p); setHistorial(h)
    } catch (e) { setError(e.message) }
  }, [])
  useEffect(() => { cargar() }, [cargar])

  const prov = proveedores?.find((p) => String(p.id) === provId)
  const reiniciar = () => { setArchivo(null); setLectura(null); setVista(null); setEditando(false); setFalla(''); setRevise(false); setErrores({}) }

  function elegirProveedor(valor) {
    setProvId(valor); reiniciar(); setHecho(null)
    const p = proveedores.find((x) => String(x.id) === valor)
    setPerfil(p ? p.perfil : PERFIL_BASE); setNombre(p?.nombre ?? ''); setPrefijo(p ? p.prefijo : '')
  }

  async function elegirArchivo(file) {
    if (!file) return
    setFalla(''); setVista(null); setHecho(null); setOcupado(true)
    try {
      const bytes = await file.arrayBuffer()
      const l = await api.leerLista(bytes, perfil)
      setArchivo({ nombre: file.name, bytes }); setLectura(l)
      if (provId === 'nuevo') { setEditando(true); if (!nombre) setNombre(file.name.replace(/\.[^.]+$/, '')) }
      else await verPrevia(bytes, provId)
    } catch (e) { setFalla(e.message) } finally { setOcupado(false) }
  }

  async function verPrevia(bytes, id) {
    setOcupado(true); setFalla(''); setRevise(false)
    try { setVista(await api.vistaPrevia(bytes, id)) }
    catch (e) { setFalla(e.message) } finally { setOcupado(false) }
  }

  async function guardarYVer(e) {
    e.preventDefault(); setFalla('')
    const encontrados = validarProveedor(nombre, prefijo, perfil)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    setOcupado(true)
    try {
      const datos = { nombre: nombre.trim(), prefijo: prefijo.trim(), perfil }
      const guardado = provId === 'nuevo' ? await api.crearProveedor(datos) : await api.modificarProveedor(provId, datos)
      await cargar(); setProvId(String(guardado.id)); setEditando(false)
      avisar(`Se guardó cómo leer las listas de ${guardado.nombre}.`)
      await verPrevia(archivo.bytes, guardado.id)
    } catch (err) { setFalla(err.message); setErrores(err.campos ?? {}); setOcupado(false) }
  }

  async function aplicar() {
    setOcupado(true); setFalla('')
    try {
      const r = await api.aplicarLista(archivo.bytes, provId, archivo.nombre)
      setHecho(r); avisar(`Lista cargada: ${r.nuevos} artículos nuevos y ${r.actualizados} precios actualizados.`)
      reiniciar(); await cargar(); alCambiarProductos()
    } catch (e) { setFalla(e.message) } finally { setOcupado(false) }
  }

  async function deshacer() {
    const h = aDeshacer
    setADeshacer(null)
    try {
      const r = await api.deshacerImportacion(h.id)
      avisar(`Carga deshecha: ${r.revertidos} artículos volvieron atrás${r.omitidos ? `, ${r.omitidos} se dejaron porque cambiaron después` : ''}.`)
      await cargar(); alCambiarProductos()
    } catch (e) { avisar(e.message) }
  }

  if (error) return <MensajeError mensaje={error} alReintentar={cargar} />
  if (!proveedores) return <Cargando />

  const cambiar = (k, convertir = (v) => v) => (e) => setPerfil({ ...perfil, [k]: convertir(e.target.type === 'checkbox' ? e.target.checked : e.target.value) })
  const numero = (v) => (v === '' ? null : Number(v))
  const columnas = Array.from({ length: lectura?.columnas ?? 0 }, (_, i) => <option key={i} value={i}>Columna {letra(i)}</option>)
  const t = vista?.totales
  const err = (campo) => <p className="error" id={'err-' + campo} role="alert">{errores[campo]}</p>
  const aria = (campo) => ({ 'aria-invalid': Boolean(errores[campo]), 'aria-describedby': 'err-' + campo })

  return (
    <>
      <EncabezadoPagina titulo="Listas de proveedores" subtitulo="Subí el CSV con los precios del proveedor: antes de cargar nada vas a ver qué cambia." />

      <section className="card" aria-labelledby="t-paso1">
        <h2 id="t-paso1">1. Proveedor y archivo</h2>
        {falla && !editando && <MensajeError mensaje={falla} />}
        <div className="field">
          <label htmlFor="imp-prov">Proveedor</label>
          <select id="imp-prov" value={provId} onChange={(e) => elegirProveedor(e.target.value)}>
            <option value="">Elegí un proveedor</option>
            {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}{p.prefijo ? ` (${p.prefijo})` : ''} · última lista: {fechaHora(p.ultima)}</option>)}
            <option value="nuevo">+ Proveedor nuevo…</option>
          </select>
          {proveedores.length === 0 && <p className="sub">Todavía no hay proveedores: elegí “Proveedor nuevo” y subí su lista. Hay una de ejemplo en la carpeta <code>ejemplos/</code> del proyecto.</p>}
        </div>
        {provId && (
          <div className="field">
            <label htmlFor="imp-archivo">Archivo de la lista (.csv)</label>
            <input id="imp-archivo" type="file" accept=".csv,.txt,text/csv,text/plain" onChange={(e) => elegirArchivo(e.target.files[0])} />
            {prov && <p className="sub">Se lee con la configuración guardada de {prov.nombre}. {archivo && <button type="button" className="btn btn-chico" onClick={() => setEditando(!editando)}>{editando ? 'Cerrar configuración' : 'Cambiar cómo se lee'}</button>}</p>}
          </div>
        )}
        {ocupado && <Cargando />}
      </section>

      {lectura && editando && (
        <section className="card" aria-labelledby="t-paso2">
          <h2 id="t-paso2">2. Enseñale al sistema cómo es esta lista</h2>
          <p className="sub">Estas son las primeras filas del archivo. Indicá qué columna es cada dato; queda guardado para las próximas listas de este proveedor.</p>
          <div className="table-wrap">
            <table className="muestra">
              <thead><tr><th scope="col">Fila</th>{Array.from({ length: lectura.columnas }, (_, i) => <th key={i} scope="col">Columna {letra(i)}</th>)}</tr></thead>
              <tbody>{lectura.muestra.map((f, i) => (
                <tr key={i} className={i + 1 < perfil.fila_inicial ? 'fila-omitida' : undefined}><th scope="row">{i + 1}</th>{Array.from({ length: lectura.columnas }, (_, c) => <td key={c}>{f[c] ?? ''}</td>)}</tr>))}
              </tbody>
            </table>
          </div>
          <form className="form-lista" onSubmit={guardarYVer} noValidate>
            {falla && <MensajeError mensaje={falla} />}
            <div className="grilla-campos">
              <div className="field"><label htmlFor="p-nombre">Nombre del proveedor</label><input id="p-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} {...aria('nombre')} />{err('nombre')}</div>
              <div className="field"><label htmlFor="p-prefijo">Prefijo de sus códigos (opcional)</label><input id="p-prefijo" value={prefijo} maxLength={9} placeholder="BRE" onChange={(e) => setPrefijo(e.target.value)} {...aria('prefijo')} />
                <p className="sub">Se antepone a cada código (BRE-12345) para que no se mezclen con los de otro proveedor. Vacío: los códigos de la lista ya son los del inventario.</p>{err('prefijo')}</div>
              <div className="field"><label htmlFor="p-fila">Primera fila con artículos</label><input id="p-fila" type="number" min="1" max="500" value={perfil.fila_inicial ?? ''} onChange={cambiar('fila_inicial', numero)} {...aria('fila_inicial')} />
                <p className="sub">Las filas anteriores (títulos) se saltean: en la tabla aparecen tachadas.</p>{err('fila_inicial')}</div>
              <div className="field"><label htmlFor="p-cod">Columna del código</label>
                <select id="p-cod" value={perfil.modo_codigo === 'nombre' ? 'nombre' : perfil.col_codigo ?? ''} onChange={(e) => setPerfil(e.target.value === 'nombre' ? { ...perfil, modo_codigo: 'nombre', col_codigo: null } : { ...perfil, modo_codigo: 'columna', col_codigo: Number(e.target.value) })}>
                  {columnas}
                  <option value="nombre">La lista no trae código: usar el nombre</option>
                </select></div>
              <div className="field"><label htmlFor="p-nom">Columna del nombre</label>
                <select id="p-nom" value={perfil.col_nombre} onChange={cambiar('col_nombre', Number)}>{columnas}</select></div>
              <div className="field"><label htmlFor="p-pre">Columna del precio</label>
                <select id="p-pre" value={perfil.col_precio} onChange={cambiar('col_precio', Number)} {...aria('col_precio')}>{columnas}</select>{err('col_precio')}</div>
              <div className="field"><label htmlFor="p-margen">Margen sobre el precio de lista (%)</label><input id="p-margen" type="number" min="0" max="1000" step="0.1" value={perfil.margen_pct ?? ''} onChange={cambiar('margen_pct', numero)} {...aria('margen_pct')} />
                <p className="sub">Si la lista trae el costo: 80 = vender al costo + 80 %. En 0 se usa el precio tal cual.</p>{err('margen_pct')}</div>
              <div className="field"><label htmlFor="p-cat">Categoría de los artículos nuevos</label>
                <select id="p-cat" value={perfil.categoria} onChange={cambiar('categoria')}>{CATEGORIAS.map((c) => <option key={c}>{c}</option>)}</select>
                <p className="sub">Después se puede cambiar desde Inventario → Editar.</p></div>
              <div className="field"><label htmlFor="p-num">Cómo vienen los números</label>
                <select id="p-num" value={perfil.formato_numero} onChange={cambiar('formato_numero')}>
                  <option value="auto">Detectar solo</option><option value="ar">1.234,56 (punto de miles, coma decimal)</option><option value="us">1,234.56 (coma de miles, punto decimal)</option></select></div>
            </div>
            <label className="check"><input type="checkbox" checked={perfil.solo_codigo_numerico} onChange={cambiar('solo_codigo_numerico')} /> Ignorar filas cuyo código no sea solo números (títulos de rubro, subtotales)</label>
            <details className="avanzado"><summary>Si se ven mal las ñ o los acentos, o las columnas</summary>
              <div className="grilla-campos">
                <div className="field"><label htmlFor="p-cod-t">Codificación</label><select id="p-cod-t" value={perfil.codificacion} onChange={cambiar('codificacion')}><option value="auto">Detectar sola</option><option value="utf-8">UTF-8</option><option value="iso-8859-1">Excel de Windows (Latin-1)</option></select></div>
                <div className="field"><label htmlFor="p-sep">Separador de columnas</label><select id="p-sep" value={perfil.separador} onChange={cambiar('separador')}><option value="auto">Detectar solo</option><option value=";">Punto y coma ( ; )</option><option value=",">Coma ( , )</option><option value={'\t'}>Tabulación</option></select></div>
              </div>
              <p className="sub">Si cambiás esto, volvé a elegir el archivo para ver cómo queda.</p>
            </details>
            <div className="form-actions"><button className="btn btn-primary" type="submit" disabled={ocupado}>Guardar y ver qué cambia</button></div>
          </form>
        </section>
      )}

      {vista && (
        <section className="card" aria-labelledby="t-paso3">
          <h2 id="t-paso3">{editando ? '3' : '2'}. Revisá antes de cargar</h2>
          <p className="sub">Todavía no se cargó nada. Lista de {vista.proveedor}, {t.filas} filas.</p>
          <ul className="resumen-carga">
            <li><strong>{t.nuevos}</strong> artículos nuevos</li>
            <li><strong>{t.cambios}</strong> precios que cambian</li>
            <li><strong>{t.sin_cambio}</strong> sin cambios</li>
            <li className={t.errores ? 'con-error' : undefined}><strong>{t.errores}</strong> con problemas (no se cargan)</li>
          </ul>
          {t.sospechosos > 0 && <p className="alerta" role="alert">Hay {t.sospechosos} {t.sospechosos === 1 ? 'precio que cambia' : 'precios que cambian'} 40 % o más. Revisá que la columna del precio sea la correcta, o que no falte un cero.</p>}

          {vista.cambios.length > 0 && <>
            <h3>Precios que cambian{t.cambios > vista.cambios.length ? ` (los ${vista.cambios.length} de mayor variación)` : ''}</h3>
            <TablaDatos porPagina={15} clave={(c) => c.codigo} filas={vista.cambios} columnas={[
              { titulo: 'Código', ver: (c) => <code>{c.codigo}</code> },
              { titulo: 'Artículo', ver: (c) => c.nombre },
              { titulo: 'Antes', num: true, ver: (c) => pesos(c.anterior) },
              { titulo: 'Ahora', num: true, ver: (c) => pesos(c.precio) },
              { titulo: 'Cambio', ver: (c) => <Etiqueta tipo={c.sospechoso ? 'warn' : c.pct > 0 ? 'bad' : 'ok'}>{variacion(c.pct)}</Etiqueta> },
            ]} />
          </>}
          {vista.nuevos.length > 0 && <>
            <h3>Artículos nuevos{t.nuevos > vista.nuevos.length ? ` (primeros ${vista.nuevos.length})` : ''}</h3>
            <p className="sub">Entran con stock 0 y sin stock mínimo, hasta que los cuentes.</p>
            <TablaDatos porPagina={15} clave={(c) => c.codigo} filas={vista.nuevos} columnas={[
              { titulo: 'Código', ver: (c) => <code>{c.codigo}</code> },
              { titulo: 'Artículo', ver: (c) => <>{c.nombre} {c.nombreCortado && <Etiqueta tipo="warn">nombre recortado</Etiqueta>}</> },
              { titulo: 'Precio', num: true, ver: (c) => pesos(c.precio) },
            ]} />
          </>}
          {vista.errores.length > 0 && <>
            <h3>Filas con problemas{t.errores > vista.errores.length ? ` (primeras ${vista.errores.length})` : ''}</h3>
            <p className="sub">Estas filas no se cargan. El número es la fila en el Excel.</p>
            <TablaDatos porPagina={10} clave={(e) => e.fila} filas={vista.errores} columnas={[
              { titulo: 'Fila', num: true, ver: (e) => e.fila },
              { titulo: 'Motivo', ver: (e) => e.motivo },
              { titulo: 'Contenido', ver: (e) => <small>{e.texto}</small> },
            ]} />
          </>}

          {falla && <MensajeError mensaje={falla} />}
          {t.nuevos + t.cambios === 0
            ? <p className="sub">No hay nada para cargar: la lista no trae artículos nuevos ni cambios de precio.</p>
            : <div className="form-actions">
                {t.sospechosos > 0 && <label className="check"><input type="checkbox" checked={revise} onChange={(e) => setRevise(e.target.checked)} /> Revisé los precios que cambian mucho</label>}
                <button className="btn btn-primary" type="button" disabled={ocupado || (t.sospechosos > 0 && !revise)} onClick={aplicar}>Cargar {t.nuevos + t.cambios} cambios</button>
                <button className="btn" type="button" onClick={reiniciar}>Cancelar</button>
              </div>}
        </section>
      )}

      {hecho && <p className="alerta" role="status">Listo: {hecho.nuevos} artículos nuevos y {hecho.actualizados} precios actualizados. Si algo salió mal, lo podés deshacer desde el historial de abajo.</p>}

      <section className="card" aria-labelledby="t-hist">
        <h2 id="t-hist">Listas cargadas</h2>
        {historial.length === 0 ? <p className="sub">Todavía no se cargó ninguna lista.</p> : (
          <TablaDatos porPagina={10} clave={(h) => h.id} filas={historial} columnas={[
            { titulo: 'Fecha', ver: (h) => fechaHora(h.fecha) },
            { titulo: 'Proveedor', ver: (h) => h.proveedor },
            { titulo: 'Archivo', ver: (h) => h.archivo || '—' },
            { titulo: 'Nuevos', num: true, ver: (h) => h.nuevos },
            { titulo: 'Precios', num: true, ver: (h) => h.actualizados },
            { titulo: 'Acciones', ver: (h) => h.deshecha ? <Etiqueta tipo="warn">Deshecha</Etiqueta> : <button className="btn btn-chico" type="button" onClick={() => setADeshacer(h)}>Deshacer</button> },
          ]} />)}
      </section>

      {aDeshacer && (
        <Confirmar titulo="Deshacer la carga" textoAceptar="Deshacer" alAceptar={deshacer} alCancelar={() => setADeshacer(null)}>
          <p>Se va a deshacer la lista de <strong>{aDeshacer.proveedor}</strong> del {fechaHora(aDeshacer.fecha)}: {aDeshacer.nuevos} artículos nuevos y {aDeshacer.actualizados} precios.</p>
          <p className="sub">Solo vuelven atrás los artículos que nadie modificó después (precio distinto o con stock cargado).</p>
        </Confirmar>
      )}
    </>
  )
}
