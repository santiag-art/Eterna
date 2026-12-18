import { useEffect, useRef, useState } from 'react'
import { RASCAS } from './datos'
import { escribir, leer, posiciones } from './guardado'
import { explotar } from './Efectos'
import { iso } from './Capsulas'

const ALTO = 150
const RADIO = 24
const META = 0.5 // se revela solo al rascar la mitad

// Capa plateada y morada con destellos que se borra con el dedo
function pintarCapa(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, w, ALTO)
  g.addColorStop(0, '#9a6fd0')
  g.addColorStop(0.5, '#cdb4f6')
  g.addColorStop(1, '#7b4bb7')
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, ALTO)
  ctx.fillStyle = 'rgb(255 255 255 / .35)'
  for (let i = 0; i < 40; i++) {
    ctx.font = `${8 + (i % 3) * 4}px sans-serif`
    ctx.fillText('✦', (i * 97) % w, 14 + ((i * 53) % (ALTO - 10)))
  }
  ctx.fillStyle = '#fff'
  ctx.font = '800 20px "Nunito Variable", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Rasca aquí ✦', w / 2, ALTO / 2 + 7)
  ctx.textAlign = 'start'
}

function Rasca({ item, revelado, alRevelar }) {
  const lienzo = useRef(null)
  const trazo = useRef({ activo: false, x: 0, y: 0, n: 0 })
  const [listo, setListo] = useState(revelado)

  useEffect(() => {
    const c = lienzo.current
    if (!c || listo) return
    const w = c.parentElement.clientWidth
    const dpr = Math.min(devicePixelRatio || 1, 2)
    c.width = w * dpr
    c.height = ALTO * dpr
    const ctx = c.getContext('2d')
    ctx.scale(dpr, dpr)
    pintarCapa(ctx, w)
  }, [listo])

  function revisar() {
    const c = lienzo.current
    const ctx = c.getContext('2d')
    const datos = ctx.getImageData(0, 0, c.width, c.height).data
    let vacios = 0
    let total = 0
    for (let i = 3; i < datos.length; i += 64) { total++; if (datos[i] === 0) vacios++ }
    if (vacios / total >= META) terminar()
  }

  function terminar() {
    if (listo) return
    const r = lienzo.current?.getBoundingClientRect()
    setListo(true)
    alRevelar()
    if (r) explotar(r.left + r.width / 2, r.top + r.height / 2, 22)
  }

  function punto(e) {
    const r = lienzo.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  function raspar(e) {
    const t = trazo.current
    if (!t.activo) return
    const ctx = lienzo.current.getContext('2d')
    const p = punto(e)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = RADIO * 2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(t.x, t.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    t.x = p.x
    t.y = p.y
    if (++t.n % 10 === 0) revisar()
  }

  return (
    <div className="tarjeta flex flex-col gap-3">
      <span className="etiqueta">{item.titulo}</span>
      <div className="relative overflow-hidden rounded-2xl" style={{ height: ALTO }}>
        <p className="flex h-full items-center justify-center whitespace-pre-wrap px-4 text-center font-bold"
          style={{ background: 'linear-gradient(135deg, var(--brillo), var(--rosa))' }}>{item.texto}</p>
        {!listo && (
          <canvas ref={lienzo} className="absolute inset-0 h-full w-full" style={{ touchAction: 'none' }}
            aria-hidden="true"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const p = punto(e); trazo.current = { activo: true, x: p.x, y: p.y, n: 0 }; raspar(e) }}
            onPointerMove={raspar}
            onPointerUp={() => { trazo.current.activo = false; revisar() }}
            onPointerCancel={() => { trazo.current.activo = false }} />
        )}
      </div>
      {!listo && <button className="min-h-11 text-sm opacity-60" onClick={terminar}>Descubrir sin rascar</button>}
    </div>
  )
}

export default function Rascar({ hoy }) {
  const [vistos, setVistos] = useState(() => posiciones(leer('rascados', []), RASCAS.map((r) => r.titulo)))
  useEffect(() => { escribir('rascados', vistos) }, [vistos])
  const marcar = (n) => setVistos((v) => (v.includes(n) ? v : [...v, n]))

  return (
    <>
      <h2 className="etiqueta text-center">Rasca con el dedo para descubrir ✦</h2>
      {RASCAS.map((r, n) => {
        const cerrada = r.abre && iso(hoy) < r.abre
        if (cerrada) return (
          <div key={r.titulo} className="tarjeta text-center">
            <span className="block font-bold">🔒 Sorpresa guardada</span>
            <span className="text-sm opacity-70">Se podrá rascar el {r.abre.split('-').reverse().join('/')}</span>
          </div>
        )
        return <Rasca key={r.titulo} item={r} revelado={vistos.includes(n)} alRevelar={() => marcar(n)} />
      })}
    </>
  )
}
