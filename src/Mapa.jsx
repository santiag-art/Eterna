import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { escribir, leer } from './guardado'

export default function Mapa({ lista, alAbrir }) {
  const abrir = useRef(alAbrir)
  abrir.current = alAbrir
  const caja = useRef()
  const capa = useRef()
  const mapa = useRef()
  const [lugares, setLugares] = useState(() => leer('lugares', []))
  const [punto, setPunto] = useState(null)
  const [nombre, setNombre] = useState('')
  const cambiar = (l) => { setLugares(l); escribir('lugares', l) }

  useEffect(() => {
    const m = L.map(caja.current).setView([4.6, -74.1], 5)
    mapa.current = m
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(m)
    capa.current = L.layerGroup().addTo(m)
    m.on('click', (e) => setPunto(e.latlng))
    return () => m.remove()
  }, [])

  useEffect(() => {
    capa.current.clearLayers()
    const marcar = (p, color) => L.circleMarker([p.lat, p.lng], { radius: 9, color, fillOpacity: 0.8 }).addTo(capa.current)
    lugares.forEach((p) => {
      const texto = document.createElement('span')
      texto.textContent = p.nombre
      marcar(p, '#7b4bb7').bindPopup(texto)
    })
    if (punto) marcar(punto, '#e0559b')
  }, [lugares, punto])

  useEffect(() => {
    const grupo = L.layerGroup().addTo(mapa.current)
    const puntos = []
    for (const r of lista.filter((x) => x.lugar)) {
      const foto = r.mini ?? r.fotos?.[0] ?? r.foto
      const pin = document.createElement(foto ? 'img' : 'span')
      if (foto) pin.src = foto
      else pin.textContent = '♡'
      pin.alt = r.titulo
      pin.className = 'pin-foto'
      L.marker(r.lugar, { icon: L.divIcon({ html: pin, className: '', iconSize: [48, 48] }), title: r.titulo })
        .on('click', () => abrir.current(r)).addTo(grupo)
      puntos.push([r.lugar.lat, r.lugar.lng])
    }
    if (puntos.length) mapa.current.fitBounds(puntos, { padding: [40, 40], maxZoom: 15 })
    return () => { grupo.remove() }
  }, [lista])

  function agregar(e) {
    e.preventDefault()
    cambiar([...lugares, { id: Date.now(), nombre, lat: punto.lat, lng: punto.lng }])
    setPunto(null)
    setNombre('')
  }

  return (
    <>
      <p className="text-center text-sm">Toca el mapa donde vivieron un momento especial (necesita internet).</p>
      <div ref={caja} className="relative z-0 h-80 rounded-3xl" />
      {punto && (
        <form className="flex gap-2" onSubmit={agregar}>
          <input className="campo" required placeholder="¿Qué pasó aquí?" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          <button className="boton">Guardar</button>
        </form>
      )}
      {lugares.map((p) => (
        <p key={p.id} className="tarjeta flex justify-between">{p.nombre}
          <button className="min-h-11 min-w-11" aria-label="Borrar" onClick={() => confirm('¿Borrar este lugar?') && cambiar(lugares.filter((x) => x.id !== p.id))}>✕</button>
        </p>
      ))}
    </>
  )
}
