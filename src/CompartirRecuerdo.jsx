import { useEffect, useRef, useState } from 'react'
import { compartir } from './archivos'
import { diasJuntos } from './fechas'
import { portadaDe } from './recuerdos'
import { cargarImagen, ESTILOS, H, SANS, SERIF, W } from './Tarjeta'
import Chips from './Chips'

const ADORNOS = ['✦', '♥', '✿', '☾', '★']

// Parte un texto en líneas que quepan en `ancho`; si sobra, la última termina en "…"
function lineas(ctx, t, ancho, max) {
  const palabras = String(t).replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  const out = []
  let actual = ''
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p
    if (ctx.measureText(prueba).width <= ancho || !actual) actual = prueba
    else { out.push(actual); actual = p }
  }
  if (actual) out.push(actual)
  if (out.length > max) {
    out.length = max
    let u = out[max - 1]
    while (u.length > 1 && ctx.measureText(`${u}…`).width > ancho) u = u.slice(0, -1)
    out[max - 1] = `${u.trimEnd()}…`
  }
  return out
}

async function dibujar(c, r, estilo) {
  const e = ESTILOS[estilo]
  const ctx = c.getContext('2d')
  await Promise.all([document.fonts.load(`700 100px ${SERIF}`), document.fonts.load(`700 100px ${SANS}`)]).catch(() => {})
  const src = portadaDe(r)
  const img = src ? await cargarImagen(src).catch(() => null) : null

  const fondo = ctx.createLinearGradient(0, 0, 0, H)
  fondo.addColorStop(0, e.fondo[0]); fondo.addColorStop(1, e.fondo[1])
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H)
  const luz = ctx.createRadialGradient(W, 0, 0, W, 0, 1100)
  luz.addColorStop(0, e.brillo); luz.addColorStop(1, 'transparent')
  ctx.globalAlpha = 0.7; ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = e.acento
  for (let i = 0; i < 22; i++) {
    ctx.globalAlpha = 0.14 + (i % 4) * 0.05
    ctx.font = `${34 + (i % 3) * 14}px ${SANS}`
    ctx.fillText(ADORNOS[i % ADORNOS.length], (i * 397) % W, ((i * 613) % (H - 200)) + 100)
  }
  ctx.globalAlpha = 1

  // Polaroid inclinada con cinta
  ctx.save()
  ctx.translate(W / 2, 620); ctx.rotate(-0.035)
  ctx.shadowColor = 'rgb(0 0 0 / .35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24
  ctx.fillStyle = e.marco; ctx.fillRect(-400, -450, 800, 900)
  ctx.shadowColor = 'transparent'
  const lado = 720
  ctx.save()
  ctx.beginPath(); ctx.rect(-360, -410, lado, lado); ctx.clip()
  if (img) {
    const k = Math.max(lado / img.width, lado / img.height)
    ctx.drawImage(img, -360 + (lado - img.width * k) / 2, -410 + (lado - img.height * k) / 2, img.width * k, img.height * k)
  } else {
    ctx.fillStyle = '#f5effd'; ctx.fillRect(-360, -410, lado, lado)
    ctx.fillStyle = '#7b4bb7'; ctx.font = `300px ${SANS}`; ctx.fillText('♡', 0, -10)
  }
  ctx.restore()
  ctx.restore()
  ctx.save(); ctx.translate(W / 2, 185); ctx.rotate(0.05); ctx.fillStyle = e.acento; ctx.globalAlpha = 0.6; ctx.fillRect(-90, -28, 180, 56); ctx.restore()

  // Título (hasta 2 líneas), fecha, día juntos y un pedazo de la nota
  let tam = 104
  ctx.font = `700 ${tam}px ${SERIF}`
  let tl = lineas(ctx, r.titulo, W - 180, 2)
  while (tl.some((l) => ctx.measureText(l).width > W - 180) && tam > 60) { tam -= 4; ctx.font = `700 ${tam}px ${SERIF}`; tl = lineas(ctx, r.titulo, W - 180, 2) }
  ctx.fillStyle = e.acento
  let y = 1215
  for (const l of tl) { ctx.fillText(l, W / 2, y); y += tam + 8 }
  y += 4
  const fecha = new Date(`${r.fecha}T12:00:00`)
  ctx.fillStyle = e.texto; ctx.font = `700 46px ${SANS}`
  ctx.fillText(fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, y + 20)
  const dj = diasJuntos(fecha)
  if (dj > 0) { ctx.globalAlpha = 0.8; ctx.font = `600 38px ${SANS}`; ctx.fillText(`Día ${dj} de nosotros ♡`, W / 2, y + 78); ctx.globalAlpha = 1 }
  if (r.nota?.trim()) {
    ctx.font = `600 44px ${SANS}`; ctx.fillStyle = e.texto
    let ny = y + 170
    for (const l of lineas(ctx, `“${r.nota.trim()}”`, W - 220, 4)) { ctx.fillText(l, W / 2, ny); ny += 58 }
  }
  ctx.fillStyle = e.acento; ctx.font = `700 40px ${SANS}`
  ctx.fillText('Nuestra historia ♡', W / 2, H - 80)
}

export default function CompartirRecuerdo({ recuerdo, alVolver }) {
  const [estilo, setEstilo] = useState('Noche')
  const [aviso, setAviso] = useState('')
  const lienzo = useRef(null)

  useEffect(() => {
    let vivo = true
    dibujar(lienzo.current, recuerdo, estilo).catch(() => vivo && setAviso('No se pudo preparar la imagen'))
    return () => { vivo = false }
  }, [recuerdo, estilo])

  function enviar() {
    lienzo.current.toBlob(async (blob) => {
      if (!blob) return setAviso('No se pudo crear la imagen')
      try { await compartir(blob, `recuerdo-${recuerdo.fecha}.png`) } catch { setAviso('No se pudo compartir. Prueba de nuevo.') }
    }, 'image/png')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center gap-2 overflow-y-auto">
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <canvas ref={lienzo} width={W} height={H} aria-label="Vista previa de la tarjeta del recuerdo" className="max-h-full max-w-full rounded-xl" style={{ aspectRatio: `${W} / ${H}`, height: 'min(100%, 55dvh)' }} />
      </div>
      <Chips opciones={Object.keys(ESTILOS)} valor={estilo} alElegir={setEstilo} />
      {aviso && <p role="alert" className="text-sm text-[#cdb4f6]">{aviso}</p>}
      <button className="boton" onClick={enviar}>Compartir o guardar imagen</button>
      <button className="min-h-11 px-3 text-sm underline" onClick={alVolver}>Volver al recuerdo</button>
    </div>
  )
}
