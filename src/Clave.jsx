import { useEffect, useRef, useState } from 'react'
import { CLAVE, NOMBRE, PISTAS_CLAVE } from './datos'
import { explotar } from './Efectos'

function Luna() {
  return (
    <svg viewBox="0 0 120 120" className="flota mx-auto size-28" aria-hidden="true">
      <defs>
        <radialGradient id="brillo-luna"><stop offset="0" stopColor="#CDB4F6" stopOpacity=".55" /><stop offset="1" stopColor="#CDB4F6" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="url(#brillo-luna)" />
      <path d="M78 22a40 40 0 1 0 22 62A34 34 0 0 1 78 22z" fill="#CDB4F6" />
      <path d="M92 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F4A9D0" />
    </svg>
  )
}

export default function Clave({ alEntrar }) {
  const [valor, setValor] = useState('')
  const [error, setError] = useState(false)
  const [abriendo, setAbriendo] = useState(false)
  const [fallos, setFallos] = useState(0)
  const reloj = useRef()
  useEffect(() => () => clearTimeout(reloj.current), [])

  function pulsar(n) {
    if (abriendo) return
    const nuevo = valor + n
    setError(false)
    if (nuevo.length < CLAVE.length) return setValor(nuevo)
    if (nuevo === CLAVE) {
      setValor(nuevo)
      setAbriendo(true)
      explotar(innerWidth / 2, innerHeight * 0.3, 22)
      reloj.current = setTimeout(alEntrar, 900)
      return
    }
    setError(true)
    setFallos((f) => f + 1)
    setValor('')
  }

  return (
    <main className={`pantalla flex flex-col items-center justify-center gap-5 text-center ${abriendo ? 'opacity-0 transition-opacity duration-700 delay-200' : ''}`}>
      <Luna />
      <h1 className="titulo">Hola, {NOMBRE} ♡</h1>
      <p>Escribe la fecha en que empezó lo nuestro<br /><small className="opacity-70">día, mes y año</small></p>
      <div key={error ? 'mal' : 'bien'} className={`flex gap-2 ${error ? 'tiembla' : ''}`} aria-label={`${valor.length} de 8 dígitos`}>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className={`size-3 rounded-full border border-acento transition-all duration-200 ${i < valor.length ? 'scale-125 bg-acento' : ''}`} />
        ))}
      </div>
      <p className="h-5 text-sm text-acento" role="alert">{error && 'Casi… inténtalo otra vez'}</p>
      <p className="min-h-10 max-w-xs text-sm opacity-80">{fallos >= 3 && PISTAS_CLAVE[0]}{fallos >= 6 && <><br />{PISTAS_CLAVE[1]}</>}</p>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((t, i) =>
          t === '' ? <span key={i} /> : (
            <button key={i} className="tarjeta size-18 !rounded-full !p-0 text-2xl font-semibold"
              aria-label={t === '⌫' ? 'Borrar' : String(t)}
              onClick={() => (t === '⌫' ? setValor(valor.slice(0, -1)) : pulsar(t))}>
              {t}
            </button>
          ))}
      </div>
    </main>
  )
}
