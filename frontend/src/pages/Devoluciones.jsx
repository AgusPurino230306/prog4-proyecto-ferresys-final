import { useState } from 'react'
import EncabezadoPagina from '../components/EncabezadoPagina.jsx'
import Buscador from '../components/Buscador.jsx'
import TarjetaVenta from '../components/TarjetaVenta.jsx'
import Ticket from '../components/Ticket.jsx'

export default function Devoluciones({ ventas, alDevolver, alAnular, avisar }) {
  const [busqueda, setBusqueda] = useState('')
  const [ticket, setTicket] = useState(null)
  const q = busqueda.trim().toLowerCase()
  const visibles = [...ventas].reverse().filter((v) => v.id.toLowerCase().includes(q) || v.cliente.toLowerCase().includes(q))

  return (
    <>
      <EncabezadoPagina titulo="Anulaciones y devoluciones" subtitulo={ventas.length + ' ventas registradas'} />
      <section className="tools" aria-label="Búsqueda">
        <Buscador etiqueta="Buscar por número de ticket o cliente" valor={busqueda} alCambiar={setBusqueda} />
      </section>
      <section className="grid-3" style={{ gridTemplateColumns: '1fr' }} aria-label="Ventas registradas">
        {visibles.map((v) => (
          <TarjetaVenta key={v.id} venta={v} avisar={avisar} alReimprimir={() => setTicket(v)}
            alDevolver={alDevolver} alAnular={alAnular} />
        ))}
      </section>
      {visibles.length === 0 && <p className="sub">Todavía no hay ventas registradas. Hacé una venta en el Punto de venta y va a aparecer acá.</p>}
      {ticket && <Ticket venta={ticket} alCerrar={() => setTicket(null)} />}
    </>
  )
}
