import { useEffect, useRef, useState } from 'react'
import { borrarVoz, guardarVoz, listarVoces } from './recuerdos'
import { compartir } from './archivos'

const iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
const bonita = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
const tiempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const aBlob = (url) => fetch(url).then((r) => r.blob())
const aURL = (blob) => new Promise((ok, mal) => {
  const r = new FileReader()
  r.onload = () => ok(r.result)
  r.onerror = () => mal(r.error)
  r.readAsDataURL(blob)
})
const extension = (tipo) => (tipo.includes('mp4') || tipo.includes('m4a') || tipo.includes('aac') ? 'm4a' : tipo.includes('mpeg') ? 'mp3' : 'webm')
const LIMITE = 180

function Reproductor({ src }) {
  const audio = useRef()
  const [suena, setSuena] = useState(false)
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(0)
  const largo = Number.isFinite(dur) ? dur : 0

  function alternar() {
    const a = audio.current
    if (!a.paused) return a.pause()
    document.querySelectorAll('audio').forEach((x) => x !== a && x.pause())
    a.play().catch(() => {})
  }

  return (
    <div className="flex items-center gap-3">
      <audio ref={audio} src={src} preload="metadata"
        onPlay={() => setSuena(true)} onPause={() => setSuena(false)}
        onEnded={() => { setSuena(false); setT(0) }}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} />
      <button className="boton flex size-12 flex-none items-center justify-center !p-0" aria-label={suena ? 'Pausar' : 'Reproducir'} onClick={alternar}>
        {suena ? '❚❚' : '▶'}
      </button>
      <div className="flex-1">
        <input type="range" min="0" max={largo || 1} step="0.1" value={Math.min(t, largo || 1)} aria-label="Posición del audio"
          className="w-full accent-[#7b4bb7]"
          onChange={(e) => { audio.current.currentTime = +e.target.value; setT(+e.target.value) }} />
        <div className="flex justify-between text-xs opacity-70"><span>{tiempo(t)}</span><span>{tiempo(largo)}</span></div>
      </div>
    </div>
  )
}

function Grabadora({ alGuardar }) {
  const [estado, setEstado] = useState('listo')
  const [seg, setSeg] = useState(0)
  const [grabado, setGrabado] = useState(null)
  const [titulo, setTitulo] = useState('')
  const [aviso, setAviso] = useState('')
  const grabador = useRef()
  const trozos = useRef([])
  const reloj = useRef()
  const flujo = useRef()

  useEffect(() => () => { clearInterval(reloj.current); flujo.current?.getTracks().forEach((p) => p.stop()) }, [])
  useEffect(() => { if (estado === 'grabando' && seg >= LIMITE) grabador.current?.stop() }, [seg, estado])

  async function empezar() {
    setAviso('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setAviso('Este navegador no puede grabar audio.')
    try {
      const f = await navigator.mediaDevices.getUserMedia({ audio: true })
      flujo.current = f
      const tipo = ['audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t))
      const m = new MediaRecorder(f, tipo ? { mimeType: tipo } : undefined)
      trozos.current = []
      m.ondataavailable = (e) => e.data.size && trozos.current.push(e.data)
      m.onstop = async () => {
        clearInterval(reloj.current)
        f.getTracks().forEach((p) => p.stop())
        const blob = new Blob(trozos.current, { type: m.mimeType || tipo || 'audio/mp4' })
        try { setGrabado({ blob, url: await aURL(blob) }); setEstado('revisar') } catch { setAviso('No se pudo guardar la grabación'); setEstado('listo') }
      }
      grabador.current = m
      m.start()
      setSeg(0)
      setEstado('grabando')
      reloj.current = setInterval(() => setSeg((s) => s + 1), 1000)
    } catch { setAviso('No pude usar el micrófono. Revisa el permiso del iPhone para esta app e inténtalo otra vez.') }
  }

  async function guardar() {
    await alGuardar({ id: Date.now(), de: 'ella', titulo: titulo.trim() || 'Mi audio', fecha: iso(new Date()), audio: grabado.url })
    setGrabado(null); setTitulo(''); setEstado('listo')
  }

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="etiqueta">Grábale un audio</h2>
      {estado === 'listo' && <button className="boton" onClick={empezar}>● Empezar a grabar</button>}
      {estado === 'grabando' && (
        <>
          <p className="text-center text-3xl font-extrabold text-acento tabular-nums" role="timer">{tiempo(seg)}</p>
          <button className="boton" onClick={() => grabador.current?.stop()}>■ Terminar</button>
        </>
      )}
      {estado === 'revisar' && grabado && (
        <>
          <Reproductor src={grabado.url} />
          <input className="campo" placeholder="Ponle un título" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          <button className="boton" onClick={guardar}>Guardar en la app</button>
          <button onClick={() => compartir(grabado.blob, `audio-para-mi-pareja.${extension(grabado.blob.type)}`)} className="font-semibold text-acento underline">Enviárselo por WhatsApp</button>
          <button className="text-sm opacity-60" onClick={() => { setGrabado(null); setEstado('listo') }}>Descartar y grabar otra vez</button>
        </>
      )}
      <p role="alert" className="text-sm text-acento">{aviso}</p>
    </section>
  )
}

export default function Voces() {
  const [lista, setLista] = useState([])
  const [aviso, setAviso] = useState('')
  const cargar = () => listarVoces().then(setLista).catch(() => setAviso('No se pudieron cargar los audios'))
  useEffect(() => { cargar() }, [])

  async function guardar(v) {
    try { await guardarVoz(v); setAviso(''); cargar() } catch { setAviso('No se pudo guardar. Revisa el espacio del celular.') }
  }
  async function borrar(id) {
    if (!confirm('¿Borrar este audio?')) return
    await borrarVoz(id)
    cargar()
  }
  const enviar = async (v) => compartir(await aBlob(v.audio), `audio-para-mi-pareja.${extension(v.audio.slice(5, v.audio.indexOf(';')))}`)

  return (
    <>
      {aviso && <p role="alert" className="text-acento">{aviso}</p>}
      {lista.length === 0 && <p className="tarjeta text-center">Aquí aparecerán los audios que te deje y los que grabes tú.</p>}
      {lista.map((v) => (
        <section key={v.id} className="tarjeta aparece flex flex-col gap-3">
          <div>
            <p className="etiqueta">{v.de === 'el' ? 'Para ti ♡' : 'Grabado por ti'}</p>
            <h2 className="text-lg font-bold">{v.titulo}</h2>
            <p className="text-xs opacity-60">{bonita(v.fecha)}</p>
          </div>
          <Reproductor src={v.audio} />
          {v.de === 'ella' && (
            <div className="flex justify-between text-sm">
              <button className="font-semibold text-acento underline" onClick={() => enviar(v)}>Enviar por WhatsApp</button>
              <button className="opacity-60" onClick={() => borrar(v.id)}>Borrar</button>
            </div>
          )}
        </section>
      ))}
      <Grabadora alGuardar={guardar} />
    </>
  )
}
