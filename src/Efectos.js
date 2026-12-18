import { useEffect, useState } from 'react'

const FORMAS = ['♥', '✦', '✿', '☾', '★']
const COLORES = ['#7B4BB7', '#CDB4F6', '#F4A9D0', '#B794E8']
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Lanza corazones, estrellas y flores desde un punto de la pantalla
export function explotar(x, y, n = 14) {
  if (sinMovimiento()) return
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span')
    const ang = Math.random() * Math.PI * 2
    const d = 60 + Math.random() * 100
    s.textContent = FORMAS[i % FORMAS.length]
    s.className = 'chispa'
    s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - 40}px;color:${COLORES[i % COLORES.length]};font-size:${14 + Math.random() * 14}px`
    s.addEventListener('animationend', () => s.remove())
    document.body.appendChild(s)
  }
}

export function explotarDesde(e, n) {
  const r = e.currentTarget.getBoundingClientRect()
  explotar(r.left + r.width / 2, r.top + r.height / 2, n)
}

// Número que sube hasta su valor
export function useContar(meta, ms = 1100) {
  const [v, setV] = useState(sinMovimiento() ? meta : 0)
  useEffect(() => {
    if (sinMovimiento()) { setV(meta); return }
    let id
    const t0 = performance.now()
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / ms)
      setV(Math.round(meta * (1 - (1 - k) ** 3)))
      if (k < 1) id = requestAnimationFrame(paso)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [meta, ms])
  return v
}

// Texto que se escribe solo; tocar lo muestra completo
export function useEscribir(texto) {
  const [n, setN] = useState(sinMovimiento() ? texto.length : 0)
  useEffect(() => {
    if (n >= texto.length) return
    const id = setTimeout(() => setN((a) => a + 1), Math.min(35, 6000 / texto.length))
    return () => clearTimeout(id)
  }, [n, texto])
  return [n, () => setN(texto.length)]
}
