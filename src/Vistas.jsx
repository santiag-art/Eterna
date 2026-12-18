import { useState } from 'react'
import { compartir, crearLibro } from './archivos'

const fotosDe = (r) => r.fotos ?? (r.foto ? [r.foto] : [])

export function AntesDespues({ lista }) {
  const pares = lista.filter((r) => fotosDe(r).length >= 2)
  if (!pares.length) return <p className="tarjeta">Guarda un recuerdo con dos fotos: la primera será el "antes" y la última el "después".</p>
  return pares.map((r) => (
    <section key={r.id} className="tarjeta">
      <h2 className="mb-2 font-bold">{r.titulo}</h2>
      <div className="grid grid-cols-2 gap-2">
        {[['Antes', fotosDe(r)[0]], ['Después', fotosDe(r).at(-1)]].map(([t, src]) => (
          <figure key={t}><img src={src} alt={t} className="aspect-square w-full rounded-xl object-cover" /><figcaption className="text-center text-sm">{t}</figcaption></figure>
        ))}
      </div>
    </section>
  ))
}

export function NuestroAnio({ lista, hoy }) {
  const [anio, setAnio] = useState(hoy.getFullYear())
  const [aviso, setAviso] = useState('')
  const del = lista.filter((r) => r.fecha.startsWith(String(anio)))
  const fotos = del.flatMap(fotosDe)

  async function exportar() {
    setAviso('Creando el libro…')
    try {
      await compartir(await crearLibro(lista), 'nuestro-libro.pdf')
      setAviso('')
    } catch { setAviso('No se pudo crear el PDF. Inténtalo otra vez.') }
  }

  return (
    <>
      <section className="tarjeta text-center">
        <div className="flex items-center justify-between text-2xl">
          <button aria-label="Año anterior" onClick={() => setAnio(anio - 1)}>‹</button>
          <h2 className="titulo">{anio}</h2>
          <button aria-label="Año siguiente" onClick={() => setAnio(anio + 1)}>›</button>
        </div>
        <p>Recuerdos: {del.length} · Fotos: {fotos.length}</p>
        <ul className="mt-3">{[...del].reverse().map((r) => <li key={r.id}>♡ {r.titulo}</li>)}</ul>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {fotos.slice(0, 9).map((s, i) => <img key={i} src={s} alt="" className="aspect-square rounded-xl object-cover" />)}
        </div>
      </section>
      <button className="boton" disabled={!lista.length} onClick={exportar}>Exportar "nuestro libro" en PDF</button>
      <p role="status" className="text-center">{aviso}</p>
    </>
  )
}
