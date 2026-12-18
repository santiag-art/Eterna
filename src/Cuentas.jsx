import { useEffect, useRef } from 'react'
import { CUMPLE } from './datos'
import { proximo18, proximoCumple } from './fechas'
import { explotar, explotarDesde } from './Efectos'

const plural = (v, uno, varios) => `${v} ${v === 1 ? uno : varios}`
const faltaTexto = (n) => (n === 0 ? '¡Hoy!' : n === 1 ? 'Mañana' : `Faltan ${n} días`)

function Fila({ icono, clase, etiqueta, titulo, faltan, total }) {
  const cerca = faltan <= 7
  const avance = Math.max(0, Math.min(1, 1 - faltan / total))
  return (
    <button className="tarjeta aparece flex w-full items-center gap-4 text-left"
      aria-label={`${titulo}: ${faltaTexto(faltan)}`}
      onClick={(e) => explotarDesde(e, faltan === 0 ? 26 : 12)}>
      <span className={`cuenta-icono ${clase} ${cerca ? 'cuenta-cerca' : ''}`} aria-hidden="true">{icono}</span>
      <span className="flex-1">
        <span className="etiqueta block">{etiqueta}</span>
        <span className="block text-lg font-extrabold leading-tight">{titulo}</span>
        <span className={`block text-sm font-semibold ${faltan === 0 ? 'text-acento' : 'opacity-80'}`}>{faltaTexto(faltan)}</span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[var(--borde)]">
          <span className="block h-full rounded-full bg-acento" style={{ width: `${avance * 100}%`, transition: 'width 1.2s cubic-bezier(.2,.8,.2,1)' }} />
        </span>
      </span>
    </button>
  )
}

export default function Cuentas({ hoy }) {
  const cumple = proximoCumple(hoy, CUMPLE)
  const mes = proximo18(hoy)
  const festejo = useRef('')

  // El día de la fecha, lanza una lluvia de corazones una sola vez al abrir
  useEffect(() => {
    const clave = `${hoy.toDateString()}-${cumple.faltan === 0}-${mes.faltan === 0}`
    if ((cumple.faltan === 0 || mes.faltan === 0) && festejo.current !== clave) {
      festejo.current = clave
      const t = setTimeout(() => explotar(innerWidth / 2, innerHeight / 3, 30), 500)
      return () => clearTimeout(t)
    }
  }, [hoy, cumple.faltan, mes.faltan])

  const tituloMes = mes.aniversario
    ? `Aniversario: ${plural(mes.meses / 12, 'año', 'años')} juntos`
    : `Cumplen ${plural(mes.meses, 'mes', 'meses')} juntos`

  return (
    <>
      <Fila icono="🎂" clase="cuenta-pastel" etiqueta="Cuenta regresiva" titulo="Su cumpleaños" faltan={cumple.faltan} total={cumple.total} />
      <Fila icono="♡" clase="cuenta-corazon" etiqueta={`Próximo 18 · ${mes.fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}`}
        titulo={tituloMes} faltan={mes.faltan} total={mes.total} />
    </>
  )
}
