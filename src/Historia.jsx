import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { borrar, comprimir, guardar, listar, portadaDe, reducir } from './recuerdos'
import Visor from './Visor'
import Chips from './Chips'
import Musica from './Musica'
import { AntesDespues, NuestroAnio } from './Vistas'
import Cielo from './Cielo'
import Tarjeta from './Tarjeta'
import Linea from './Linea'
import Galeria from './Galeria'

const Mapa = lazy(() => import('./Mapa'))
const SelectorLugar = lazy(() => import('./SelectorLugar'))

const iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
const bonita = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })

export default function Historia({ hoy }) {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(null)
  const [aviso, setAviso] = useState('')
  const [elegido, setElegidoEstado] = useState(null)
  const [orden, setOrden] = useState([]) // los recuerdos entre los que se puede pasar con ‹ ›
  const [vista, setVista] = useState('Galería')

  // Abre un recuerdo; `entre` es la lista (filtrada) por la que se podrá pasar al siguiente o al anterior
  const abrir = (r, entre) => { setOrden((entre ?? lista).map((x) => x.id)); setElegidoEstado(r) }
  const setElegido = (r) => (r ? abrir(r) : setElegidoEstado(null))
  const cargar = () => listar().then(setLista).catch(() => setAviso('No se pudieron cargar los recuerdos'))
  useEffect(() => { cargar() }, [])

  // Los recuerdos guardados antes de las miniaturas (o importados de una copia) reciben la suya, de uno en uno y en silencio
  const hechas = useRef(new Set())
  const trabajando = useRef(false)
  useEffect(() => {
    const faltan = lista.filter((r) => portadaDe(r) && !r.mini && !hechas.current.has(r.id))
    if (!faltan.length || trabajando.current) return
    trabajando.current = true
    ;(async () => {
      for (const r of faltan) {
        hechas.current.add(r.id)
        try { await guardar({ ...r, mini: await reducir(portadaDe(r)) }) } catch { /* se queda sin miniatura y usa la foto */ }
      }
      trabajando.current = false
      cargar()
    })()
  }, [lista])

  async function elegirFotos(e) {
    const archivos = [...e.target.files]
    if (!archivos.length) return
    try {
      const fotos = []
      for (const archivo of archivos) fotos.push(await comprimir(archivo))
      setForm((f) => f && { ...f, fotos })
    } catch (err) { setAviso(err.message) }
  }

  async function enviar(e) {
    e.preventDefault()
    try {
      const mini = form.fotos[0] ? await reducir(form.fotos[0]).catch(() => undefined) : undefined
      await guardar({ ...form, id: Date.now(), mini })
      setForm(null)
      setAviso('')
      cargar()
    } catch { setAviso('No se pudo guardar. Revisa el espacio del celular.') }
  }

  const eliminar = async (id) => {
    if (!confirm('¿Borrar este recuerdo?')) return
    await borrar(id)
    setElegido(null)
    cargar()
  }

  return (
    <>
      <h1 className="titulo">Nuestra historia</h1>
      <Chips opciones={['Galería', 'Línea', 'Cielo', 'Mapa', 'Música', 'Antes y después', 'Nuestro año', 'Tarjeta']} valor={vista} alElegir={setVista} />
      {vista === 'Línea' && <Linea lista={lista} alAbrir={abrir} />}
      {vista === 'Cielo' && <Cielo lista={lista} alAbrir={abrir} />}
      {vista === 'Mapa' && <Suspense fallback={<p>Cargando mapa…</p>}><Mapa lista={lista} alAbrir={abrir} /></Suspense>}
      {vista === 'Música' && <Musica hoy={hoy} />}
      {vista === 'Antes y después' && <AntesDespues lista={lista} />}
      {vista === 'Tarjeta' && <Tarjeta hoy={hoy} />}
      {vista === 'Nuestro año' && <NuestroAnio lista={lista} hoy={hoy} />}
      {vista === 'Galería' && <>
      {hoy.getDate() === 18 && <p className="tarjeta aparece">Hoy es 18 ♡ ¿Qué hicieron? Guárdenlo aquí.</p>}
      {aviso && <p role="alert" className="text-acento">{aviso}</p>}

      {form ? (
        <form className="tarjeta aparece flex flex-col gap-3" onSubmit={enviar}>
          <input className="campo" required placeholder="¿Qué pasó?" value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
          <input className="campo" type="date" required value={form.fecha}
            onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
          <textarea className="campo" rows="3" placeholder="Cuéntalo con tus palabras" value={form.nota}
            onChange={(e) => setForm({ ...form, nota: e.target.value })} />
          <input type="file" accept="image/*" multiple onChange={elegirFotos} />
          <div className="grid grid-cols-3 gap-2">
            {form.fotos.map((f, i) => <img key={i} src={f} alt="Vista previa" className="aspect-square rounded-xl object-cover" />)}
          </div>
          <Suspense fallback={<p>Cargando mapa…</p>}>
            <SelectorLugar valor={form.lugar} alCambiar={(lugar) => setForm((f) => f && { ...f, lugar })} />
          </Suspense>
          <button className="boton">Guardar recuerdo</button>
          <button type="button" onClick={() => setForm(null)}>Cancelar</button>
        </form>
      ) : (
        <button className="boton" onClick={() => setForm({ titulo: '', fecha: iso(hoy), nota: '', fotos: [] })}>
          + Nuevo recuerdo
        </button>
      )}

      <Galeria lista={lista} alAbrir={abrir} />
      </>}
      {elegido && (
        <Visor key={elegido.id} recuerdo={elegido} fecha={bonita(elegido.fecha)} alCerrar={() => setElegido(null)}
          posicion={orden.indexOf(elegido.id)} total={orden.length}
          alFavorito={async () => { const nuevo = { ...elegido, fav: !elegido.fav }; try { await guardar(nuevo); setElegidoEstado(nuevo); cargar() } catch { setAviso('No se pudo guardar') } }}
          alMover={(d) => {
            const i = orden.indexOf(elegido.id); const id = orden[(i + d + orden.length) % orden.length]
            const r = lista.find((x) => x.id === id); if (r) setElegidoEstado(r)
          }}
          alBorrar={() => eliminar(elegido.id)}
          alUbicar={async (lugar) => {
            const nuevo = { ...elegido, lugar }
            try { await guardar(nuevo); setElegidoEstado(nuevo); cargar() } catch { setAviso('No se pudo guardar la ubicación') }
          }} />
      )}
    </>
  )
}
