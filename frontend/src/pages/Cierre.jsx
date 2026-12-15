import { useState } from 'react'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import Filtros from '../components/Filtros.jsx'
import { pesos } from '../utils/formato.js'
import { resumenPorMedio, totalesDeCaja } from '../utils/cierre.js'

const APERTURA = 20000
const esperado = (c) => APERTURA + c.ventas - c.egresos
const conSigno = (n) => (n < 0 ? '-' : '') + pesos(Math.abs(n))

export default function Cierre({ cierres, ventas, alNuevo }) {
  const [periodo, setPeriodo] = useState('Hoy')

  // Cierre en vivo: se calcula con las ventas y devoluciones registradas
  const filas = resumenPorMedio(ventas, periodo)
  const t = totalesDeCaja(filas)
  const enVivo = [
    ['Total vendido (bruto)', pesos(t.bruto), 'teal'],
    ['Devoluciones', '-' + pesos(t.devoluciones), 'red'],
    ['Caja neta a rendir', pesos(t.neta), ''],
    ['Fiado (a cuenta)', pesos(t.fiado), 'purple'],
  ]
  const columnasMedio = [
    { titulo: 'Medio de pago', ver: (f) => f.medio },
    { titulo: 'Vendido', num: true, ver: (f) => pesos(f.vendido) },
    { titulo: 'Devuelto', num: true, clase: () => 'red', ver: (f) => '-' + pesos(f.devuelto) },
    { titulo: 'Neto', num: true, ver: (f) => pesos(f.neto) },
  ]

  // Historial de cierres anteriores (datos de ejemplo)
  const u = cierres[0]
  const ultimo = [
    ['Apertura', pesos(APERTURA), ''], ['Ventas', pesos(u.ventas), 'teal'], ['Egresos', pesos(u.egresos), 'red'],
    ['Cierre esperado', pesos(esperado(u)), ''], ['Diferencia', conSigno(u.dif), u.dif < 0 ? 'orange' : 'teal'],
  ]
  const columnas = [
    { titulo: 'Fecha', orden: (c) => c.fecha, ver: (c) => c.fecha },
    { titulo: 'Turno', ver: (c) => <Etiqueta tipo={c.turno === 'Mañana' ? 'ok' : 'warn'}>{c.turno}</Etiqueta> },
    { titulo: 'Empleado', ver: (c) => c.empleado },
    { titulo: 'Ventas', num: true, orden: (c) => c.ventas, clase: () => 'teal', ver: (c) => pesos(c.ventas) },
    { titulo: 'Egresos', num: true, orden: (c) => c.egresos, clase: () => 'red', ver: (c) => pesos(c.egresos) },
    { titulo: 'Cierre', num: true, ver: (c) => pesos(esperado(c)) },
    { titulo: 'Dif.', num: true, clase: (c) => (c.dif < 0 ? 'orange' : 'teal'), ver: (c) => conSigno(c.dif) },
  ]

  return (
    <>
      <EncabezadoPagina titulo="Cierre de Caja" subtitulo="Resumen de lo vendido, devuelto y cobrado" boton="+ Nuevo cierre" alClick={alNuevo} />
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
        <p className="sub">Las devoluciones restan el día en que se hacen. Las ventas anuladas no se cuentan. El fiado no entra en la caja porque se cobra después.</p>
      </section>
      <section className="card" aria-labelledby="t-ult">
        <div className="fila-sp"><h2 id="t-ult">Último cierre guardado (datos de ejemplo)</h2><span className="sub num">{u.fecha} · Turno {u.turno}</span></div>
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
