import { useState } from 'react'
import { CARTA_CUMPLE, CARTAS, CUMPLE } from './datos'
import Carta from './Carta'
import Capsulas from './Capsulas'
import Voces from './Voces'
import Lienzo from './Lienzo'
import Chips from './Chips'
import { AMO } from './datos'
import { ultimoCumple } from './fechas'
import Icono from './Icono'

export default function Cartas({ hoy }) {
  const [abierta, setAbierta] = useState(null)
  const [vista, setVista] = useState('Ábreme')
  const cumple = { titulo: 'Feliz cumpleaños', texto: CARTA_CUMPLE }

  if (abierta) return (
    <Carta titulo={abierta === cumple.titulo ? cumple.titulo : `Cuando ${abierta}`}
      texto={abierta === cumple.titulo ? cumple.texto : CARTAS.find((c) => c.titulo === abierta).texto}
      alCerrar={() => setAbierta(null)} />
  )

  return (
    <>
      <h1 className="titulo">Cartas</h1>
      <Chips opciones={['Ábreme', 'Cápsulas', 'Voz', 'Dibujar', 'Lo que amo']} valor={vista} alElegir={setVista} />
      {vista === 'Cápsulas' && <Capsulas hoy={hoy} />}
      {vista === 'Voz' && <Voces />}
      {vista === 'Dibujar' && <Lienzo />}
      {vista === 'Lo que amo' && Object.entries(AMO).map(([t, cosas]) => (
        <section key={t} className="tarjeta"><h2 className="font-bold">{t}</h2>{cosas.map((c) => <p key={c}>♡ {c}</p>)}</section>
      ))}
      {vista === 'Ábreme' && <>
      {CARTAS.map((c, i) => (
        <button key={c.titulo} className="tarjeta aparece flex items-center gap-4 text-left" style={{ animationDelay: `${i * 70}ms` }} onClick={() => setAbierta(c.titulo)}>
          <span className="rounded-2xl p-3 text-white" style={{ background: ['linear-gradient(135deg,#8d5fcf,#6a3ba5)', 'linear-gradient(135deg,#f4a9d0,#c45a95)', 'linear-gradient(135deg,#b794e8,#7b4bb7)'][i % 3] }}><Icono nombre="Cartas" /></span>
          <span><span className="etiqueta block">Ábreme cuando…</span><span className="text-lg font-bold">{c.titulo}</span></span>
        </button>
      ))}
      {ultimoCumple(hoy, CUMPLE) && (
        <button className="boton" onClick={() => setAbierta(cumple.titulo)}>Mi carta de cumpleaños ♡</button>
      )}
      </>}
    </>
  )
}
