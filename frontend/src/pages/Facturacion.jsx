import { useState } from 'react'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import TarjetaKpi from '../components/TarjetaKpi.jsx'
import Buscador from '../components/Buscador.jsx'
import Filtros from '../components/Filtros.jsx'
import TablaDatos from '../components/TablaDatos.jsx'
import Etiqueta from '../components/Etiqueta.jsx'
import { pesos } from '../utils/formato.js'

const COLOR = { pagada: 'ok', pendiente: 'warn', anulada: 'bad' }

export default function Facturacion({ facturas, alNuevo }) {
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('Todas')
  const suma = (e) => pesos(facturas.filter((f) => f.estado === e).reduce((s, f) => s + f.total, 0))
  const q = busqueda.trim().toLowerCase()
  const visibles = facturas.filter((f) => (estado === 'Todas' || f.estado === estado.toLowerCase()) &&
    (f.cliente.toLowerCase().includes(q) || f.numero.includes(q)))
  const columnas = [
    { titulo: 'Número', num: true, ver: (f) => f.numero },
    { titulo: 'Cliente', orden: (f) => f.cliente, ver: (f) => <><strong>{f.cliente}</strong><br /><small className="sub">{f.items} ítems</small></> },
    { titulo: 'Fecha', orden: (f) => f.fecha, ver: (f) => f.fecha },
    { titulo: 'Total', num: true, orden: (f) => f.total, ver: (f) => pesos(f.total) },
    { titulo: 'Estado', ver: (f) => <Etiqueta tipo={COLOR[f.estado]}>{f.estado}</Etiqueta> },
  ]
  return (
    <>
      <EncabezadoPagina titulo="Facturación" subtitulo={facturas.length + ' comprobantes · agosto 2026'} boton="+ Nueva factura" alClick={alNuevo} />
      <section className="grid-kpi" aria-label="Totales">
        <TarjetaKpi icono="cierre" titulo="Cobrado" valor={suma('pagada')} color="teal" detalle="Facturas pagadas" />
        <TarjetaKpi icono="facturacion" titulo="Pendiente" valor={suma('pendiente')} color="orange" detalle="Facturas por cobrar" />
        <TarjetaKpi icono="cerrar" titulo="Anulado" valor={suma('anulada')} color="red" detalle="Facturas anuladas" />
      </section>
      <section className="tools" aria-label="Búsqueda y filtros">
        <Buscador etiqueta="Buscar cliente o número" valor={busqueda} alCambiar={setBusqueda} />
        <Filtros etiqueta="Filtrar por estado" opciones={['Todas', 'Pagada', 'Pendiente', 'Anulada']} actual={estado} alElegir={setEstado} />
      </section>
      <section aria-label="Comprobantes">
        <TablaDatos columnas={columnas} filas={visibles} clave={(f) => f.numero} />
        {visibles.length === 0 && <p className="sub">No hay resultados. Probá con otro texto o filtro.</p>}
      </section>
    </>
  )
}
