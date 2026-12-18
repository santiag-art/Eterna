import { useState } from 'react'
import { escribir, leer } from './guardado'
import { PIN_ADMIN, validar } from './datos'
import { guardar, guardarSticker, guardarVoz, listar, listarStickers, listarVoces } from './recuerdos'

const PIN = PIN_ADMIN
const LISTAS = ['buzon', 'gratitud', 'suenos', 'viajes', 'peliculas', 'logros', 'medallas']

// Las listas se suman a lo que ya hay, sin repetir ni borrar lo que ella escribió
function sumar(clave, nuevos, campo) {
  const actual = leer(clave, [])
  const extra = nuevos.filter((n) => !actual.some((a) => a[campo] === n[campo]))
  escribir(clave, [...actual, ...extra.map((n, i) => ({ ...n, id: Date.now() + i }))])
}

const esTexto = (t) => typeof t === 'string' && t.trim() !== ''
const esDato = (s, tipo) => typeof s === 'string' && s.startsWith(`data:${tipo}/`)
const esFecha = (f) => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f)
const hoyIso = () => { const f = new Date(); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}` }

export default function Secreto({ alCerrar }) {
  const [pin, setPin] = useState('')
  const [aviso, setAviso] = useState('')

  async function importar(e) {
    try {
      const archivo = JSON.parse(await e.target.files[0].text())
      const listas = LISTAS.filter((k) => Object.hasOwn(archivo, k))
      const { canciones, voces, recuerdos, stickers, ...textos } = Object.fromEntries(Object.entries(archivo).filter(([k]) => !LISTAS.includes(k)))
      // Primero se revisa todo; solo si está bien se guarda
      for (const k of listas) if (!Array.isArray(archivo[k]) || !archivo[k].every(esTexto)) throw new Error(`Revisa la sección "${k}" del archivo`)
      if (canciones !== undefined && !(Array.isArray(canciones) && canciones.every((c) => esTexto(c?.titulo)))) throw new Error('Revisa la sección "canciones" del archivo')
      if (voces !== undefined && !(Array.isArray(voces) && voces.length && voces.every((v) => esTexto(v?.titulo) && esDato(v?.audio, 'audio') && (v.fecha === undefined || esFecha(v.fecha))))) throw new Error('Revisa la sección "voces" del archivo')
      if (recuerdos !== undefined && !(Array.isArray(recuerdos) && recuerdos.length && recuerdos.every((r) => esTexto(r?.titulo) && esFecha(r?.fecha) && (r.fotos === undefined || (Array.isArray(r.fotos) && r.fotos.every((f) => esDato(f, 'image'))))))) throw new Error('Revisa la sección "recuerdos" del archivo')
      if (stickers !== undefined && !(Array.isArray(stickers) && stickers.length && stickers.every((s) => esTexto(s?.titulo) && esDato(s?.imagen, 'image')))) throw new Error('Revisa la sección "stickers" del archivo')
      const nuevo = Object.keys(textos).length ? validar(textos) : {}
      if (!listas.length && !canciones && !voces && !recuerdos && !stickers && !Object.keys(nuevo).length) throw new Error('El archivo está vacío')

      let i = 0
      if (voces) {
        const ya = await listarVoces()
        for (const v of voces) {
          if (ya.some((x) => x.de === 'el' && x.titulo === v.titulo)) continue
          await guardarVoz({ id: Date.now() + i++, de: 'el', titulo: v.titulo, fecha: v.fecha ?? hoyIso(), audio: v.audio })
        }
      }
      if (stickers) {
        const ya = await listarStickers()
        for (const s of stickers) {
          if (ya.some((x) => x.titulo === s.titulo)) continue
          await guardarSticker({ id: Date.now() + i++, titulo: s.titulo, imagen: s.imagen })
        }
      }
      if (recuerdos) {
        const ya = await listar()
        for (const r of recuerdos) {
          if (ya.some((x) => x.titulo === r.titulo && x.fecha === r.fecha)) continue
          const lugar = Number.isFinite(r.lugar?.lat) && Number.isFinite(r.lugar?.lng) ? { lat: r.lugar.lat, lng: r.lugar.lng } : undefined
          await guardar({ id: Date.now() + i++, titulo: r.titulo, fecha: r.fecha, nota: String(r.nota ?? ''), fotos: r.fotos ?? [], ...(lugar && { lugar }) })
        }
      }
      for (const k of listas) sumar(k, archivo[k].map((texto) => ({ texto, hecho: false })), 'texto')
      if (canciones) sumar('canciones', canciones.map((c) => ({ titulo: c.titulo, enlace: String(c.enlace ?? ''), recuerdo: String(c.recuerdo ?? '') })), 'titulo')
      escribir('contenido', { ...leer('contenido', {}), ...nuevo })
      if (!leer('contenido', null)) throw new Error('No se pudo guardar')
      if (nuevo.bienvenida || nuevo.fotoBienvenida) escribir('bienvenida', false)
      alert(`Importado: ${Object.keys(archivo).join(', ')}`)
      location.reload()
    } catch (err) { setAviso(err instanceof SyntaxError ? 'El archivo no es un JSON válido' : err.message) }
    e.target.value = ''
  }

  if (pin !== PIN) return (
    <section className="tarjeta flex flex-col gap-3">
      <input className="campo" type="password" inputMode="numeric" maxLength="4" aria-label="Clave" autoFocus
        value={pin} onChange={(e) => setPin(e.target.value)} />
      <button onClick={alCerrar}>Cerrar</button>
    </section>
  )

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="font-bold">Panel privado</h2>
      <label>Importar archivo
        <input type="file" accept=".json,application/json" className="mt-1 block" onChange={importar} />
      </label>
      <button className="boton" onClick={() => {
        escribir('bienvenida', false); escribir('cumpleVisto', null); escribir('estreno', false); escribir('rascados', []); escribir('cupones', []); escribir('quizSorpresa', false); escribir('memorama', {}); escribir('rompecabezas', {}); escribir('cita', ''); escribir('citaPlan', ''); setAviso('Lista: la bienvenida volverá a salir. Cierra la app.')
      }}>Dejar lista para entregar</button>
      <p role="status" className="text-sm text-acento">{aviso}</p>
      <button onClick={alCerrar}>Cerrar panel</button>
    </section>
  )
}
