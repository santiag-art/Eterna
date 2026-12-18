import { useState } from 'react'
import { escribir, leer } from './guardado'
import { compartir } from './archivos'
import { guardar, guardarSticker, guardarVoz, listar, listarStickers, listarVoces } from './recuerdos'

const CLAVES = ['cupones', 'suenos', 'viajes', 'peliculas', 'logros', 'medallas', 'buzon', 'gratitud', 'cita', 'cumpleVisto', 'lugares', 'canciones', 'capsulas', 'respuestas', 'bienvenida', 'rascados', 'quizSorpresa', 'contenido', 'letra', 'memorama', 'rompecabezas', 'citaPlan']

export default function Respaldo() {
  const [aviso, setAviso] = useState('')

  async function exportar() {
    const otros = Object.fromEntries(CLAVES.map((k) => [k, leer(k, null)]))
    const copia = JSON.stringify({ recuerdos: (await listar()).map(({ mini, ...r }) => r), voces: await listarVoces(), stickers: await listarStickers(), otros })
    const blob = new Blob([copia], { type: 'application/json' })
    await compartir(blob, 'nuestros-recuerdos.json')
  }

  async function importar(e) {
    try {
      const datos = JSON.parse(await e.target.files[0].text())
      const validos = datos.recuerdos.filter((r) => r.id && r.titulo && typeof r.fecha === 'string')
      for (const r of validos) await guardar(r)
      for (const v of datos.voces ?? []) if (v.id && v.audio) await guardarVoz(v)
      for (const s of datos.stickers ?? []) if (s.id && s.imagen) await guardarSticker(s)
      for (const k of CLAVES) if (datos.otros?.[k] != null) escribir(k, datos.otros[k])
      setAviso(`Copia recuperada. Recuerdos: ${validos.length}.${datos.otros?.contenido ? ' Cierra y vuelve a abrir la app para ver los textos.' : ''}`)
    } catch { setAviso('Ese archivo no es una copia válida') }
  }

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="font-bold">Copia de seguridad</h2>
      <button className="boton" onClick={exportar}>Guardar copia</button>
      <label className="text-sm">Recuperar copia
        <input type="file" accept=".json,application/json" onChange={importar} className="mt-1 block" />
      </label>
      <p className="text-sm text-acento" role="status">{aviso}</p>
    </section>
  )
}
