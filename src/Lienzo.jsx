import { useEffect, useRef, useState } from 'react'
import { compartir } from './archivos'
import { borrarSticker, guardar, listar, listarStickers, reducir } from './recuerdos'
import { iso } from './Capsulas'
import Chips from './Chips'

const T = 900
const PALETA = [
  '#141014', '#4b4452', '#9a93a3', '#ffffff',
  '#4c2a85', '#7b4bb7', '#b794e8', '#cdb4f6',
  '#be185d', '#ec4899', '#f4a9d0', '#fde8f3',
  '#e11d48', '#f97316', '#facc15', '#fcd9b6',
  '#16a34a', '#86efac', '#14b8a6', '#38bdf8',
  '#2563eb', '#1e3a8a', '#92400e', '#78350f',
]
const GRUESOS = [['Fino', 6], ['Medio', 16], ['Grueso', 34]]
const TAMANOS = [['Pequeño', 140], ['Medio', 260], ['Grande', 420]]
const EMOJIS = ['💜', '🩷', '🌸', '✨', '🦋', '🌙', '⭐', '🎀', '🌷', '🍒', '🧸', '🐰', '🕊️', '🔥', '🌈', '🍓']
const MAX_PASOS = 12

export default function Lienzo() {
  const lienzo = useRef(null)
  const trazo = useRef(null)
  const pasos = useRef([])
  const imagenes = useRef(new Map())
  const [modo, setModo] = useState('Pincel')
  const [color, setColor] = useState('#7b4bb7')
  const [grueso, setGrueso] = useState(16)
  const [borrador, setBorrador] = useState(false)
  const [sticker, setSticker] = useState(null)
  const [tam, setTam] = useState(260)
  const [propios, setPropios] = useState([])
  const [fotos, setFotos] = useState([])
  const [titulo, setTitulo] = useState('')
  const [aviso, setAviso] = useState('')
  const [puedeDeshacer, setPuedeDeshacer] = useState(false)
  const [vacio, setVacio] = useState(true)

  const ctx = () => lienzo.current.getContext('2d', { willReadFrequently: true })
  useEffect(() => {
    const c = ctx()
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, T, T)
  }, [])
  useEffect(() => {
    listarStickers().then(setPropios).catch(() => {})
    listar().then((l) => setFotos(l.flatMap((r) => r.fotos ?? (r.foto ? [r.foto] : [])).slice(0, 40))).catch(() => {})
  }, [])

  function punto(e) {
    const r = lienzo.current.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * T) / r.width, y: ((e.clientY - r.top) * T) / r.height }
  }

  function paso() {
    pasos.current = [...pasos.current.slice(-(MAX_PASOS - 1)), ctx().getImageData(0, 0, T, T)]
    setPuedeDeshacer(true)
    setVacio(false)
    setAviso('')
  }

  const cargar = (src) => {
    if (!imagenes.current.has(src)) {
      imagenes.current.set(src, new Promise((ok, mal) => {
        const i = new Image()
        i.onload = () => ok(i)
        i.onerror = () => { imagenes.current.delete(src); mal(new Error('No se pudo leer la imagen')) }
        i.src = src
      }))
    }
    return imagenes.current.get(src)
  }

  async function pegar(p) {
    const c = ctx()
    try {
      if (sticker.valor) {
        c.font = `${tam}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
        c.textAlign = 'center'; c.textBaseline = 'middle'
        c.fillText(sticker.valor, p.x, p.y)
      } else {
        const img = await cargar(sticker.imagen)
        const k = Math.min(tam / img.width, tam / img.height)
        c.drawImage(img, p.x - (img.width * k) / 2, p.y - (img.height * k) / 2, img.width * k, img.height * k)
      }
    } catch { setAviso('No se pudo poner ese sticker.') }
  }

  function empezar(e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = punto(e)
    if (modo === 'Stickers' && !sticker) return setAviso('Elige un sticker primero.')
    paso()
    if (modo === 'Stickers') { pegar(p); return }
    const c = ctx()
    trazo.current = p
    // Un toque suelto deja un punto
    c.fillStyle = borrador ? '#ffffff' : color
    c.beginPath(); c.arc(p.x, p.y, grueso / 2, 0, Math.PI * 2); c.fill()
  }

  function mover(e) {
    if (!trazo.current) return
    const c = ctx()
    const p = punto(e)
    const a = trazo.current
    c.strokeStyle = borrador ? '#ffffff' : color
    c.lineWidth = grueso
    c.lineCap = 'round'; c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(a.x, a.y)
    c.quadraticCurveTo(a.x, a.y, (a.x + p.x) / 2, (a.y + p.y) / 2)
    c.stroke()
    trazo.current = p
  }

  const terminar = () => { trazo.current = null }

  function deshacer() {
    const ultimo = pasos.current.pop()
    if (ultimo) ctx().putImageData(ultimo, 0, 0)
    setPuedeDeshacer(pasos.current.length > 0)
  }

  function limpiar() {
    if (!confirm('¿Borrar todo el dibujo?')) return
    pasos.current = []
    const c = ctx()
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, T, T)
    setPuedeDeshacer(false); setVacio(true); setAviso('')
  }

  async function ponerFoto(src) {
    try {
      const img = await cargar(src)
      paso()
      const c = ctx()
      const k = Math.max(T / img.width, T / img.height)
      c.drawImage(img, (T - img.width * k) / 2, (T - img.height * k) / 2, img.width * k, img.height * k)
    } catch { setAviso('No se pudo cargar esa foto. Elige otra.') }
  }

  async function quitarSticker() {
    if (!sticker?.id || !confirm(`¿Quitar el sticker “${sticker.titulo}”?`)) return
    await borrarSticker(sticker.id)
    setPropios(propios.filter((x) => x.id !== sticker.id))
    setSticker(null)
  }

  const aBlob = () => new Promise((ok) => lienzo.current.toBlob(ok, 'image/png'))

  async function enviar() {
    setAviso('')
    const blob = await aBlob()
    if (!blob) return setAviso('No se pudo crear la imagen. Inténtalo otra vez.')
    try { await compartir(blob, 'dibujo-para-mi-pareja.png') } catch { setAviso('No se pudo compartir. Inténtalo otra vez.') }
  }

  async function guardarRecuerdo() {
    try {
      const dibujo = lienzo.current.toDataURL('image/jpeg', 0.85)
      await guardar({ id: Date.now(), titulo: titulo.trim() || 'Mi dibujo', fecha: iso(new Date()), nota: '', fotos: [dibujo], mini: await reducir(dibujo).catch(() => undefined) })
      setAviso('Guardado en Historia como recuerdo ♡')
    } catch { setAviso('No se pudo guardar. Inténtalo otra vez.') }
  }

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="font-bold">Dibuja algo para mí</h2>
      <canvas ref={lienzo} width={T} height={T} aria-label="Lienzo para dibujar"
        className="w-full rounded-2xl border border-[var(--borde)] bg-white shadow-inner" style={{ touchAction: 'none' }}
        onPointerDown={empezar} onPointerMove={mover} onPointerUp={terminar} onPointerCancel={terminar} />

      <Chips opciones={['Pincel', 'Stickers', 'Foto']} valor={modo} alElegir={setModo} />

      {modo === 'Pincel' && <>
        <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Colores">
          {PALETA.map((c) => (
            <button key={c} aria-label={`Color ${c}`} aria-pressed={!borrador && color === c} onClick={() => { setColor(c); setBorrador(false) }}
              className={`size-8 rounded-full border ${!borrador && color === c ? 'scale-110 border-transparent ring-2 ring-[var(--acento)] ring-offset-2' : 'border-[var(--borde)]'}`}
              style={{ background: c }} />
          ))}
          <label className="relative flex size-8 items-center justify-center overflow-hidden rounded-full border border-[var(--borde)] text-sm font-extrabold"
            style={{ background: 'conic-gradient(#f43f5e, #facc15, #22c55e, #38bdf8, #8b5cf6, #f43f5e)' }}>
            <span className="relative z-0 rounded-full bg-white px-1 text-[#141014]">+</span>
            <input type="color" aria-label="Elegir otro color" value={color} className="absolute inset-0 size-full cursor-pointer opacity-0"
              onChange={(e) => { setColor(e.target.value); setBorrador(false) }} />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Grosor">
          {GRUESOS.map(([n, g]) => <button key={n} className="chip" aria-pressed={grueso === g} onClick={() => setGrueso(g)}>{n}</button>)}
          <button className="chip" aria-pressed={borrador} onClick={() => setBorrador(!borrador)}>Borrador</button>
        </div>
      </>}

      {modo === 'Stickers' && <>
        <p className="etiqueta">Toca un sticker y luego toca el dibujo para pegarlo</p>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Stickers">
          {EMOJIS.map((v) => (
            <button key={v} aria-label={`Sticker ${v}`} aria-pressed={sticker?.valor === v} onClick={() => setSticker({ valor: v })}
              className={`size-11 rounded-xl text-2xl ${sticker?.valor === v ? 'bg-[var(--brillo)] ring-2 ring-[var(--acento)]' : ''}`}>{v}</button>
          ))}
        </div>
        {propios.length > 0 && <>
          <p className="etiqueta">Tus stickers</p>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Stickers propios">
            {propios.map((s) => (
              <button key={s.id} aria-label={`Sticker ${s.titulo}`} aria-pressed={sticker?.id === s.id} onClick={() => setSticker(s)}
                className={`size-14 rounded-xl p-1 ${sticker?.id === s.id ? 'bg-[var(--brillo)] ring-2 ring-[var(--acento)]' : ''}`}>
                <img src={s.imagen} alt="" className="size-full object-contain" />
              </button>
            ))}
          </div>
          {sticker?.id && <button className="text-sm opacity-70 underline" onClick={quitarSticker}>Quitar este sticker</button>}
        </>}
        <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Tamaño del sticker">
          {TAMANOS.map(([n, v]) => <button key={n} className="chip" aria-pressed={tam === v} onClick={() => setTam(v)}>{n}</button>)}
        </div>
      </>}

      {modo === 'Foto' && <>
        <p className="etiqueta">Pon una foto de fondo y dibuja o pega stickers encima</p>
        {fotos.length ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {fotos.map((f, i) => (
              <button key={i} aria-label={`Foto ${i + 1}`} onClick={() => ponerFoto(f)} className="shrink-0">
                <img src={f} alt="" className="size-16 rounded-xl object-cover" />
              </button>
            ))}
          </div>
        ) : <p className="text-sm opacity-70">Cuando guardes recuerdos con fotos, podrás elegir una aquí.</p>}
        <p className="text-sm opacity-70">La foto reemplaza lo que haya en el lienzo; si te arrepientes, toca “Deshacer”.</p>
      </>}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button className="chip" disabled={!puedeDeshacer} onClick={deshacer}>Deshacer</button>
        <button className="chip" disabled={vacio} onClick={limpiar}>Borrar todo</button>
      </div>
      <input className="campo" maxLength={60} placeholder="Título (opcional)" aria-label="Título del dibujo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      <button className="boton" disabled={vacio} onClick={enviar}>Enviárselo por WhatsApp</button>
      <button className="font-semibold text-acento underline disabled:opacity-50" disabled={vacio} onClick={guardarRecuerdo}>Guardarlo como recuerdo</button>
      <p role="status" className="text-center text-sm text-acento">{aviso}</p>
    </section>
  )
}
