import { useState } from 'react'
import { SORPRESAS } from './datos'
import { escribir, leer } from './guardado'
import Carta from './Carta'

export const iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`

export default function Capsulas({ hoy }) {
  const [capsulas, setCapsulas] = useState(() => leer('capsulas', []))
  const [f, setF] = useState({ texto: '', abre: '' })
  const [abierta, setAbierta] = useState(null)
  const cambiar = (l) => { setCapsulas(l); escribir('capsulas', l) }

  function agregar(e) {
    e.preventDefault()
    cambiar([...capsulas, { ...f, titulo: 'Cápsula del tiempo', id: Date.now(), propia: true }])
    setF({ texto: '', abre: '' })
  }

  if (abierta) return <Carta titulo={abierta.titulo} texto={abierta.texto} alCerrar={() => setAbierta(null)} />

  return (
    <>
      {[...SORPRESAS, ...capsulas].map((c, i) => {
        const lista = iso(hoy) >= c.abre
        return (
          <div key={c.id ?? i} className="tarjeta flex items-center justify-between gap-2">
            <button className="flex-1 text-left" disabled={!lista} onClick={() => setAbierta(c)}>
              <span className="block font-bold">{lista ? '💌' : '🔒'} {c.propia ? 'Cápsula del tiempo' : 'Sorpresa'}</span>
              <span className="text-sm opacity-70">{lista ? 'Toca para abrir' : `Se abre el ${c.abre.split('-').reverse().join('/')}`}</span>
            </button>
            {c.propia && <button className="min-h-11 min-w-11" aria-label="Borrar" onClick={() => confirm('¿Borrar la cápsula?') && cambiar(capsulas.filter((x) => x.id !== c.id))}>✕</button>}
          </div>
        )
      })}
      <form className="tarjeta flex flex-col gap-2" onSubmit={agregar}>
        <h2 className="font-bold">Nueva cápsula</h2>
        <textarea className="campo" rows="3" required placeholder="Para leer en el futuro…" value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })} />
        <input className="campo" type="date" required aria-label="Fecha de apertura" min={iso(hoy)} value={f.abre} onChange={(e) => setF({ ...f, abre: e.target.value })} />
        <button className="boton">Sellar</button>
      </form>
    </>
  )
}
