import Icono from '../components/Icono.jsx'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import TarjetaKpi from '../components/TarjetaKpi.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import { pesos } from '../utils/formato.js'

const COLOR = { pendiente: 'warn', aprobado: 'ok', rechazado: 'bad' }

export default function Presupuestos({ presupuestos, alNuevo }) {
  const aprobados = presupuestos.filter((p) => p.estado === 'aprobado')
  const enEspera = presupuestos.filter((p) => p.estado === 'pendiente')
  const total = (lista) => pesos(lista.reduce((s, p) => s + p.total, 0))
  const columnas = [
    { titulo: 'Número', num: true, ver: (p) => p.numero },
    { titulo: 'Cliente', orden: (p) => p.cliente, ver: (p) => <strong>{p.cliente}</strong> },
    { titulo: 'Fecha', orden: (p) => p.fecha, ver: (p) => p.fecha },
    { titulo: 'Vence', clase: (p) => (p.estado === 'pendiente' ? 'red' : ''), ver: (p) => (p.estado === 'pendiente' ? <>{p.vence} <Icono nombre="alertas" tam={16} /></> : p.vence) },
    { titulo: 'Total', num: true, orden: (p) => p.total, ver: (p) => pesos(p.total) },
    { titulo: 'Estado', ver: (p) => <Etiqueta tipo={COLOR[p.estado]}>{p.estado}</Etiqueta> },
  ]
  return (
    <>
      <EncabezadoPagina titulo="Presupuestos" subtitulo={presupuestos.length + ' presupuestos · agosto 2026'} boton="+ Nuevo presupuesto" alClick={alNuevo} />
      <section className="grid-kpi" aria-label="Totales">
        <TarjetaKpi icono="presupuestos" titulo="Aprobados" valor={total(aprobados)} color="teal" detalle={aprobados.length + ' presupuestos'} />
        <TarjetaKpi icono="facturacion" titulo="En espera" valor={total(enEspera)} color="orange" detalle={enEspera.length + ' presupuestos'} />
        <TarjetaKpi icono="aumento" titulo="Tasa de conversión" valor={Math.round((aprobados.length / presupuestos.length) * 100) + '%'} color="purple" detalle={presupuestos.length + ' presupuestos'} />
      </section>
      <section aria-label="Listado de presupuestos"><TablaDatos columnas={columnas} filas={presupuestos} clave={(p) => p.numero} /></section>
    </>
  )
}
