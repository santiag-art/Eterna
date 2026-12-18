import { useEffect, useRef, useState } from 'react'
import { explotar } from './Efectos'
import { PREGUNTAS_SEMANA, QUIZ, QUIZ_SORPRESA } from './datos'
import { diasJuntos } from './fechas'
import { escribir, leer } from './guardado'

export function Quiz() {
  const [i, setI] = useState(0)
  const [puntos, setPuntos] = useState(0)
  const [elegida, setElegida] = useState(null)
  const [abierta, setAbierta] = useState(() => leer('quizSorpresa', false))
  const reloj = useRef()
  const fin = i >= QUIZ.length
  useEffect(() => () => clearTimeout(reloj.current), [])
  useEffect(() => {
    if (!fin || puntos !== QUIZ.length) return
    explotar(innerWidth / 2, innerHeight / 2, 30)
    if (QUIZ_SORPRESA) { setAbierta(true); escribir('quizSorpresa', true) }
  }, [fin, puntos])

  function responder(n) {
    if (elegida !== null) return
    setElegida(n)
    if (n === QUIZ[i].r) setPuntos((p) => p + 1)
    reloj.current = setTimeout(() => { setElegida(null); setI((x) => x + 1) }, 1000)
  }

  return (
    <section className="tarjeta flex flex-col gap-3 text-center">
      {fin ? (
        <>
          <p className="text-5xl font-extrabold text-acento">{puntos} de {QUIZ.length}</p>
          <p>{puntos === QUIZ.length ? '¡Perfecto! Ganaste un abrazo eterno ♡' : QUIZ_SORPRESA && !abierta ? 'Casi. Inténtalo otra vez para desbloquear la sorpresa.' : 'Casi. Repítelo y mira si sacas todas bien ♡'}</p>
          {QUIZ_SORPRESA && abierta && (
            <div className="rounded-2xl border border-acento p-4 text-left">
              <p className="etiqueta">{QUIZ_SORPRESA.titulo ?? 'Tu sorpresa'}</p>
              <p className="mt-1 whitespace-pre-line">{QUIZ_SORPRESA.texto}</p>
            </div>
          )}
          <button className="boton" onClick={() => { setI(0); setPuntos(0) }}>Repetir</button>
        </>
      ) : (
        <>
          <div className="flex justify-center gap-1.5" aria-label={`Pregunta ${i + 1} de ${QUIZ.length}`}>
            {QUIZ.map((_, n) => <span key={n} className={`h-1.5 w-6 rounded-full ${n <= i ? 'bg-acento' : 'bg-[var(--borde)]'}`} />)}
          </div>
          <h2 className="text-lg font-bold">{QUIZ[i].p}</h2>
          {QUIZ[i].o.map((o, n) => {
            const correcta = elegida !== null && n === QUIZ[i].r
            const fallo = elegida === n && n !== QUIZ[i].r
            return (
              <button key={o} disabled={elegida !== null}
                className={`rounded-full border border-acento px-3 py-2 font-semibold ${correcta ? 'bg-[#7b4bb7] text-white' : fallo ? 'bg-[#f4a9d0] text-[#141014] tiembla' : elegida !== null ? 'opacity-40' : ''}`}
                onClick={() => responder(n)}>{correcta ? '♥ ' : ''}{o}</button>
            )
          })}
        </>
      )}
    </section>
  )
}

export function Semana({ hoy }) {
  const semana = Math.floor(diasJuntos(hoy) / 7)
  const [todas, setTodas] = useState(() => leer('respuestas', {}))
  const actual = todas[semana] ?? { ella: '', yo: '' }
  const cambiar = (k, v) => {
    const nuevas = { ...todas, [semana]: { ...actual, [k]: v } }
    setTodas(nuevas)
    escribir('respuestas', nuevas)
  }
  return (
    <section className="tarjeta flex flex-col gap-3">
      <p className="etiqueta">Pregunta de la semana</p>
      <h2 className="text-lg font-bold">{PREGUNTAS_SEMANA[Math.abs(semana) % PREGUNTAS_SEMANA.length]}</h2>
      <textarea className="campo" placeholder="Tu respuesta" value={actual.ella} onChange={(e) => cambiar('ella', e.target.value)} />
      <textarea className="campo" placeholder="Mi respuesta" value={actual.yo} onChange={(e) => cambiar('yo', e.target.value)} />
    </section>
  )
}
