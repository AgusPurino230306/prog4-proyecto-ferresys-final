import Icono from '../components/Icono.jsx'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import { pesos } from '../utils/formato.js'

const plural = (n, palabra) => n + ' ' + palabra + (n === 1 ? '' : 's')

const TURNO = { Mañana: 'ok', Tarde: 'warn', Noche: 'pur' }

export default function Empleados({ empleados }) {
  const activos = empleados.filter((e) => e.activo)
  const columnas = [
    { titulo: 'Empleado', orden: (e) => e.nombre, ver: (e) => (
      <div className="persona">
        <span className={'avatar av' + (empleados.indexOf(e) % 5)}>{e.iniciales}</span>
        <div><strong>{e.nombre}</strong><small className="num"><Icono nombre="telefono" tam={14} />{e.tel}</small></div>
      </div>) },
    { titulo: 'Rol', ver: (e) => e.rol },
    { titulo: 'Turno', ver: (e) => <Etiqueta tipo={TURNO[e.turno]}>{e.turno}</Etiqueta> },
    { titulo: 'Ingreso', num: true, orden: (e) => e.ingreso, ver: (e) => e.ingreso },
    { titulo: 'Salario', num: true, orden: (e) => e.salario, ver: (e) => pesos(e.salario) },
    { titulo: 'Estado', ver: (e) => <Etiqueta tipo={e.activo ? 'ok' : 'bad'}>{e.activo ? 'Activo' : 'Inactivo'}</Etiqueta> },
  ]
  return (
    <>
      <EncabezadoPagina titulo="Empleados" subtitulo={`${plural(activos.length, 'activo')} · ${plural(empleados.length - activos.length, 'inactivo')} · solo consulta`} />
      <section aria-label="Listado de empleados"><TablaDatos columnas={columnas} filas={empleados} clave={(e) => e.nombre} /></section>
      <section className="card" aria-labelledby="t-nom">
        <h2 id="t-nom">Resumen de nómina</h2>
        <strong className="num teal" style={{ fontSize: '1.6rem' }}>{pesos(activos.reduce((s, e) => s + e.salario, 0))}</strong>
        <p className="sub">{activos.length} empleados activos</p>
      </section>
    </>
  )
}
