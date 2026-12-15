import Icono from './Icono.jsx'
import { useEffect, useRef } from 'react'
import { pesos } from '../utils/formato.js'

// Ticket de venta en un <dialog> nativo. El botón imprime solo el ticket (ver @media print).
export default function Ticket({ venta, alCerrar }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  const sub = venta.items.reduce((s, i) => s + i.cant * i.precio, 0)
  return (
    <dialog id="ticket" ref={ref} aria-labelledby="ticket-tit" onClose={alCerrar}>
      <div id="ticket-contenido">
        <h2 id="ticket-tit" className="tk-centro">FerreSys</h2>
        <p className="tk-centro">Gestión ferretera</p>
        <p className="tk-centro">Ticket {venta.id}</p>
        <p className="tk-centro">{venta.fecha}</p>
        <div className="tk-sep" />
        {venta.items.map((i) => (
          <div className="tk-lin" key={i.codigo}><span>{i.cant} × {i.nombre}</span><span>{pesos(i.cant * i.precio)}</span></div>
        ))}
        <div className="tk-sep" />
        {venta.descuento > 0 && (
          <>
            <div className="tk-lin"><span>Subtotal</span><span>{pesos(sub)}</span></div>
            <div className="tk-lin"><span>Descuento {venta.descuento}%</span><span>-{pesos(sub - venta.total)}</span></div>
          </>
        )}
        <div className="tk-lin tk-total"><span>TOTAL</span><span>{pesos(venta.total)}</span></div>
        <div className="tk-lin"><span>Pago</span><span>{venta.pago}</span></div>
        <div className="tk-lin"><span>Cliente</span><span>{venta.cliente}</span></div>
        {venta.estado === 'anulada' && <p className="tk-centro">*** VENTA ANULADA ***</p>}
        <div className="tk-sep" />
        <p className="tk-centro">¡Gracias por su compra!</p>
      </div>
      <div className="ticket-botones">
        <button className="btn btn-primary" type="button" onClick={() => window.print()}><Icono nombre="imprimir" />Imprimir ticket</button>
        <button className="btn" type="button" onClick={() => ref.current.close()}>Cerrar</button>
      </div>
    </dialog>
  )
}
