import { useEffect, useRef, useState } from 'react'
import { explotar } from './Efectos'
import { escribir, leer } from './guardado'
import { iso } from './Capsulas'

const COLORES = [['#7B4BB7', '#fff'], ['#CDB4F6', '#2a1a35'], ['#F4A9D0', '#2a1a35'], ['#B794E8', '#2a1a35']]
const punto = (grados, r) => {
  const a = (grados * Math.PI) / 180
  return [100 + r * Math.sin(a), 100 - r * Math.cos(a)]
}
const corto = (t, max) => (t.length > max ? `${t.slice(0, max - 1)}…` : t)

const larga = (d) => new Date(`${d}T00:00`).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })

// Ponerle fecha al plan que salió: se guarda como "próxima cita" y la cuenta regresiva sale en Inicio
function Agendar({ plan, hoy }) {
  const [abierto, setAbierto] = useState(false)
  const [fecha, setFecha] = useState('')
  const [guardada, setGuardada] = useState(null)
  const previa = leer('cita', '')
  const hay = previa && previa >= iso(hoy)

  if (guardada) return <p className="aparece text-sm font-bold text-acento" role="status">Listo ♡ {plan} · {larga(guardada)}. La cuenta regresiva está en Inicio.</p>
  if (!abierto) return <button className="chip" onClick={() => setAbierto(true)}>📅 Ponerle fecha</button>
  return (
    <div className="aparece flex w-full flex-col items-center gap-2">
      <input type="date" className="campo" aria-label="Fecha del plan" min={iso(hoy)} value={fecha} onChange={(e) => setFecha(e.target.value)} />
      {hay && <p className="text-xs opacity-70">Ya tienes una cita el {larga(previa)}; si guardas, se reemplaza.</p>}
      <div className="flex gap-2">
        <button className="boton text-sm" disabled={!fecha || fecha < iso(hoy)} onClick={() => { escribir('cita', fecha); escribir('citaPlan', plan); setGuardada(fecha) }}>Guardar fecha</button>
        <button className="chip" onClick={() => setAbierto(false)}>Cancelar</button>
      </div>
    </div>
  )
}

export default function Rueda({ opciones, hoy }) {
  const [giro, setGiro] = useState(0)
  const [girando, setGirando] = useState(false)
  const [plan, setPlan] = useState(null)
  const reloj = useRef()
  useEffect(() => () => clearTimeout(reloj.current), [])
  const n = opciones.length
  const ang = 360 / n
  const rapido = matchMedia('(prefers-reduced-motion: reduce)').matches

  function girar(e) {
    if (girando) return
    const i = Math.floor(Math.random() * n)
    const base = Math.ceil(giro / 360) * 360
    setGiro(base + 360 * 5 + (360 - (i + 0.5) * ang))
    setPlan(null)
    setGirando(true)
    const r = e.currentTarget.getBoundingClientRect()
    reloj.current = setTimeout(() => {
      setGirando(false)
      setPlan(opciones[i])
      explotar(r.left + r.width / 2, r.top, 18)
    }, rapido ? 50 : 4600)
  }

  return (
    <section className="tarjeta flex flex-col items-center gap-4 text-center">
      <h2 className="etiqueta">Ruleta de citas</h2>
      <div className="relative w-full max-w-72">
        <svg viewBox="0 0 200 214" className="w-full" aria-hidden="true">
          <g transform="translate(0 14)">
            <g className="rueda" style={{ transform: `rotate(${giro}deg)`, transition: rapido ? 'none' : undefined }}>
              {opciones.map((o, i) => {
                const [x1, y1] = punto(i * ang, 96)
                const [x2, y2] = punto((i + 1) * ang, 96)
                const [fondo, letra] = COLORES[i % COLORES.length]
                return (
                  <g key={o}>
                    <path d={`M100,100 L${x1},${y1} A96,96 0 0 1 ${x2},${y2} Z`} fill={fondo} stroke="#fff" strokeWidth="1.5" />
                    <text x="100" y="100" dx="86" textAnchor="end" dominantBaseline="middle" fill={letra} fontSize={n > 8 ? 7.5 : 9.5} fontWeight="700"
                      transform={`rotate(${(i + 0.5) * ang - 90} 100 100)`}>{corto(o, n > 8 ? 14 : 18)}</text>
                  </g>
                )
              })}
            </g>
            <circle cx="100" cy="100" r="17" fill="#fff" stroke="#7B4BB7" strokeWidth="3" />
            <text x="100" y="101" textAnchor="middle" dominantBaseline="middle" fontSize="16" fill="#C45A95">♥</text>
          </g>
          <path d="M92 2h16l-8 20z" fill="#C45A95" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <p className="min-h-16 text-2xl font-bold text-acento" aria-live="polite">{girando ? 'Girando…' : plan ?? '¿Qué haremos?'}</p>
      <button className="boton" disabled={girando} onClick={girar}>{plan ? 'Girar otra vez' : 'Girar'}</button>
      {plan && !girando && <Agendar key={plan} plan={plan} hoy={hoy} />}
    </section>
  )
}
