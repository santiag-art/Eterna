import { useEffect, useRef, useState } from 'react'
import { escribir, leer } from './guardado'
import { listar } from './recuerdos'
import { explotar } from './Efectos'

const NIVELES = [{ nombre: '4 × 4', n: 4 }, { nombre: '5 × 5', n: 5 }, { nombre: '6 × 6', n: 6 }, { nombre: '8 × 8', n: 8 }]

const mezclar = (lista) => {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Recorta la foto a un cuadrado centrado para que las piezas encajen sin deformarla
function cuadrar(src, lado = 720) {
  return new Promise((ok, mal) => {
    const img = new Image()
    img.onload = () => {
      const m = Math.min(img.width, img.height)
      const c = document.createElement('canvas')
      c.width = c.height = lado
      c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, lado, lado)
      ok(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => mal(new Error('foto'))
    img.src = src
  })
}

const fechaLarga = (iso) => {
  const [a, m, d] = String(iso).split('-').map(Number)
  return a && m && d ? new Date(a, m - 1, d).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}

// Una orden de piezas al azar que no esté ya resuelta
function revolver(total) {
  const base = [...Array(total).keys()]
  let o = mezclar(base)
  while (o.every((v, i) => v === i)) o = mezclar(base)
  return o
}

export default function Rompecabezas() {
  const [recuerdos, setRecuerdos] = useState(null)
  const [elegido, setElegido] = useState(0)

  useEffect(() => {
    let vivo = true
    listar().then((rs) => vivo && setRecuerdos(rs.slice(0, 40).filter((r) => r.fotos?.[0] ?? r.foto)))
      .catch(() => vivo && setRecuerdos([]))
    return () => { vivo = false }
  }, [])

  if (recuerdos === null) return <p className="text-center opacity-70">Buscando una foto…</p>
  if (recuerdos.length === 0) return (
    <section className="tarjeta text-center">
      <h2 className="font-bold">Rompecabezas</h2>
      <p className="mt-2 text-sm">Agrega un recuerdo con foto en Historia y aquí podrás armarlo. Al terminar, sale la nota de ese recuerdo.</p>
    </section>
  )
  const r = recuerdos[elegido % recuerdos.length]
  return <Tablero key={r.id} recuerdo={r} hayMas={recuerdos.length > 1} otra={() => setElegido((e) => e + 1 + Math.floor(Math.random() * (recuerdos.length - 1)))} />
}

function Tablero({ recuerdo, hayMas, otra }) {
  const [nivel, setNivel] = useState(0)
  const [foto, setFoto] = useState(null)
  const [orden, setOrden] = useState(() => revolver(NIVELES[0].n ** 2))
  const [marcada, setMarcada] = useState(null)
  const [movs, setMovs] = useState(0)
  const [pista, setPista] = useState(false)
  const [mejores, setMejores] = useState(() => leer('rompecabezas', {}))
  const n = NIVELES[nivel].n
  const resuelto = orden.every((v, i) => v === i)
  const inicio = useRef(true)

  useEffect(() => {
    let vivo = true
    cuadrar(recuerdo.fotos?.[0] ?? recuerdo.foto).then((f) => vivo && setFoto(f)).catch(() => vivo && setFoto('error'))
    return () => { vivo = false }
  }, [recuerdo])

  function cambiarNivel(i) { setNivel(i); reiniciar(NIVELES[i].n) }
  function reiniciar(k = n) { setOrden(revolver(k * k)); setMarcada(null); setMovs(0); setPista(false); inicio.current = true }

  function tocar(pos, e) {
    if (resuelto) return
    if (marcada === null) { setMarcada(pos); return }
    if (marcada === pos) { setMarcada(null); return }
    const nuevo = [...orden];
    [nuevo[marcada], nuevo[pos]] = [nuevo[pos], nuevo[marcada]]
    setOrden(nuevo); setMarcada(null)
    const total = movs + 1
    setMovs(total)
    if (nuevo.every((v, i) => v === i)) {
      const clave = String(n)
      if (!mejores[clave] || total < mejores[clave]) {
        const m = { ...mejores, [clave]: total }
        setMejores(m); escribir('rompecabezas', m)
      }
      const rect = e.currentTarget.getBoundingClientRect()
      explotar(rect.left + rect.width / 2, rect.top + rect.height / 2, 26)
      setTimeout(() => explotar(innerWidth / 2, innerHeight / 3, 24), 400)
    }
  }

  if (foto === 'error') return <p className="text-center text-sm">No se pudo leer esa foto. <button className="underline" onClick={otra}>Probar con otra</button></p>
  if (!foto) return <p className="text-center opacity-70">Preparando las piezas…</p>

  return (
    <section className="flex flex-col gap-4">
      <h2 className="etiqueta text-center">Rompecabezas</h2>
      <div className="flex flex-wrap justify-center gap-2">
        {NIVELES.map((x, i) => <button key={x.nombre} className="chip" aria-pressed={nivel === i} onClick={() => cambiarNivel(i)}>{x.nombre}</button>)}
      </div>
      <p className="text-center text-sm">
        Movimientos: <b>{movs}</b>{mejores[n] ? <> · Mejor: <b>{mejores[n]}</b></> : null}
      </p>
      <p className="text-center text-xs opacity-70">
        {resuelto ? ' ' : marcada === null ? 'Toca una pieza y luego otra para cambiarlas de lugar.' : 'Ahora toca la pieza con la que quieres cambiarla.'}
      </p>

      <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-2xl" style={{ border: '1px solid var(--borde)' }}>
        {pista || resuelto ? (
          <img src={foto} alt="Foto completa" className="h-full w-full object-cover" draggable="false" />
        ) : (
          <div className="grid h-full w-full gap-[2px] bg-[var(--borde)]" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {orden.map((pieza, pos) => (
              <button key={pieza} onClick={(e) => tocar(pos, e)} aria-label={`Pieza ${pos + 1}`}
                className={`pieza ${marcada === pos ? 'pieza-marcada' : ''}`}
                style={{ backgroundImage: `url(${foto})`, backgroundSize: `${n * 100}% ${n * 100}%`,
                  backgroundPosition: `${((pieza % n) * 100) / (n - 1)}% ${(Math.floor(pieza / n) * 100) / (n - 1)}%` }} />
            ))}
          </div>
        )}
      </div>

      {resuelto && (
        <div className="tarjeta aparece text-center">
          <p className="font-bold">¡Lo armaste! ♡</p>
          <p className="mt-1 font-bold">{recuerdo.titulo}</p>
          <p className="text-xs opacity-70">{fechaLarga(recuerdo.fecha)}</p>
          {recuerdo.nota && <p className="mt-2 whitespace-pre-line text-sm">{recuerdo.nota}</p>}
          <p className="mt-2 text-xs opacity-70">En {movs} {movs === 1 ? 'movimiento' : 'movimientos'}</p>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {!resuelto && <button className="chip" aria-pressed={pista} onClick={() => setPista((p) => !p)}>{pista ? 'Ocultar pista' : 'Ver la foto'}</button>}
        <button className="boton text-sm" onClick={() => reiniciar()}>{resuelto ? 'Armar de nuevo' : 'Revolver'}</button>
        {hayMas && <button className="boton text-sm" onClick={otra}>Otra foto</button>}
      </div>
    </section>
  )
}
