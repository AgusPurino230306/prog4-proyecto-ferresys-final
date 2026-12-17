import { useState } from 'react'
import Icono from '../components/Icono.jsx'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import BarraProgreso from '../components/BarraProgreso.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import CampoFormulario from '../components/CampoFormulario.jsx'
import { pesos, hoyISO } from '../utils/formato.js'

const VACIO = { cliente: '', tel: '', monto: '', nota: '', medio: 'Efectivo' }
// Cómo puede pagar un cliente su deuda (lo que se paga en efectivo entra al cajón y lo cuenta el cierre de caja)
const MEDIOS_PAGO = ['Efectivo', 'Tarjeta débito', 'Tarjeta crédito', 'Transferencia']

// Devuelve { campo: mensaje } con los problemas del formulario (vacío si está todo bien)
function validar(v, tipo, deudaActual) {
  const e = {}
  const monto = Number(v.monto)
  if (v.cliente.trim().length < 3) e.cliente = 'Escribí el nombre del cliente (mínimo 3 letras).'
  if (v.tel.trim() && !/^[\d\s()+-]{6,20}$/.test(v.tel.trim())) e.tel = 'El teléfono lleva solo números, espacios o guiones.'
  if (v.monto === '' || !(monto > 0)) e.monto = 'Ingresá un monto mayor a 0.'
  else if (tipo === 'pago' && monto > deudaActual) e.monto = 'El pago no puede superar la deuda (' + pesos(deudaActual) + ').'
  if (tipo === 'pago' && !MEDIOS_PAGO.includes(v.medio)) e.medio = 'Elegí cómo paga.'
  return e
}

// Libreta de fiados: clientes con deuda, alta de deuda y registro de pagos.
// Cada operación es un "movimiento" (+ deuda, − pago) que App guarda en el navegador.
export default function Fiados({ fiados, alMovimiento, avisar }) {
  const [form, setForm] = useState(null)        // null | { tipo: 'deuda' } | { tipo: 'pago', cliente }
  const [valores, setValores] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [foco, setFoco] = useState(null)
  const total = fiados.reduce((s, f) => s + f.deuda, 0)

  // Al abrir el formulario, el foco va al primer campo (y la pantalla se desplaza hasta él)
  const abrir = (tipo, cliente = '') => { setForm({ tipo, cliente }); setValores({ ...VACIO, cliente }); setErrores({}); setFoco({ campo: tipo === 'pago' ? 'monto' : 'cliente' }) }
  const cerrar = () => { setForm(null); setErrores({}) }
  const existente = fiados.find((f) => f.cliente.toLowerCase() === valores.cliente.trim().toLowerCase())
  const cambiar = (e) => {
    const v = { ...valores, [e.target.name]: e.target.value }
    setValores(v)
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: validar(v, form.tipo, existente?.deuda ?? 0)[e.target.name] })
  }

  function guardar(e) {
    e.preventDefault()
    const encontrados = validar(valores, form.tipo, existente?.deuda ?? 0)
    setErrores(encontrados)
    const primero = Object.keys(encontrados)[0]
    if (primero) { setFoco({ campo: primero }); return }
    const monto = Number(valores.monto)
    const cliente = existente?.cliente ?? valores.cliente.trim()
    alMovimiento(form.tipo === 'pago'
      ? { cliente, monto: -monto, dia: hoyISO(), medio: valores.medio }
      : { cliente, monto, dia: hoyISO(), tel: valores.tel.trim(), nota: valores.nota.trim() })
    avisar(form.tipo === 'pago'
      ? `Pago de ${pesos(monto)} (${valores.medio.toLowerCase()}) registrado. ${cliente} debe ${pesos((existente?.deuda ?? 0) - monto)}.`
      : `Se anotaron ${pesos(monto)} en la cuenta de ${cliente}.`)
    cerrar()
  }

  return (
    <>
      <EncabezadoPagina titulo="Libreta de Fiados" subtitulo={fiados.length + ' clientes con deuda · Total: ' + pesos(total)}
        boton="+ Nueva deuda" alClick={() => abrir('deuda')} />

      {form && (
        <section className="card" aria-labelledby="t-mov">
          <h2 id="t-mov">{form.tipo === 'pago' ? 'Registrar pago de ' + form.cliente : 'Anotar una deuda'}</h2>
          {form.tipo === 'pago' && <p className="sub">Debe {pesos(existente?.deuda ?? 0)}. Si paga todo, sale de la libreta.</p>}
          <form onSubmit={guardar} noValidate>
            <div className="grilla-campos">
              {form.tipo === 'deuda' && <>
                <CampoFormulario id="cliente" etiqueta="Cliente" valor={valores.cliente} error={errores.cliente} alCambiar={cambiar} foco={foco}
                  list="clientes-fiado" autoComplete="off" placeholder="Nombre y apellido" />
                <datalist id="clientes-fiado">{fiados.map((f) => <option key={f.cliente} value={f.cliente} />)}</datalist>
                {!existente && <CampoFormulario id="tel" etiqueta="Teléfono (opcional)" tipo="tel" valor={valores.tel} error={errores.tel} alCambiar={cambiar} foco={foco} placeholder="11-2233-4455" />}
              </>}
              <CampoFormulario id="monto" etiqueta={form.tipo === 'pago' ? 'Monto que paga ($)' : 'Monto de la deuda ($)'} tipo="number" min="0" step="0.01"
                valor={valores.monto} error={errores.monto} alCambiar={cambiar} foco={foco} />
              {form.tipo === 'pago' && <CampoFormulario id="medio" etiqueta="Cómo paga" tipo="select" opciones={MEDIOS_PAGO} valor={valores.medio} error={errores.medio} alCambiar={cambiar} foco={foco} />}
              {form.tipo === 'deuda' && <CampoFormulario id="nota" etiqueta="Nota (opcional)" valor={valores.nota} alCambiar={cambiar} placeholder="Ej.: paga los viernes" maxLength={80} />}
            </div>
            {form.tipo === 'deuda' && existente && <p className="sub">Ya tiene una cuenta: se suma a lo que debe ({pesos(existente.deuda)}).</p>}
            <div className="form-actions">
              <button className="btn btn-primary" type="submit">{form.tipo === 'pago' ? 'Registrar pago' : 'Anotar deuda'}</button>
              <button className="btn" type="button" onClick={cerrar}>Cancelar</button>
              {form.tipo === 'pago' && existente && <button className="btn" type="button" onClick={() => setValores({ ...valores, monto: String(existente.deuda) })}>Paga todo</button>}
            </div>
          </form>
        </section>
      )}

      {fiados.length === 0
        ? <p className="card sub">No hay clientes con deuda. Las ventas cobradas "a cuenta" en el punto de venta aparecen acá.</p>
        : (
          <section className="grid-3" aria-label="Clientes con deuda">
            {fiados.map((f) => {
              const color = f.deuda >= 25000 ? 'red' : f.deuda >= 10000 ? 'orange' : 'purple'
              return (
                <article className="card item-alerta" key={f.cliente}>
                  <div className="fila-sp">
                    <div><strong>{f.cliente}</strong><br /><small className="sub"><Icono nombre="telefono" tam={14} />{f.tel}</small></div>
                    <strong className={'num ' + color}>{pesos(f.deuda)}</strong>
                  </div>
                  <BarraProgreso pct={(f.deuda / 35000) * 100} color={color} />
                  <div className="fila-sp">
                    <small className="sub">Última compra: {f.compra}</small>
                    <Etiqueta tipo="pur">{f.cuotas} {f.cuotas === 1 ? 'cuota' : 'cuotas'}</Etiqueta>
                  </div>
                  {f.nota && <small className="sub"><Icono nombre="nota" tam={14} />{f.nota}</small>}
                  <button className="btn btn-chico" type="button" onClick={() => abrir('pago', f.cliente)} aria-label={'Registrar pago de ' + f.cliente}>Registrar pago</button>
                </article>
              )
            })}
          </section>
        )}
    </>
  )
}
