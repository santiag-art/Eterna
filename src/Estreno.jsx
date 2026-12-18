import { useEffect, useRef, useState } from 'react'
import { APERTURA, ESTRENO_TEXTO, NOMBRE, PIN_ADMIN } from './datos'
import { explotar } from './Efectos'

const COLORES = ['#CDB4F6', '#F4A9D0', '#B794E8', '#ffffff', '#9a6fd0']
const dos = (n) => String(n).padStart(2, '0')

// Fuegos artificiales en un canvas; si el iPhone pide menos movimiento, no se dibujan
function Fuegos() {
  const ref = useRef()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const k = devicePixelRatio || 1
    const ajustar = () => { cv.width = innerWidth * k; cv.height = innerHeight * k }
    ajustar()
    addEventListener('resize', ajustar)
    let chispas = []
    let ultimo = -1000
    let id
    const lanzar = () => {
      const x = (0.15 + Math.random() * 0.7) * cv.width
      const y = (0.12 + Math.random() * 0.4) * cv.height
      const color = COLORES[Math.floor(Math.random() * COLORES.length)]
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2
        const v = (1 + Math.random() * 3.2) * k
        chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color })
      }
    }
    const paso = (t) => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,.18)'
      ctx.fillRect(0, 0, cv.width, cv.height)
      ctx.globalCompositeOperation = 'lighter'
      if (t - ultimo > 700) { lanzar(); ultimo = t }
      chispas = chispas.filter((c) => c.vida > 0)
      for (const c of chispas) {
        c.x += c.vx; c.y += c.vy; c.vy += 0.04 * k; c.vx *= 0.985; c.vida -= 0.012
        ctx.globalAlpha = Math.max(0, c.vida)
        ctx.fillStyle = c.color
        ctx.beginPath()
        ctx.arc(c.x, c.y, 2 * k, 0, Math.PI * 2)
        ctx.fill()
      }
      id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => { cancelAnimationFrame(id); removeEventListener('resize', ajustar) }
  }, [])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 size-full" aria-hidden="true" />
}

// Candado: hasta la fecha de APERTURA solo se ve la cuenta regresiva. Después, fuegos artificiales una sola vez.
// Para probar el contenido antes, tocar 5 veces el título y escribir la clave del panel privado (no se guarda).
export default function Estreno({ alAcabar, alSaltar, demo }) {
  const [ahora, setAhora] = useState(() => Date.now())
  const [meta] = useState(() => (demo ? Date.now() + 8000 : new Date(APERTURA.anio, APERTURA.mes - 1, APERTURA.dia).getTime()))
  const [toques, setToques] = useState(0)
  const [pin, setPin] = useState('')
  const falta = Math.max(0, meta - ahora)
  const fuegos = falta === 0

  useEffect(() => {
    if (fuegos) return
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [fuegos])

  useEffect(() => { if (fuegos) explotar(innerWidth / 2, innerHeight * 0.35, 30) }, [fuegos])
  useEffect(() => { if (pin === PIN_ADMIN) alSaltar() }, [pin, alSaltar])

  const s = Math.ceil(falta / 1000)
  const cajas = [[Math.floor(s / 86400), 'días'], [Math.floor((s % 86400) / 3600), 'horas'], [Math.floor((s % 3600) / 60), 'minutos'], [s % 60, 'segundos']]

  return (
    <main className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-6 px-6 text-center text-white"
      style={{ background: 'radial-gradient(circle at 80% 10%, #3b2166, transparent 55%), linear-gradient(#1b1030, #0f0a18)' }}>
      {fuegos && <Fuegos />}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {fuegos ? (
          <>
            <h1 className="aparece text-6xl font-bold" style={{ fontFamily: "'Dancing Script', cursive", color: '#CDB4F6' }}>Feliz {APERTURA.anio}</h1>
            <p className="aparece text-xl" style={{ animationDelay: '.4s' }}>{NOMBRE}, {ESTRENO_TEXTO}</p>
            <button className="boton aparece mt-4 text-lg" style={{ animationDelay: '1s' }} onClick={alAcabar}>Abrir mi regalo ♡</button>
          </>
        ) : (
          <>
            <h1 className="text-4xl font-bold" style={{ fontFamily: "'Dancing Script', cursive", color: '#CDB4F6' }} onClick={() => setToques(toques + 1)}>
              Tu regalo se abre al empezar el {APERTURA.anio}
            </h1>
            <p className="opacity-80">Cuando llegue la medianoche, esta pantalla se abre sola. Déjala aquí, en tu pantalla de inicio.</p>
            <div className="flex gap-2" role="timer" aria-label={`Faltan ${cajas[0][0]} días, ${cajas[1][0]} horas, ${cajas[2][0]} minutos y ${cajas[3][0]} segundos`}>
              {cajas.map(([n, t]) => (
                <div key={t} className="w-[4.2rem] rounded-2xl border border-white/20 bg-white/10 py-3">
                  <div className="text-2xl font-extrabold tabular-nums">{dos(n)}</div>
                  <div className="text-xs opacity-70">{t}</div>
                </div>
              ))}
            </div>
            {toques >= 5 && (
              <input className="campo !w-32 text-center !text-black" type="password" inputMode="numeric" maxLength="4" aria-label="Clave" autoFocus
                value={pin} onChange={(ev) => setPin(ev.target.value)} />
            )}
          </>
        )}
      </div>
    </main>
  )
}
