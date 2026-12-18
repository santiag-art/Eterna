import { useEffect, useState } from 'react'
import { ANIMOS, MISIONES, RAZONES } from './datos'
import { diasJuntos } from './fechas'
import { escribir, leer } from './guardado'
import { listar } from './recuerdos'
import { explotarDesde } from './Efectos'

const delDia = (lista, f) => lista[Math.abs(diasJuntos(f)) % lista.length]
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)]

export default function Extras({ hoy }) {
  const [animo, setAnimo] = useState(null)
  const [extrano, setExtrano] = useState(null)
  const [cita, setCita] = useState(() => leer('cita', ''))
  const [plan, setPlan] = useState(() => leer('citaPlan', ''))
  const faltan = cita ? Math.round((new Date(`${cita}T00:00`) - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000) : null

  const [memorias, setMemorias] = useState([])
  useEffect(() => { listar().then(setMemorias).catch(() => {}) }, [])
  const mesDia = (s) => s.slice(5)
  const hoyMD = `${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`
  const comoHoy = memorias.filter((r) => mesDia(r.fecha) === hoyMD && +r.fecha.slice(0, 4) < hoy.getFullYear())
  const delMes = hoy.getDate() === 18 ? memorias.filter((r) => r.fecha.endsWith('-18')) : []

  async function teExtrano(e) {
    explotarDesde(e, 18)
    const fotos = await listar().then((l) => l.flatMap((r) => r.fotos ?? (r.foto ? [r.foto] : []))).catch(() => [])
    setExtrano({ foto: fotos.length ? azar(fotos) : null, frase: azar(RAZONES) })
  }

  return (
    <>
      {[['Un día como hoy', comoHoy], ['Recuerdos de otros 18', delMes]].map(([t, l]) => l.length > 0 && (
        <section key={t} className="tarjeta">
          <h2 className="font-bold">{t}</h2>
          {l.map((r) => <p key={r.id}>♡ {r.titulo} ({r.fecha.slice(0, 4)})</p>)}
        </section>
      ))}
      <section className="tarjeta">
        <p className="etiqueta">Razón del día</p>
        <p className="text-lg">{delDia(RAZONES, hoy)}</p>
        <p className="etiqueta mt-4">Misión del día</p>
        <p className="text-lg">{delDia(MISIONES, hoy)}</p>
      </section>

      <button className="boton text-lg" onClick={teExtrano}>Te extraño ♡</button>
      {extrano && (
        <section className="tarjeta aparece">
          {extrano.foto && <img src={extrano.foto} alt="Un recuerdo nuestro" className="mb-3 rounded-2xl" />}
          <p>Yo también. {extrano.frase}</p>
        </section>
      )}

      <section className="tarjeta text-center">
        <h2 className="font-bold">¿Cómo te sientes?</h2>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {Object.keys(ANIMOS).map((a) => (
            <button key={a} className="chip" aria-pressed={animo === a} onClick={() => setAnimo(a)}>{a}</button>
          ))}
        </div>
        {animo && <p className="aparece mt-3">{ANIMOS[animo]}</p>}
      </section>

      <section className="tarjeta text-center">
        <h2 className="font-bold">Próxima cita o viaje</h2>
        {plan && cita && <p className="mt-1 font-bold">{plan}</p>}
        {faltan !== null && faltan >= 0 && (
          <p className="my-2 text-3xl text-acento">{faltan === 0 ? '¡Es hoy!' : faltan === 1 ? 'Falta 1 día' : `Faltan ${faltan} días`}</p>
        )}
        {faltan !== null && faltan < 0 && <p className="my-2 text-sm opacity-80">Esa cita ya pasó ♡ ¿Cuál sigue?</p>}
        <input type="date" className="campo mt-2" aria-label="Fecha" value={cita}
          onChange={(e) => { setCita(e.target.value); escribir('cita', e.target.value) }} />
        {cita && <button className="chip mt-2" onClick={() => { setCita(''); setPlan(''); escribir('cita', ''); escribir('citaPlan', '') }}>Quitar</button>}
      </section>
    </>
  )
}
