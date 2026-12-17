import { useState } from 'react'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import Filtros from '../components/Filtros.jsx'
import CampoFormulario from '../components/CampoFormulario.jsx'
import { pesos, hoyISO } from '../utils/formato.js'
import { resumenPorMedio, totalesDeCaja, cobrosFiadoEnEfectivo, datosDelTurno } from '../utils/cierre.js'

const APERTURA = 20000
// Lo que tendría que haber en el cajón: apertura + efectivo que entró en el turno − gastos pagados con la caja.
// El efectivo que entró son las ventas en efectivo (menos devoluciones y anulaciones) más los pagos de fiado en efectivo.
// (En los cierres de ejemplo no se guardó el efectivo aparte, así que se usa el total de ventas.)
const esperado = (c) => APERTURA + (c.efectivo ?? c.ventas) - c.egresos
// Los montos pueden tener centavos: se redondea para que 0,1 + 0,2 no dé una "diferencia" de 0,0000001
const centavos = (n) => Math.round(n * 100) / 100
const TURNOS = ['Mañana', 'Tarde']

function validar(v, cierres) {
  const e = {}
  if (!v.empleado.trim()) e.empleado = 'Indicá quién cierra la caja.'
  const cerradosHoy = cierres.filter((c) => c.fecha === hoyISO()).map((c) => c.turno)
  if (TURNOS.every((x) => cerradosHoy.includes(x))) e.turno = 'Los dos turnos de hoy ya están cerrados.'
  else if (!v.turno) e.turno = 'Elegí el turno.'
  else if (cierres.some((c) => c.fecha === hoyISO() && c.turno === v.turno)) e.turno = 'El turno ' + v.turno.toLowerCase() + ' de hoy ya está cerrado.'
  if (v.egresos === '' || !(Number(v.egresos) >= 0)) e.egresos = 'Ingresá los gastos pagados con la caja (0 si no hubo).'
  if (v.contado === '' || !(Number(v.contado) >= 0)) e.contado = 'Ingresá el efectivo que contaste en el cajón.'
  return e
}
const conSigno = (n) => (n < 0 ? '-' : '') + pesos(Math.abs(n))

export default function Cierre({ cierres, ventas, movimientos = [], empleados = [], alCerrar, avisar }) {
  const [periodo, setPeriodo] = useState('Hoy')
  const [abierto, setAbierto] = useState(false)
  const [valores, setValores] = useState({ empleado: '', turno: '', egresos: '0', contado: '' })
  const [errores, setErrores] = useState({})
  const [foco, setFoco] = useState(null)

  // Cierre en vivo: se calcula con las ventas y devoluciones registradas
  const filas = resumenPorMedio(ventas, periodo)
  const t = totalesDeCaja(filas)
  const enVivo = [
    ['Total vendido (bruto)', pesos(t.bruto), 'teal'],
    ['Devoluciones', '-' + pesos(t.devoluciones), 'red'],
    ['Caja neta a rendir', pesos(t.neta), ''],
    ['Fiado (a cuenta)', pesos(t.fiado), 'purple'],
    ['Cobros de fiado en efectivo (hoy)', pesos(cobrosFiadoEnEfectivo(movimientos)), 'teal'],
  ]
  const columnasMedio = [
    { titulo: 'Medio de pago', ver: (f) => f.medio },
    { titulo: 'Vendido', num: true, ver: (f) => pesos(f.vendido) },
    { titulo: 'Devuelto', num: true, clase: (f) => (f.devuelto ? 'red' : ''), ver: (f) => (f.devuelto ? '-' + pesos(f.devuelto) : pesos(0)) },
    { titulo: 'Neto', num: true, ver: (f) => pesos(f.neto) },
  ]

  // Cierre del turno: el efectivo que entró desde el último cierre de hoy, comparado con lo que se contó en el cajón
  const turno = datosDelTurno(ventas, movimientos, cierres)
  const nuevo = {
    fecha: hoyISO(), turno: valores.turno, empleado: valores.empleado.trim(), ventas: turno.ventas,
    efectivoVentas: turno.efectivoVentas, cobrosFiado: turno.cobrosFiado, efectivo: turno.efectivoVentas + turno.cobrosFiado,
    egresos: Number(valores.egresos) || 0,
  }
  const difNueva = valores.contado === '' ? null : centavos(Number(valores.contado) - esperado(nuevo))
  const cambiar = (e) => {
    const v = { ...valores, [e.target.name]: e.target.value }
    setValores(v)
    if (errores[e.target.name]) setErrores({ ...errores, [e.target.name]: validar(v, cierres)[e.target.name] })
  }
  function cerrarCaja(e) {
    e.preventDefault()
    const encontrados = validar(valores, cierres)
    setErrores(encontrados)
    const primero = Object.keys(encontrados)[0]
    if (primero) { setFoco({ campo: primero }); return }
    alCerrar({ ...nuevo, contado: Number(valores.contado), dif: difNueva })
    avisar(difNueva === 0 ? 'Caja cerrada: el efectivo coincide.' : `Caja cerrada con una diferencia de ${conSigno(difNueva)}.`)
    setAbierto(false); setValores({ ...valores, contado: '', egresos: '0' })
  }

  // Historial de cierres (los hechos acá primero, después los de ejemplo)
  const u = cierres[0]
  const ultimo = [
    ['Apertura', pesos(APERTURA), ''], [u.efectivo === undefined ? 'Ventas' : 'Efectivo que entró', conSigno(u.efectivo ?? u.ventas), 'teal'], ['Egresos', pesos(u.egresos), 'red'],
    ['Cierre esperado', pesos(esperado(u)), ''], ['Diferencia', conSigno(u.dif), u.dif < 0 ? 'orange' : 'teal'],
  ]
  const columnas = [
    { titulo: 'Fecha', orden: (c) => c.fecha, ver: (c) => c.fecha },
    { titulo: 'Turno', ver: (c) => <Etiqueta tipo={c.turno === 'Mañana' ? 'ok' : 'warn'}>{c.turno}</Etiqueta> },
    { titulo: 'Empleado', ver: (c) => c.empleado },
    { titulo: 'Ventas', num: true, orden: (c) => c.ventas, clase: () => 'teal', ver: (c) => conSigno(c.ventas) },
    { titulo: 'Egresos', num: true, orden: (c) => c.egresos, clase: () => 'red', ver: (c) => pesos(c.egresos) },
    { titulo: 'Cierre', num: true, ver: (c) => conSigno(esperado(c)) },
    { titulo: 'Dif.', num: true, clase: (c) => (c.dif < 0 ? 'orange' : 'teal'), ver: (c) => conSigno(c.dif) },
  ]

  return (
    <>
      <EncabezadoPagina titulo="Cierre de Caja" subtitulo="Resumen de lo vendido, devuelto y cobrado" boton={abierto ? null : 'Cerrar la caja'}
        alClick={() => {
          // Se propone el primer turno de hoy que todavía no se cerró (a la tarde, el de la tarde)
          const libres = TURNOS.filter((x) => !turno.turnosAnteriores.includes(x))
          const sugerido = libres.length === 2 ? (new Date().getHours() < 14 ? 'Mañana' : 'Tarde') : (libres[0] ?? '')
          setValores((v) => ({ ...v, turno: sugerido })); setAbierto(true); setFoco({ campo: 'empleado' })
        }} />
      {abierto && (
        <section className="card" aria-labelledby="t-cerrar">
          <h2 id="t-cerrar">Cerrar la caja de hoy</h2>
          <p className="sub">Contá los billetes del cajón. El sistema calcula cuánto tendría que haber:
            apertura {pesos(APERTURA)} + ventas en efectivo, menos devoluciones y anulaciones ({conSigno(nuevo.efectivoVentas)}) + pagos de fiado en efectivo ({pesos(nuevo.cobrosFiado)}) − gastos.</p>
          {turno.turnosAnteriores.length > 0 && <p className="sub">Hoy ya se cerró el turno {turno.turnosAnteriores.join(' y ').toLowerCase()}: se cuenta solo lo que entró después.</p>}
          <form className="form-lista" onSubmit={cerrarCaja} noValidate>
            <div className="grilla-campos">
              {empleados.length
                ? <CampoFormulario id="empleado" etiqueta="Quién cierra" tipo="select" opciones={empleados} valor={valores.empleado} error={errores.empleado} alCambiar={cambiar} foco={foco} />
                : <CampoFormulario id="empleado" etiqueta="Quién cierra" valor={valores.empleado} error={errores.empleado} alCambiar={cambiar} foco={foco} />}
              <CampoFormulario id="turno" etiqueta="Turno" tipo="select" opciones={TURNOS} valor={valores.turno} error={errores.turno} alCambiar={cambiar} foco={foco} />
              <CampoFormulario id="egresos" etiqueta="Gastos pagados con la caja ($)" tipo="number" min="0" step="0.01" valor={valores.egresos} error={errores.egresos} alCambiar={cambiar} foco={foco} />
              <CampoFormulario id="contado" etiqueta="Efectivo contado en el cajón ($)" tipo="number" min="0" step="0.01" valor={valores.contado} error={errores.contado} alCambiar={cambiar} foco={foco} />
            </div>
            <div className="grid-5">
              <div className="mini"><small className="sub">Debería haber</small><strong>{pesos(esperado(nuevo))}</strong></div>
              <div className="mini"><small className="sub">Diferencia</small><strong className={difNueva === null ? '' : difNueva < 0 ? 'orange' : 'teal'} aria-live="polite">{difNueva === null ? '—' : conSigno(difNueva)}</strong></div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit">Guardar cierre</button>
              <button className="btn" type="button" onClick={() => { setAbierto(false); setErrores({}) }}>Cancelar</button>
            </div>
          </form>
        </section>
      )}
      <section className="card" aria-labelledby="t-vivo">
        <div className="fila-sp">
          <h2 id="t-vivo">Cierre en vivo</h2>
          <Filtros etiqueta="Período" opciones={['Hoy', 'Todas']} actual={periodo} alElegir={setPeriodo} />
        </div>
        <div className="grid-5">
          {enVivo.map(([titulo, valor, color]) => (
            <div className="mini" key={titulo}><small className="sub">{titulo}</small><strong className={color}>{valor}</strong></div>
          ))}
        </div>
        <TablaDatos columnas={columnasMedio} filas={filas} clave={(f) => f.medio} />
        <p className="sub">Las devoluciones y las anulaciones restan el día en que se hacen (si se anula hoy una venta de ayer, la plata sale hoy del cajón). El fiado no entra en la caja cuando se vende: entra cuando el cliente paga.</p>
      </section>
      <section className="card" aria-labelledby="t-ult">
        <div className="fila-sp"><h2 id="t-ult">Último cierre guardado</h2><span className="sub num">{u.fecha} · Turno {u.turno}</span></div>
        <div className="grid-5">
          {ultimo.map(([titulo, valor, color]) => (
            <div className="mini" key={titulo}><small className="sub">{titulo}</small><strong className={color}>{valor}</strong></div>
          ))}
        </div>
      </section>
      <section aria-label="Historial de cierres"><TablaDatos columnas={columnas} filas={cierres} clave={(c) => c.fecha + c.turno} /></section>
    </>
  )
}
