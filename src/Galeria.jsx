import { useRef, useState } from 'react'
import { escribir, leer } from './guardado'
import { miniDe } from './recuerdos'

// De lo más pequeño (todo el tiempo de un vistazo) a lo más grande (una polaroid por recuerdo)
const NIVELES = ['Años', 'Meses', 'Mosaico', 'Polaroid']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const nombreMes = (k) => `${MESES[Number(k.slice(5, 7)) - 1]} de ${k.slice(0, 4)}`
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1)
const portada = (r) => miniDe(r)
const nFotos = (r) => r.fotos?.length ?? (r.foto ? 1 : 0)
const sinTildes = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const bonita = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`

function agrupar(lista, clave) {
  const g = []
  for (const r of lista) {
    const k = clave(r)
    if (g.at(-1)?.k !== k) g.push({ k, items: [] })
    g.at(-1).items.push(r)
  }
  return g
}

function Foto({ r, className }) {
  const p = portada(r)
  return p
    ? <img src={p} alt="" loading="lazy" decoding="async" draggable="false" className={className} />
    : <span className={`flex items-center justify-center bg-[#f5effd] text-[#7b4bb7] ${className}`} aria-hidden="true">♡</span>
}

// Tarjeta grande de un año o de un mes, con la foto de portada
function Portada({ titulo, detalle, rep, alTocar }) {
  return (
    <button className="aparece relative overflow-hidden rounded-2xl text-left text-white shadow-md" onClick={alTocar} aria-label={`${titulo}, ${detalle}`}>
      <Foto r={rep} className="aspect-square w-full object-cover text-5xl" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
        <span className="block text-xl leading-tight font-extrabold">{titulo}</span>
        <span className="block text-xs opacity-90">{detalle}</span>
      </span>
    </button>
  )
}

export default function Galeria({ lista, alAbrir }) {
  const [nivel, setNivelEstado] = useState(() => { const n = leer('galeriaNivel', 'Polaroid'); return NIVELES.includes(n) ? n : 'Polaroid' })
  const [q, setQ] = useState('')
  const [anio, setAnio] = useState(null)
  const [mes, setMes] = useState(null)
  const [soloFav, setSoloFav] = useState(false)
  const dedos = useRef(new Map())
  const gesto = useRef({ base: 0, hecho: false })

  const setNivel = (n) => { setNivelEstado(n); escribir('galeriaNivel', n) }

  // Búsqueda y filtros (año o mes que se tocó)
  const buscado = sinTildes(q.trim())
  const visibles = lista.filter((r) =>
    (!soloFav || r.fav) && (!anio || r.fecha.startsWith(anio)) && (!mes || r.fecha.startsWith(mes)) &&
    (!buscado || sinTildes(`${r.titulo} ${r.nota} ${r.lugar?.nombre ?? ''}`).includes(buscado)))
  const nFav = lista.filter((r) => r.fav).length
  const fotosTotal = visibles.reduce((s, r) => s + nFotos(r), 0)

  const abrir = (r) => alAbrir(r, visibles)
  const limpiar = () => { setAnio(null); setMes(null) }

  // Pellizcar: dedos juntos = más pequeño, dedos separados = más grande (un paso por gesto)
  const distancia = () => { const [a, b] = [...dedos.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y) }
  const bajar = (e) => {
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dedos.current.size === 2) gesto.current = { base: distancia(), hecho: false }
  }
  const mover = (e) => {
    if (!dedos.current.has(e.pointerId)) return
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dedos.current.size !== 2 || gesto.current.hecho || !gesto.current.base) return
    const razon = distancia() / gesto.current.base
    const i = NIVELES.indexOf(nivel)
    if (razon < 0.72 && i > 0) { gesto.current.hecho = true; setNivel(NIVELES[i - 1]) }
    else if (razon > 1.4 && i < NIVELES.length - 1) { gesto.current.hecho = true; setNivel(NIVELES[i + 1]) }
  }
  const soltar = (e) => { dedos.current.delete(e.pointerId); if (dedos.current.size < 2) gesto.current = { base: 0, hecho: false } }

  const filtro = mes ? mayus(nombreMes(mes)) : anio
  let cuerpo
  if (visibles.length === 0) {
    cuerpo = <p className="py-6 text-center opacity-70">{lista.length === 0 ? 'Aquí empieza a escribirse su historia.' : 'No hay recuerdos con eso. Prueba otra palabra o quita el filtro.'}</p>
  } else if (nivel === 'Años') {
    cuerpo = (
      <div className="grid grid-cols-2 gap-3">
        {agrupar(visibles, (r) => r.fecha.slice(0, 4)).map((g) => (
          <Portada key={g.k} titulo={g.k} rep={g.items.find((r) => portada(r)) ?? g.items[0]}
            detalle={`${plural(g.items.length, 'recuerdo', 'recuerdos')} · ${plural(g.items.reduce((s, r) => s + nFotos(r), 0), 'foto', 'fotos')}`}
            alTocar={() => { setAnio(g.k); setMes(null); setNivel('Meses') }} />
        ))}
      </div>
    )
  } else if (nivel === 'Meses') {
    cuerpo = (
      <div className="grid grid-cols-2 gap-3">
        {agrupar(visibles, (r) => r.fecha.slice(0, 7)).map((g) => (
          <Portada key={g.k} titulo={mayus(nombreMes(g.k))} rep={g.items.find((r) => portada(r)) ?? g.items[0]}
            detalle={plural(g.items.length, 'recuerdo', 'recuerdos')}
            alTocar={() => { setAnio(null); setMes(g.k); setNivel('Mosaico') }} />
        ))}
      </div>
    )
  } else {
    cuerpo = agrupar(visibles, (r) => r.fecha.slice(0, 7)).map((g) => (
      <section key={g.k} className="pb-3">
        <h3 className="sticky top-0 z-[1] mb-2 inline-block rounded-full bg-[var(--brillo)] px-3 py-0.5 text-sm font-extrabold text-acento">
          {mayus(nombreMes(g.k))} <span className="font-semibold opacity-70">· {g.items.length}</span>
        </h3>
        {nivel === 'Mosaico' ? (
          <div className="grid grid-cols-4 gap-1">
            {g.items.map((r) => (
              <button key={r.id} className="relative overflow-hidden rounded-lg" onClick={() => abrir(r)} aria-label={`${r.titulo}, ${bonita(r.fecha)}`}>
                <Foto r={r} className="aspect-square w-full object-cover text-2xl" />
                {nFotos(r) > 1 && <span className="absolute right-1 bottom-1 rounded-full bg-black/55 px-1.5 text-[10px] font-bold text-white">{nFotos(r)}</span>}
                {r.fav && <span className="absolute top-1 left-1 text-sm text-white drop-shadow" aria-hidden="true">♥</span>}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 pt-3">
            {g.items.map((r, i) => (
              <button key={r.id} className="polaroid aparece text-left" style={{ transform: `rotate(${[-2.5, 1.8, -1.2, 2.6][i % 4]}deg)`, animationDelay: `${Math.min(i, 8) * 60}ms` }} onClick={() => abrir(r)}>
                <Foto r={r} className="aspect-square w-full object-cover text-4xl" />
                {nFotos(r) > 1 && <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2 text-xs font-bold text-white">{nFotos(r)} fotos</span>}
                {r.fav && <span className="absolute top-3 left-3 text-lg text-white drop-shadow" aria-hidden="true">♥</span>}
                <span className="mt-2 block truncate text-center text-xl font-bold text-[#7b4bb7]" style={{ fontFamily: "'Dancing Script', cursive" }}>{r.titulo}</span>
                <span className="block text-center text-xs opacity-60">{bonita(r.fecha)}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    ))
  }

  return (
    <section className="flex flex-col gap-3">
      <div role="group" aria-label="Tamaño de la galería" className="flex justify-center gap-1 rounded-full p-1" style={{ background: 'var(--brillo)' }}>
        {NIVELES.map((n) => (
          <button key={n} aria-pressed={nivel === n} onClick={() => setNivel(n)}
            className={`min-h-9 flex-1 rounded-full px-2 text-sm font-bold ${nivel === n ? 'bg-acento text-white' : 'opacity-70'}`}>{n}</button>
        ))}
      </div>
      {lista.length > 0 && (
        <div className="flex gap-2">
        <input type="search" className="campo" placeholder="Buscar por título, nota o lugar" aria-label="Buscar recuerdos" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="chip shrink-0" aria-pressed={soloFav} aria-label={`Solo favoritos (${nFav})`} onClick={() => setSoloFav(!soloFav)}>♥ {nFav}</button>
        </div>
      )}
      {(filtro || buscado || soloFav) && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
          <span>{plural(visibles.length, 'recuerdo', 'recuerdos')} · {plural(fotosTotal, 'foto', 'fotos')}</span>
          {soloFav && <button className="chip" onClick={() => setSoloFav(false)}>♥ Favoritos ✕</button>}
          {filtro && <button className="chip" onClick={limpiar}>{filtro} ✕</button>}
          {buscado && <button className="chip" onClick={() => setQ('')}>“{q.trim()}” ✕</button>}
        </div>
      )}
      <div className="touch-pan-y" style={{ touchAction: 'pan-y' }} onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
        {cuerpo}
      </div>
      {lista.length > 1 && <p className="text-center text-xs opacity-60">Pellizca con dos dedos para acercar o alejar.</p>}
    </section>
  )
}
