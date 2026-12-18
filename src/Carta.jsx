import { useEffect, useRef, useState } from 'react'
import { explotar, useEscribir } from './Efectos'

function Leida({ titulo, texto, alCerrar }) {
  const [n, mostrarTodo] = useEscribir(texto)
  return (
    <article className="papel-carta aparece" onClick={mostrarTodo}>
      <h1 className="titulo">{titulo}</h1>
      <p className="mt-4 text-lg leading-[1.8rem] whitespace-pre-wrap" aria-label={texto}>
        <span aria-hidden="true">{texto.slice(0, n)}</span><span aria-hidden="true" className="opacity-0">{texto.slice(n)}</span>
      </p>
      <button className="boton mt-6" onClick={(e) => { e.stopPropagation(); alCerrar() }}>Guardar carta</button>
    </article>
  )
}

export default function Carta({ titulo, texto, alCerrar, foto }) {
  const [fase, setFase] = useState('cerrada')
  const reloj = useRef()
  useEffect(() => () => clearTimeout(reloj.current), [])

  function abrir(e) {
    const r = e.currentTarget.getBoundingClientRect()
    explotar(r.left + r.width / 2, r.top + r.height / 2, 16)
    setFase('abriendo')
    reloj.current = setTimeout(() => setFase('leida'), 1100)
  }

  if (fase !== 'leida') return (
    <div className="aparece text-center">
      {foto && <img src={foto} alt="Nosotros" className="mx-auto mb-4 w-56 max-w-full -rotate-2 rounded-md bg-white p-2 pb-8 shadow-lg" />}
      <h1 className="titulo">{titulo}</h1>
      <button className={`sobre ${fase === 'abriendo' ? 'abierto' : ''}`} onClick={abrir} disabled={fase === 'abriendo'} aria-label="Abrir sobre">
        <span className="cuerpo" /><span className="papel" /><span className="frente" /><span className="solapa" /><span className="sello">♥</span>
      </button>
      <p>Toca el sello para abrirlo</p>
      <button className="mt-6 opacity-60" onClick={alCerrar}>Ahora no</button>
    </div>
  )

  return <Leida titulo={titulo} texto={texto} alCerrar={alCerrar} />
}
