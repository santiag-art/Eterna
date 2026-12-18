import { useState } from 'react'
import Extras from './Extras'
import Cuentas from './Cuentas'
import { MENSAJES, NOMBRE } from './datos'
import { cicloMensual, diasJuntos, proximoHito, tiempoJuntos } from './fechas'
import { explotarDesde, useContar } from './Efectos'

const R = 56
const LARGO = 2 * Math.PI * R

function saludo(hoy) {
  const h = hoy.getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

export default function Inicio({ hoy }) {
  const [toques, setToques] = useState(0)
  const dias = diasJuntos(hoy)
  const t = tiempoJuntos(hoy)
  const ciclo = cicloMensual(hoy)
  const hito = proximoHito(hoy)
  const mostrados = useContar(dias)
  const n = MENSAJES.length
  const mensaje = MENSAJES[((dias % n) + n) % n]
  const plural = (v, uno, varios) => `${v} ${v === 1 ? uno : varios}`
  const fecha = hoy.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <header>
        <p className="etiqueta">{saludo(hoy)}</p>
        <h1 className="titulo">{NOMBRE} ♡</h1>
      </header>

      <button className="tarjeta aparece flex w-full flex-col items-center text-center"
        aria-label={`${dias} días juntos`}
        onClick={(e) => { setToques(toques + 1); explotarDesde(e, 10) }}>
        <div className="relative size-44">
          <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="70" cy="70" r={R} fill="none" stroke="var(--borde)" strokeWidth="9" />
            <circle cx="70" cy="70" r={R} fill="none" stroke="var(--acento)" strokeWidth="9" strokeLinecap="round"
              strokeDasharray={LARGO} strokeDashoffset={LARGO * (1 - ciclo.pasados / ciclo.total)}
              style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-extrabold text-acento tabular-nums">{mostrados}</span>
            <span className="text-sm">días juntos</span>
          </div>
        </div>
        <p className="mt-3 font-semibold">
          {plural(t.anios, 'año', 'años')}, {plural(t.meses, 'mes', 'meses')} y {plural(t.dias, 'día', 'días')}
        </p>
        <p className="mt-1 text-sm opacity-70">
          {ciclo.faltan === ciclo.total ? '¡Hoy cumplen otro mes!' : `Faltan ${plural(ciclo.faltan, 'día', 'días')} para el próximo 18`}
        </p>
        {hito && <p className="mt-3 rounded-full bg-[var(--brillo)] px-3 py-1 text-sm font-semibold text-acento">
          {hito.faltan === 0 ? `¡Hoy cumplen ${hito.nombre}!` : `Próximo hito: ${hito.nombre}, en ${plural(hito.faltan, 'día', 'días')}`}
        </p>}
        {toques >= 5 && <p className="aparece mt-3 text-acento">Encontraste el secreto: de todos estos días, no cambiaría ninguno contigo ♡</p>}
      </button>

      <section className="nota aparece" style={{ animationDelay: '.1s' }}>
        <p className="etiqueta">Mensaje de hoy · {fecha}</p>
        <p className="mt-2 text-lg leading-relaxed">{mensaje}</p>
      </section>
      <Cuentas hoy={hoy} />
      <Extras hoy={hoy} />
    </>
  )
}
