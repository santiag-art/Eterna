import { useState } from 'react'
import { escribir, leer } from './guardado'

export default function Lista({ clave, titulo, ejemplo, conCheck }) {
  const [items, setItems] = useState(() => leer(clave, []))
  const [nuevo, setNuevo] = useState('')
  const [ver, setVer] = useState('Todos')
  const cambiar = (lista) => { setItems(lista); escribir(clave, lista) }

  function agregar(e) {
    e.preventDefault()
    if (!nuevo.trim()) return
    cambiar([...items, { id: Date.now(), texto: nuevo.trim(), hecho: false }])
    setNuevo('')
  }

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="font-bold">{titulo}</h2>
      <form className="flex gap-2" onSubmit={agregar}>
        <input className="campo" placeholder={ejemplo} value={nuevo} onChange={(e) => setNuevo(e.target.value)} />
        <button className="boton" aria-label="Agregar">+</button>
      </form>
      {conCheck && items.length > 0 && (() => {
        const hechos = items.filter((x) => x.hecho).length
        return (
          <>
            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: 'var(--brillo)' }} role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={hechos} aria-label="Progreso">
                <div className="h-full rounded-full bg-acento" style={{ width: `${(hechos / items.length) * 100}%`, transition: 'width .4s' }} />
              </div>
              <span className="text-xs font-bold">{hechos} de {items.length}</span>
            </div>
            <div className="flex gap-2" role="group" aria-label="Mostrar">
              {['Todos', 'Pendientes', 'Hechos'].map((n) => <button key={n} className="chip" aria-pressed={ver === n} onClick={() => setVer(n)}>{n}</button>)}
            </div>
          </>
        )
      })()}
      {conCheck && items.length > 0 && items.filter((x) => ver === 'Todos' || (ver === 'Hechos') === x.hecho).length === 0 && (
        <p className="text-center text-sm opacity-70">{ver === 'Hechos' ? 'Todavía no hay nada hecho. ¡Ya vendrá!' : '¡Todo hecho! ♡'}</p>
      )}
      {items.filter((x) => !conCheck || ver === 'Todos' || (ver === 'Hechos') === x.hecho).map((s) => (
        <div key={s.id} className="flex items-center gap-3">
          <label className="flex flex-1 items-center gap-3">
            {conCheck && (
              <input type="checkbox" className="size-5 accent-[#7b4bb7]" checked={s.hecho}
                onChange={() => cambiar(items.map((x) => (x.id === s.id ? { ...x, hecho: !x.hecho } : x)))} />
            )}
            <span className={s.hecho ? 'line-through opacity-50' : 'whitespace-pre-wrap'}>{s.texto}</span>
          </label>
          <button className="min-h-11 min-w-11 opacity-50" aria-label="Borrar"
            onClick={() => confirm('¿Borrar?') && cambiar(items.filter((x) => x.id !== s.id))}>✕</button>
        </div>
      ))}
    </section>
  )
}
