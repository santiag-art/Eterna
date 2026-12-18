import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const SelectorLugar = lazy(() => import('./SelectorLugar'))
const CompartirRecuerdo = lazy(() => import('./CompartirRecuerdo'))
const INICIAL = { escala: 1, x: 0, y: 0 }

// Foto con zoom: pellizcar, arrastrar o tocar dos veces
function Zoom({ src, alt, alDeslizar }) {
  const [v, setV] = useState(INICIAL)
  const dedos = useRef(new Map())
  const toque = useRef(0)
  const inicio = useRef(null)

  const ajustar = (escala, x, y, el) => {
    const s = Math.min(4, Math.max(1, escala))
    const mx = (el.clientWidth * (s - 1)) / 2
    const my = (el.clientHeight * (s - 1)) / 2
    return { escala: s, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) }
  }

  function bajar(e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    inicio.current = dedos.current.size === 1 ? { x: e.clientX, y: e.clientY } : null
    if (dedos.current.size > 1) { toque.current = 0; return }
    if (e.timeStamp - toque.current < 300) {
      setV((a) => (a.escala > 1 ? INICIAL : { ...INICIAL, escala: 2.5 }))
      toque.current = 0
    } else toque.current = e.timeStamp
  }

  function mover(e) {
    const antes = dedos.current.get(e.pointerId)
    if (!antes) return
    const ahora = { x: e.clientX, y: e.clientY }
    const otro = [...dedos.current].find(([id]) => id !== e.pointerId)?.[1]
    dedos.current.set(e.pointerId, ahora)
    const el = e.currentTarget
    const factor = otro
      ? Math.hypot(ahora.x - otro.x, ahora.y - otro.y) / (Math.hypot(antes.x - otro.x, antes.y - otro.y) || 1)
      : 1
    const peso = otro ? 0.5 : 1
    setV((a) => ajustar(a.escala * factor, a.x + (ahora.x - antes.x) * peso, a.y + (ahora.y - antes.y) * peso, el))
  }

  const subir = (e) => {
    dedos.current.delete(e.pointerId)
    const a = inicio.current
    inicio.current = null
    if (a && e.type === 'pointerup' && v.escala === 1 && alDeslizar) {
      const dx = e.clientX - a.x
      if (Math.abs(dx) > 60 && Math.abs(e.clientY - a.y) < 60) alDeslizar(dx < 0 ? 1 : -1)
    }
  }

  return (
    <div className="flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden"
      onPointerDown={bajar} onPointerMove={mover} onPointerUp={subir} onPointerCancel={subir}>
      <img src={src} alt={alt} draggable="false" className="max-h-full max-w-full select-none"
        style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.escala})` }} />
    </div>
  )
}

export default function Visor({ recuerdo, fecha, alCerrar, alBorrar, alUbicar, posicion = -1, total = 0, alMover, alFavorito }) {
  const fotos = recuerdo.fotos ?? (recuerdo.foto ? [recuerdo.foto] : [])
  const [i, setI] = useState(0)
  const [ubicando, setUbicando] = useState(false)
  const [compartiendo, setCompartiendo] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return createPortal(
    <div className="visor" role="dialog" aria-modal="true" aria-label={recuerdo.titulo}>
      <div className="flex items-center justify-between">
        {alMover && total > 1 && posicion >= 0 ? (
          <div className="flex items-center text-sm whitespace-nowrap">
            <button className="min-h-11 min-w-11 text-2xl" aria-label="Recuerdo anterior" onClick={() => alMover(-1)}>‹</button>
            <span aria-live="polite" className="opacity-80">{posicion + 1} de {total}</span>
            <button className="min-h-11 min-w-11 text-2xl" aria-label="Recuerdo siguiente" onClick={() => alMover(1)}>›</button>
          </div>
        ) : <span />}
        <div className="flex items-center">
          {alFavorito && <button className="min-h-11 min-w-11 text-2xl" aria-pressed={!!recuerdo.fav} aria-label={recuerdo.fav ? 'Quitar de favoritos' : 'Marcar como favorito'} onClick={alFavorito}>{recuerdo.fav ? '♥' : '♡'}</button>}
          <button className="min-h-11 px-3 text-lg whitespace-nowrap" onClick={alCerrar}>Cerrar ✕</button>
        </div>
      </div>
      {compartiendo ? (
        <Suspense fallback={<p>Preparando…</p>}><CompartirRecuerdo recuerdo={recuerdo} alVolver={() => setCompartiendo(false)} /></Suspense>
      ) : ubicando ? (
        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<p>Cargando mapa…</p>}><SelectorLugar valor={recuerdo.lugar} alCambiar={alUbicar} /></Suspense>
        </div>
      ) : fotos.length > 0 ? <Zoom key={i} src={fotos[i]} alt={recuerdo.titulo} alDeslizar={fotos.length > 1 ? (d) => setI((i + d + fotos.length) % fotos.length) : undefined} /> : <div className="flex-1" />}
      {fotos.length > 1 && !compartiendo && !ubicando && (
        <div className="flex items-center justify-center gap-8 py-2 text-2xl">
          <button className="min-h-11 min-w-11" aria-label="Foto anterior" onClick={() => setI((i - 1 + fotos.length) % fotos.length)}>‹</button>
          <span className="flex gap-1.5" aria-label={`${i + 1} de ${fotos.length}`}>{fotos.map((_, n) => <span key={n} className={`size-2 rounded-full ${n === i ? 'bg-white' : 'bg-white/30'}`} />)}</span>
          <button className="min-h-11 min-w-11" aria-label="Foto siguiente" onClick={() => setI((i + 1) % fotos.length)}>›</button>
        </div>
      )}
      {!compartiendo && <div className="max-h-[22dvh] shrink-0 overflow-y-auto">
        <p className="text-sm opacity-70">{fecha}</p>
        <h2 className="text-xl font-bold">{recuerdo.titulo}</h2>
        <p className="whitespace-pre-wrap">{recuerdo.nota}</p>
      </div>}
      {!compartiendo && <div className="flex shrink-0 flex-wrap gap-x-2 pt-1">
        <button className="min-h-11 px-2 text-sm underline" onClick={() => setUbicando(!ubicando)}>
          {ubicando ? 'Listo' : recuerdo.lugar ? 'Cambiar ubicación' : 'Poner ubicación'}
        </button>
        <button className="min-h-11 px-2 text-sm underline" onClick={() => setCompartiendo(true)}>Compartir</button>
        <button className="min-h-11 px-2 text-sm opacity-60" onClick={alBorrar}>Borrar recuerdo</button>
      </div>}
    </div>,
    document.body,
  )
}
