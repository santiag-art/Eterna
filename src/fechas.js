import { INICIO } from './datos'

const aUTC = (a, m, d) => Date.UTC(a, m - 1, d)
const hoyUTC = (f) => aUTC(f.getFullYear(), f.getMonth() + 1, f.getDate())

export const esCumple = (f, c) => f.getMonth() + 1 === c.mes && f.getDate() === c.dia

// Año del último cumpleaños que ya llegó (null si aún no llega el primero)
export function ultimoCumple(f, c) {
  const anio = hoyUTC(f) >= aUTC(f.getFullYear(), c.mes, c.dia) ? f.getFullYear() : f.getFullYear() - 1
  return anio >= c.primerAnio ? anio : null
}

export const diasJuntos = (f) =>
  Math.round((hoyUTC(f) - aUTC(INICIO.anio, INICIO.mes, INICIO.dia)) / 86400000)

export function tiempoJuntos(f) {
  let meses = (f.getFullYear() - INICIO.anio) * 12 + (f.getMonth() + 1 - INICIO.mes)
  if (f.getDate() < INICIO.dia) meses -= 1
  const ultimoMes = Date.UTC(INICIO.anio, INICIO.mes - 1 + meses, INICIO.dia)
  return {
    anios: Math.floor(meses / 12),
    meses: meses % 12,
    dias: Math.round((hoyUTC(f) - ultimoMes) / 86400000),
  }
}

// Cuánto falta para el próximo día 18 y qué parte del mes ya pasó
export function cicloMensual(f) {
  const base = new Date(f.getFullYear(), f.getMonth(), f.getDate())
  let ant = new Date(base.getFullYear(), base.getMonth(), INICIO.dia)
  if (ant > base) ant = new Date(base.getFullYear(), base.getMonth() - 1, INICIO.dia)
  const sig = new Date(ant.getFullYear(), ant.getMonth() + 1, INICIO.dia)
  const total = Math.round((sig - ant) / 86400000)
  const pasados = Math.round((base - ant) / 86400000)
  return { total, pasados, faltan: total - pasados }
}

const HITOS = [100, 200, 300, 365, 400, 500, 600, 700, 730, 800, 900, 1000, 1095, 1500, 2000, 2500, 3000]
export function proximoHito(f) {
  const d = diasJuntos(f)
  const dias = HITOS.find((h) => h >= d)
  if (!dias) return null
  const nombre = dias % 365 === 0 ? `${dias / 365} ${dias === 365 ? 'año' : 'años'}` : `${dias} días`
  return { dias, nombre, faltan: dias - d }
}

const mediaNoche = (f) => new Date(f.getFullYear(), f.getMonth(), f.getDate())
const entre = (a, b) => Math.round((b - a) / 86400000)

// Próxima vez que llega un día y mes (hoy cuenta como 0) y cuánto va del período anterior
export function proximoCumple(f, c) {
  const base = mediaNoche(f)
  let sig = new Date(base.getFullYear(), c.mes - 1, c.dia)
  if (sig < base) sig = new Date(base.getFullYear() + 1, c.mes - 1, c.dia)
  const ant = new Date(sig.getFullYear() - 1, c.mes - 1, c.dia)
  const total = entre(ant, sig)
  return { fecha: sig, faltan: entre(base, sig), total }
}

// Próximo día 18 con los meses que cumplen ese día; si cae en enero, es aniversario
export function proximo18(f) {
  const base = mediaNoche(f)
  let sig = new Date(base.getFullYear(), base.getMonth(), INICIO.dia)
  if (sig < base) sig = new Date(base.getFullYear(), base.getMonth() + 1, INICIO.dia)
  const ant = new Date(sig.getFullYear(), sig.getMonth() - 1, INICIO.dia)
  const meses = (sig.getFullYear() - INICIO.anio) * 12 + (sig.getMonth() + 1 - INICIO.mes)
  return { fecha: sig, faltan: entre(base, sig), total: entre(ant, sig), meses, aniversario: meses > 0 && meses % 12 === 0 }
}

// Último día 18 que ya llegó (hoy cuenta) con los meses que cumplieron; si cae en enero, es aniversario.
// Devuelve null si aún no llega el primer 18 después del inicio.
export function ultimo18(f) {
  const base = mediaNoche(f)
  let ref = new Date(base.getFullYear(), base.getMonth(), INICIO.dia)
  if (ref > base) ref = new Date(base.getFullYear(), base.getMonth() - 1, INICIO.dia)
  const meses = (ref.getFullYear() - INICIO.anio) * 12 + (ref.getMonth() + 1 - INICIO.mes)
  if (meses <= 0) return null
  return { fecha: ref, meses, dias: diasJuntos(ref), aniversario: meses % 12 === 0, hoyEs: entre(ref, base) === 0 }
}
