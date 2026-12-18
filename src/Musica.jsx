import { useState } from 'react'
import { escribir, leer } from './guardado'
import { incrustar } from './incrustar'
import { diasJuntos } from './fechas'

function Reproductor({ cancion }) {
  const [abierto, setAbierto] = useState(false)
  const pieza = incrustar(cancion.enlace)
  const enlace = /^https:\/\//.test(cancion.enlace)

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {pieza && <button className="chip" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
          {abierto ? 'Cerrar reproductor' : `▶ Escuchar aquí (${pieza.plataforma})`}
        </button>}
        {enlace && <a className="inline-block py-3 text-sm text-acento underline" href={cancion.enlace} target="_blank" rel="noreferrer">{pieza ? `Abrir en ${pieza.plataforma}` : 'Escuchar'}</a>}
      </div>
      {pieza && abierto && (
        <div className="mt-3 overflow-hidden rounded-2xl">
          {navigator.onLine === false && <p className="mb-2 text-sm opacity-70">Necesita internet para sonar.</p>}
          <iframe title={`Reproductor: ${cancion.titulo}`} src={pieza.src} loading="lazy"
            allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full border-0" style={pieza.alto ? { height: pieza.alto } : { aspectRatio: '16 / 9' }} />
        </div>
      )}
    </>
  )
}

export default function Musica({ hoy }) {
  const [lista, setLista] = useState(() => leer('canciones', []))
  const [f, setF] = useState({ titulo: '', enlace: '', recuerdo: '' })
  const cambiar = (l) => { setLista(l); escribir('canciones', l) }
  const campo = (k, extra) => <input className="campo" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...extra} />
  const nueva = incrustar(f.enlace)
  const sonoras = lista.filter((c) => incrustar(c.enlace))
  const delDia = sonoras.length ? sonoras[Math.abs(diasJuntos(hoy ?? new Date())) % sonoras.length] : null

  function agregar(e) {
    e.preventDefault()
    cambiar([...lista, { ...f, id: Date.now() }])
    setF({ titulo: '', enlace: '', recuerdo: '' })
  }

  return (
    <>
      {delDia && (
        <section className="nota">
          <p className="etiqueta">Canción de hoy</p>
          <p className="mt-1 text-lg font-bold">♪ {delDia.titulo}</p>
          {delDia.recuerdo && <p>{delDia.recuerdo}</p>}
          <Reproductor key={delDia.id} cancion={delDia} />
        </section>
      )}
      <form className="tarjeta flex flex-col gap-2" onSubmit={agregar}>
        {campo('titulo', { required: true, placeholder: 'Canción y artista' })}
        {campo('enlace', { type: 'url', placeholder: 'Enlace de Spotify o YouTube' })}
        {f.enlace && <p className="text-sm text-acento">{nueva ? `${nueva.plataforma}: se podrá escuchar aquí mismo ✓` : 'Este enlace se abrirá en otra app (no se puede escuchar aquí).'}</p>}
        {campo('recuerdo', { placeholder: '¿Qué nos recuerda?' })}
        <button className="boton">Agregar canción</button>
      </form>
      {lista.map((c) => (
        <div key={c.id} className="tarjeta">
          <p className="font-bold">♪ {c.titulo}</p>
          <p>{c.recuerdo}</p>
          <Reproductor cancion={c} />
          <div className="mt-2 flex justify-end">
            <button className="min-h-11 min-w-11" aria-label="Borrar" onClick={() => confirm('¿Borrar?') && cambiar(lista.filter((x) => x.id !== c.id))}>✕</button>
          </div>
        </div>
      ))}
    </>
  )
}
