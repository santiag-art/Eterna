import { useEffect, useRef, useState } from 'react'
import { INICIO } from './datos'
import { cicloMensual, diasJuntos, tiempoJuntos, ultimo18 } from './fechas'
import { listar } from './recuerdos'
import { compartir } from './archivos'
import Chips from './Chips'

export const W = 1080
export const H = 1920
export const ESTILOS = {
  Noche: { fondo: ['#1b1030', '#0f0a18'], brillo: '#4a2a80', texto: '#ffffff', acento: '#cdb4f6', marco: '#ffffff' },
  Lila: { fondo: ['#f3eaff', '#cdb4f6'], brillo: '#ffffff', texto: '#2a1a35', acento: '#7b4bb7', marco: '#ffffff' },
  Rosa: { fondo: ['#fff0f8', '#f4a9d0'], brillo: '#ffffff', texto: '#3a1030', acento: '#8b2fa8', marco: '#ffffff' },
}
const ADORNOS = ['✦', '♥', '✿', '☾', '★']
export const SERIF = '"Dancing Script", cursive'
export const SANS = '"Nunito Variable", system-ui, sans-serif'

export const cargarImagen = (src) => new Promise((ok, mal) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = () => mal(new Error('No se pudo leer la foto'))
  i.src = src
})

// Escribe un texto centrado y lo achica si no cabe
export function texto(ctx, t, y, tam, fuente, peso, color, ancho = W - 160) {
  let n = tam
  ctx.font = `${peso} ${n}px ${fuente}`
  while (ctx.measureText(t).width > ancho && n > 20) { n -= 2; ctx.font = `${peso} ${n}px ${fuente}` }
  ctx.fillStyle = color
  ctx.fillText(t, W / 2, y)
}

async function dibujar(c, { estilo, foto, frase, hoy, plantilla }) {
  const e = ESTILOS[estilo]
  const ctx = c.getContext('2d')
  await Promise.all([document.fonts.load(`700 100px ${SERIF}`), document.fonts.load(`800 100px ${SANS}`)]).catch(() => {})
  const img = foto ? await cargarImagen(foto) : null

  const fondo = ctx.createLinearGradient(0, 0, 0, H)
  fondo.addColorStop(0, e.fondo[0]); fondo.addColorStop(1, e.fondo[1])
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H)
  const luz = ctx.createRadialGradient(W, 0, 0, W, 0, 1100)
  luz.addColorStop(0, e.brillo); luz.addColorStop(1, 'transparent')
  ctx.globalAlpha = 0.7; ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1

  // Adornos en posiciones fijas, para que la tarjeta salga igual cada vez
  ctx.textAlign = 'center'; ctx.fillStyle = e.acento
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.18 + (i % 4) * 0.08
    ctx.font = `${30 + (i % 5) * 14}px ${SANS}`
    ctx.fillText(ADORNOS[i % ADORNOS.length], (i * 397 + 120) % W, 90 + ((i * 263) % (H - 180)))
  }
  ctx.globalAlpha = 1

  const dias = diasJuntos(hoy)
  const t = tiempoJuntos(hoy)
  const plural = (v, uno, varios) => `${v} ${v === 1 ? uno : varios}`
  const desde = new Date(INICIO.anio, INICIO.mes - 1, INICIO.dia).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })

  // Plantilla "Cada 18": celebra el último 18 (mes cumplido o aniversario); si no hay, queda la de días juntos
  const u = plantilla === 'Cada 18' ? ultimo18(hoy) : null
  const d = u ? {
    titulo: u.aniversario ? 'Feliz aniversario' : '¡Cumplimos!',
    grande: String(u.aniversario ? u.meses / 12 : u.meses),
    unidad: u.aniversario ? `${u.meses / 12 === 1 ? 'año' : 'años'} juntos` : `${u.meses === 1 ? 'mes' : 'meses'} juntos`,
    linea1: `${u.dias} días de amor`,
    linea2: u.fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }),
    anillo: 1,
  } : {
    titulo: 'Nuestro tiempo', grande: String(dias), unidad: 'días juntos',
    linea1: `${plural(t.anios, 'año', 'años')}, ${plural(t.meses, 'mes', 'meses')} y ${plural(t.dias, 'día', 'días')}`,
    linea2: `desde el ${desde}`, anillo: null,
  }

  texto(ctx, d.titulo, 300, u?.aniversario ? 130 : 110, SERIF, 700, e.acento)
  if (u && !img) texto(ctx, '♥ ✦ ♥', 390, 60, SANS, 700, e.acento)

  if (img) {
    // Polaroid inclinada con cinta
    ctx.save()
    ctx.translate(W / 2, 820); ctx.rotate(-0.04)
    ctx.shadowColor = 'rgb(0 0 0 / .35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24
    ctx.fillStyle = e.marco; ctx.fillRect(-390, -440, 780, 880)
    ctx.shadowColor = 'transparent'
    const lado = 700
    const k = Math.max(lado / img.width, lado / img.height)
    ctx.beginPath(); ctx.rect(-350, -400, lado, lado); ctx.clip()
    ctx.drawImage(img, -350 + (lado - img.width * k) / 2, -400 + (lado - img.height * k) / 2, img.width * k, img.height * k)
    ctx.restore()
    ctx.save()
    ctx.translate(W / 2, 385); ctx.rotate(0.05); ctx.fillStyle = e.acento; ctx.globalAlpha = 0.6; ctx.fillRect(-90, -28, 180, 56)
    ctx.restore()
    texto(ctx, d.grande, 1485, 210, SANS, 800, e.acento, 700)
    texto(ctx, d.unidad, 1565, 64, SANS, 700, e.texto)
  } else {
    // Sin foto: anillo con los días que lleva el mes
    const ciclo = cicloMensual(hoy)
    ctx.lineWidth = 34; ctx.lineCap = 'round'
    ctx.strokeStyle = e.acento; ctx.globalAlpha = 0.25
    ctx.beginPath(); ctx.arc(W / 2, 860, 300, 0, Math.PI * 2); ctx.stroke()
    ctx.globalAlpha = 1
    ctx.beginPath(); ctx.arc(W / 2, 860, 300, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (d.anillo ?? ciclo.pasados / ciclo.total)); ctx.stroke()
    texto(ctx, d.grande, 900, 230, SANS, 800, e.acento, 460)
    texto(ctx, d.unidad, 990, 64, SANS, 700, e.texto)
  }
  const base = img ? 1645 : 1330
  texto(ctx, d.linea1, base, 54, SANS, 700, e.texto)
  texto(ctx, d.linea2, base + 64, 40, SANS, 600, e.texto)
  if (frase.trim()) texto(ctx, frase.trim(), base + 140, 76, SERIF, 700, e.acento)
}

export default function Tarjeta({ hoy }) {
  const lienzo = useRef(null)
  const [estilo, setEstilo] = useState('Noche')
  // El día 18 abre directo con la plantilla de celebración
  const [plantilla, setPlantilla] = useState(() => (ultimo18(hoy)?.hoyEs ? 'Cada 18' : 'Días juntos'))
  const [fotos, setFotos] = useState([])
  const [foto, setFoto] = useState(null)
  const [frase, setFrase] = useState('')
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    listar().then((l) => setFotos(l.flatMap((r) => r.fotos ?? (r.foto ? [r.foto] : [])).slice(0, 40))).catch(() => {})
  }, [])

  useEffect(() => {
    let vigente = true
    const id = setTimeout(() => {
      dibujar(lienzo.current, { estilo, foto, frase, hoy, plantilla }).catch(() => vigente && setAviso('No se pudo cargar esa foto. Elige otra.'))
    }, 150)
    return () => { vigente = false; clearTimeout(id) }
  }, [estilo, foto, frase, hoy, plantilla])

  async function enviar() {
    setAviso('')
    lienzo.current.toBlob(async (blob) => {
      if (!blob) return setAviso('No se pudo crear la imagen. Inténtalo otra vez.')
      try { await compartir(blob, plantilla === 'Cada 18' ? 'nuestro-18.png' : 'nuestro-tiempo.png') } catch { setAviso('No se pudo compartir. Inténtalo otra vez.') }
    }, 'image/png')
  }

  return (
    <>
      <section className="tarjeta flex flex-col items-center gap-3">
        <h2 className="font-bold">Tarjeta para tus historias</h2>
        <canvas ref={lienzo} width={W} height={H} className="rounded-2xl" aria-label="Vista previa de la tarjeta"
          style={{ maxWidth: '100%', maxHeight: '62dvh' }} />
      </section>
      <section className="tarjeta flex flex-col gap-3">
        <p className="etiqueta">Plantilla</p>
        <Chips opciones={['Días juntos', 'Cada 18']} valor={plantilla} alElegir={setPlantilla} />
        {plantilla === 'Cada 18' && <p className="text-center text-xs opacity-70">Celebra el último 18: los meses cumplidos o, en enero, el aniversario.</p>}
        <p className="etiqueta">Estilo</p>
        <Chips opciones={Object.keys(ESTILOS)} valor={estilo} alElegir={setEstilo} />
        <p className="etiqueta">Foto</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button className="chip shrink-0 self-center" aria-pressed={foto === null} onClick={() => setFoto(null)}>Sin foto</button>
          {fotos.map((f, i) => (
            <button key={i} aria-label={`Foto ${i + 1}`} aria-pressed={foto === f} onClick={() => setFoto(f)}
              className={`shrink-0 rounded-xl ${foto === f ? 'ring-2 ring-[var(--acento)] ring-offset-2' : 'opacity-80'}`}>
              <img src={f} alt="" className="size-14 rounded-xl object-cover" />
            </button>
          ))}
        </div>
        {!fotos.length && <p className="text-sm opacity-70">Cuando guardes recuerdos con fotos, podrás elegir una aquí.</p>}
        <input className="campo" maxLength={40} placeholder="Frase (opcional)" aria-label="Frase" value={frase} onChange={(e) => setFrase(e.target.value)} />
        <button className="boton" onClick={enviar}>Compartir o guardar imagen</button>
        <p role="status" className="text-center text-sm text-acento">{aviso}</p>
      </section>
    </>
  )
}
