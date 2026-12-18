// Cada recuerdo guardado es una estrella; unidas forman su constelación
const FONDO = Array.from({ length: 46 }, (_, i) => ({ x: (i * 97 + 13) % 320, y: (i * 53 + 29) % 420, r: 0.5 + (i % 3) * 0.4 }))
const ESTRELLA = 'M0,-10 L2.6,-2.6 L10,0 L2.6,2.6 L0,10 L-2.6,2.6 L-10,0 L-2.6,-2.6Z'
const corto = (t) => (t.length > 16 ? `${t.slice(0, 15)}…` : t)

export default function Cielo({ lista, alAbrir }) {
  const orden = [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha))
  const n = orden.length
  const puntos = orden.map((r, i) => {
    const t = n > 1 ? i / (n - 1) : 0.5
    const x = 45 + t * 230 + Math.sin(i * 2.1 + (r.id % 7)) * 24
    const y = 360 - t * 300 + Math.cos(i * 1.7 + (r.id % 5)) * 26
    return { r, x: Math.min(285, Math.max(35, x)), y: Math.min(385, Math.max(45, y)) }
  })

  return (
    <section className="cielo aparece p-3">
      <svg viewBox="0 0 320 420" className="w-full" role="group" aria-label="Nuestro cielo de recuerdos">
        {FONDO.map((e, i) => <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#fff" opacity=".45" />)}
        <path d="M268 40a22 22 0 1 0 12 34 18 18 0 0 1-12-34z" fill="#CDB4F6" opacity=".9" />
        {n > 1 && <polyline className="traza" pathLength="1" fill="none" stroke="#CDB4F6" strokeWidth="1.2" strokeOpacity=".6"
          points={puntos.map((p) => `${p.x},${p.y}`).join(' ')} />}
        {puntos.map(({ r, x, y }, i) => (
          <g key={r.id} role="button" tabIndex="0" aria-label={r.titulo} style={{ cursor: 'pointer' }}
            onClick={() => alAbrir(r)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && alAbrir(r)}>
            <circle cx={x} cy={y} r="22" fill="transparent" />
            <g transform={`translate(${x} ${y})`}><path d={ESTRELLA} fill={i % 2 ? '#F4A9D0' : '#fff'} className="late" style={{ animationDelay: `${(i * 0.7) % 2.6}s` }} /></g>
            <text x={x} y={y + 24} textAnchor="middle" fontSize="10" fill="#fff" opacity=".85">{corto(r.titulo)}</text>
          </g>
        ))}
      </svg>
      <p className="px-2 pb-2 text-center text-sm opacity-85">
        {n === 0 ? 'Aquí aparecerá una estrella por cada recuerdo que guarden.' : `Hoy su cielo tiene ${n} ${n === 1 ? 'estrella' : 'estrellas'}. Toca una para volver a ese día.`}
      </p>
    </section>
  )
}
