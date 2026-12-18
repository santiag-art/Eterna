import { useEffect, useRef, useState } from 'react'
import { escribir, leer } from './guardado'
import { listar } from './recuerdos'
import { explotar } from './Efectos'

// Si no hay suficientes fotos, se completa con estos dibujos
const SIMBOLOS = ['♥', '✿', '☾', '★', '✦', '🦋', '🎀', '🌷', '🍓', '🐻', '🌈', '🍀', '🐱', '🌙', '🧸']
// 'baraja': en Imposible, cada vez que fallas, las cartas que faltan cambian de lugar
const NIVELES = [
  { nombre: 'Fácil', pares: 6, cols: 3 },
  { nombre: 'Medio', pares: 8, cols: 4 },
  { nombre: 'Difícil', pares: 10, cols: 4 },
  { nombre: 'Imposible', pares: 15, cols: 5, baraja: true },
]

const mezclar = (lista) => {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function armar(pares, fotos) {
  // Fotos al azar entre las que hay; el resto, símbolos. Cada una vale por dos cartas.
  const usadas = mezclar(fotos).slice(0, pares)
  const simbolos = SIMBOLOS.slice(0, pares - usadas.length)
  const caras = [...usadas.map((f) => ({ foto: f })), ...simbolos.map((s) => ({ simbolo: s }))]
  return mezclar(caras.flatMap((c, i) => [{ ...c, par: i, id: `${i}a` }, { ...c, par: i, id: `${i}b` }]))
}

export default function Memorama() {
  const [fotos, setFotos] = useState(null)
  const [nivel, setNivel] = useState(0)
  const [partida, setPartida] = useState(0)
  const [mejores, setMejores] = useState(() => leer('memorama', {}))

  useEffect(() => {
    let vivo = true
    listar().then((rs) => {
      if (!vivo) return
      // Una portada por recuerdo, sin repetir, de los 40 más recientes
      const f = rs.slice(0, 40).map((r) => r.fotos?.[0] ?? r.foto).filter(Boolean)
      setFotos([...new Set(f)])
    }).catch(() => vivo && setFotos([]))
    return () => { vivo = false }
  }, [])

  if (fotos === null) return <p className="text-center opacity-70">Preparando las cartas…</p>

  return (
    <Juego key={`${nivel}-${partida}`} nivel={NIVELES[nivel]} fotos={fotos}
      mejor={mejores[NIVELES[nivel].pares]}
      alElegirNivel={(n) => { setNivel(n); setPartida(0) }} nivelActual={nivel}
      alReiniciar={() => setPartida((p) => p + 1)}
      alTerminar={(intentos) => {
        const clave = NIVELES[nivel].pares
        if (mejores[clave] && mejores[clave] <= intentos) return
        const nuevos = { ...mejores, [clave]: intentos }
        setMejores(nuevos)
        escribir('memorama', nuevos)
      }} />
  )
}

function Juego({ nivel, fotos, mejor, nivelActual, alElegirNivel, alReiniciar, alTerminar }) {
  const [cartas, setCartas] = useState(() => armar(nivel.pares, fotos))
  const [abiertas, setAbiertas] = useState([])
  const [halladas, setHalladas] = useState([])
  const [intentos, setIntentos] = useState(0)
  const espera = useRef(null)
  const fin = halladas.length === cartas.length
  const conFotos = cartas.some((c) => c.foto)

  useEffect(() => () => clearTimeout(espera.current), [])

  function tocar(id, e) {
    if (abiertas.length === 2 || abiertas.includes(id) || halladas.includes(id)) return
    const ahora = [...abiertas, id]
    setAbiertas(ahora)
    if (ahora.length < 2) return
    const [a, b] = ahora
    const r = e.currentTarget.getBoundingClientRect() // antes del temporizador: luego el evento ya no existe
    setIntentos((n) => n + 1)
    if (cartas.find((c) => c.id === a).par === cartas.find((c) => c.id === b).par) {
      const nuevas = [...halladas, a, b]
      espera.current = setTimeout(() => {
        setHalladas(nuevas)
        setAbiertas([])
        if (nuevas.length === cartas.length) {
          alTerminar(intentos + 1)
          explotar(innerWidth / 2, innerHeight / 2, 28)
          setTimeout(() => explotar(innerWidth / 3, innerHeight / 2.5, 18), 350)
          setTimeout(() => explotar((innerWidth * 2) / 3, innerHeight / 2.5, 18), 600)
        } else {
          explotar(r.left + r.width / 2, r.top + r.height / 2, 8)
        }
      }, 500)
    } else {
      espera.current = setTimeout(() => {
        setAbiertas([])
        // Imposible: las que faltan por encontrar se reacomodan entre sí
        if (nivel.baraja) setCartas((cs) => {
          const lugares = cs.map((c, k) => k).filter((k) => !halladas.includes(cs[k].id))
          const mezcladas = mezclar(lugares.map((k) => cs[k]))
          const nuevo = [...cs]
          lugares.forEach((k, n) => { nuevo[k] = mezcladas[n] })
          return nuevo
        })
      }, 900)
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="etiqueta text-center">Memorama</h2>
      <div className="flex flex-wrap justify-center gap-2">
        {NIVELES.map((n, i) => (
          <button key={n.nombre} className="chip" aria-pressed={nivelActual === i} onClick={() => alElegirNivel(i)}>{n.nombre}</button>
        ))}
      </div>
      <p className="text-center text-sm">
        Intentos: <b>{intentos}</b> · Parejas: <b>{halladas.length / 2}/{nivel.pares}</b>
        {mejor ? <> · Mejor: <b>{mejor}</b></> : null}
      </p>
      {nivel.baraja && !fin && <p className="text-center text-xs opacity-70">Cuidado: si fallas, las cartas que faltan cambian de lugar.</p>}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${nivel.cols}, minmax(0, 1fr))` }}>
        {cartas.map((c) => {
          const visible = abiertas.includes(c.id) || halladas.includes(c.id)
          return (
            <button key={c.id} onClick={(e) => tocar(c.id, e)} className={`mema ${visible ? 'volteada' : ''} ${halladas.includes(c.id) ? 'hallada' : ''}`}
              aria-label={visible ? (c.foto ? 'Carta con foto' : `Carta ${c.simbolo}`) : 'Carta boca abajo'}>
              <span className="mema-cara mema-dorso">♥</span>
              <span className="mema-cara mema-frente">
                {c.foto ? <img src={c.foto} alt="" draggable="false" className="h-full w-full object-cover" /> : <span className="text-3xl">{c.simbolo}</span>}
              </span>
            </button>
          )
        })}
      </div>
      {fin && (
        <div className="tarjeta aparece text-center">
          <p className="font-bold">¡Las encontraste todas! ♡</p>
          <p className="text-sm">En {intentos} {intentos === 1 ? 'intento' : 'intentos'}{mejor && mejor >= intentos ? ' · tu mejor marca' : ''}.</p>
        </div>
      )}
      <button className="boton self-center" onClick={alReiniciar}>{fin ? 'Jugar otra vez' : 'Mezclar de nuevo'}</button>
      {!conFotos && <p className="text-center text-xs opacity-70">Con las fotos de Historia, las cartas serán tus recuerdos.</p>}
    </section>
  )
}
