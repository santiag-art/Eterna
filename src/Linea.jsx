import { useState } from 'react'
import { INICIO } from './datos'
import { escribir, leer } from './guardado'

const mesDe = (f) => new Date(`${f}T12:00:00`).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1)
const dia = (f) => Number(f.slice(8, 10))
const portada = (r) => r.mini ?? r.fotos?.[0] ?? r.foto

// Todos los recuerdos en una línea vertical, agrupados por mes
export default function Linea({ lista, alAbrir }) {
  const [antiguoPrimero, setOrden] = useState(true)
  const [anio, setAnio] = useState('Todos')
  const [compacta, setCompactaEstado] = useState(() => leer('lineaCompacta', false) === true)
  const setCompacta = (v) => { setCompactaEstado(v); escribir('lineaCompacta', v) }
  const anios = [...new Set(lista.map((r) => r.fecha.slice(0, 4)))].sort()
  const filtrada = anio === 'Todos' ? lista : lista.filter((r) => r.fecha.startsWith(anio))

  const orden = [...filtrada].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id)
  if (!antiguoPrimero) orden.reverse()
  const grupos = []
  for (const r of orden) {
    const k = r.fecha.slice(0, 7)
    if (grupos.at(-1)?.k !== k) grupos.push({ k, nombre: mayus(mesDe(r.fecha)), items: [] })
    grupos.at(-1).items.push(r)
  }

  const inicio = (
    <li className="relative pb-6 pl-8">
      <span className="absolute top-1 -left-[9px] flex size-4 items-center justify-center rounded-full bg-acento text-[10px] text-white" aria-hidden="true">♥</span>
      <p className="font-bold text-acento">Aquí empezó todo ♡</p>
      <p className="text-xs opacity-70">{new Date(INICIO.anio, INICIO.mes - 1, INICIO.dia).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
    </li>
  )
  const cierre = (
    <li className="relative pl-8">
      <span className="absolute top-1 -left-[7px] size-3 rounded-full border-2 border-dashed border-[var(--acento)] bg-[var(--fondo)]" aria-hidden="true" />
      <p className="text-sm opacity-70">Y lo que falta por escribir juntos…</p>
    </li>
  )

  const meses = grupos.length
  const ids = orden
  return (
    <section className="flex flex-col gap-4">
      <div className="text-center">
        <h2 className="etiqueta">Línea del tiempo</h2>
        <p className="text-sm">{filtrada.length === 0 ? 'Todavía no hay recuerdos' : `${filtrada.length} ${filtrada.length === 1 ? 'recuerdo' : 'recuerdos'} en ${meses} ${meses === 1 ? 'mes' : 'meses'}`}</p>
      </div>
      {anios.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Año">
          {['Todos', ...anios].map((a) => <button key={a} className="chip" aria-pressed={anio === a} onClick={() => setAnio(a)}>{a}</button>)}
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <button className="chip" aria-pressed={!antiguoPrimero} onClick={() => setOrden((v) => !v)}>
          {antiguoPrimero ? '↓ Del primero al último' : '↑ Del último al primero'}
        </button>
        <button className="chip" aria-pressed={compacta} onClick={() => setCompacta(!compacta)}>{compacta ? 'Compacta ✓' : 'Compacta'}</button>
      </div>

      <ol className="ml-3 border-l-2 border-[var(--borde)]">
        {antiguoPrimero && inicio}
        {!antiguoPrimero && cierre}
        {grupos.map((g) => (
          <li key={g.k} className="relative pb-6 pl-8">
            <span className="absolute top-2 -left-[7px] size-3 rounded-full bg-acento" aria-hidden="true" />
            <h3 className="sticky top-0 z-[1] -ml-1 mb-2 inline-block rounded-full bg-[var(--brillo)] px-3 py-0.5 text-sm font-extrabold text-acento">
              {g.nombre} <span className="font-semibold opacity-70">· {g.items.length}</span>
            </h3>
            <ul className="flex flex-col gap-3">
              {g.items.map((r, i) => (
                <li key={r.id}>
                  {compacta ? (
                    <button className="flex min-h-11 w-full items-center gap-2 rounded-xl px-2 text-left" onClick={() => alAbrir(r, ids)} aria-label={`${r.titulo}, ${dia(r.fecha)} de ${mesDe(r.fecha)}`}>
                      <span className="w-14 shrink-0 text-xs font-bold text-acento">Día {dia(r.fecha)}</span>
                      <span className="min-w-0 flex-1 truncate font-bold">{r.fav && <span className="text-acento" aria-label="Favorito">♥ </span>}{r.titulo}</span>
                      {portada(r) && <span className="text-xs opacity-60" aria-hidden="true">📷</span>}
                    </button>
                  ) : (
                  <button className="tarjeta aparece flex w-full items-center gap-3 !p-3 text-left" style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
                    onClick={() => alAbrir(r, ids)} aria-label={`${r.titulo}, ${dia(r.fecha)} de ${mesDe(r.fecha)}`}>
                    {portada(r)
                      ? <img src={portada(r)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                      : <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[var(--brillo)] text-2xl text-acento">♡</span>}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-acento">Día {dia(r.fecha)}</span>
                      <span className="block truncate font-bold">{r.fav && <span className="text-acento" aria-label="Favorito">♥ </span>}{r.titulo}</span>
                      {r.nota && <span className="line-clamp-2 text-xs opacity-70">{r.nota}</span>}
                    </span>
                  </button>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
        {antiguoPrimero && cierre}
        {!antiguoPrimero && inicio}
      </ol>
    </section>
  )
}
