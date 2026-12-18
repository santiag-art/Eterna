import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function SelectorLugar({ valor, alCambiar }) {
  const caja = useRef()
  const mapa = useRef()
  const marca = useRef()
  const cambiar = useRef(alCambiar)
  cambiar.current = alCambiar
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const m = L.map(caja.current).setView(valor ?? [4.6, -74.1], valor ? 15 : 5)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(m)
    m.on('click', (e) => cambiar.current({ lat: e.latlng.lat, lng: e.latlng.lng }))
    mapa.current = m
    return () => { m.remove(); marca.current = null }
  }, [])

  useEffect(() => {
    marca.current?.remove()
    marca.current = valor ? L.circleMarker(valor, { radius: 9, color: '#7b4bb7', fillOpacity: 0.8 }).addTo(mapa.current) : null
  }, [valor])

  const miUbicacion = () => navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const p = { lat: coords.latitude, lng: coords.longitude }
      cambiar.current(p)
      mapa.current?.setView(p, 16)
      setAviso('')
    },
    () => setAviso('No se pudo obtener la ubicación. Toca el mapa.'),
    { timeout: 10000 },
  )

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm">¿Dónde fue? Toca el mapa (opcional)</p>
      <div ref={caja} className="relative z-0 h-52 rounded-2xl" />
      <button type="button" className="text-acento underline" onClick={miUbicacion}>Estoy ahí ahora: usar mi ubicación</button>
      {valor && <button type="button" className="text-sm opacity-60" onClick={() => alCambiar(null)}>Quitar ubicación</button>}
      <p role="alert" className="text-sm text-acento">{aviso}</p>
    </div>
  )
}
