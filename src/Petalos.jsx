const COLORES = ['#CDB4F6', '#B794E8', '#F4A9D0', '#E3D4FA']
const PETALOS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: 8 + (i % 4) * 2,
  height: 11 + (i % 4) * 2,
  background: COLORES[i % COLORES.length],
  animationDuration: `${11 + (i % 5) * 2}s`,
  animationDelay: `-${(i * 1.7) % 12}s`,
}))
const ESTRELLAS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 53 + 7) % 100}%`,
  top: `${(i * 31 + 11) % 100}%`,
  fontSize: 8 + (i % 4) * 3,
  animationDelay: `-${(i * 0.9) % 3}s`,
}))

export default function Petalos() {
  return (
    <div className="petalos" aria-hidden="true">
      {ESTRELLAS.map((estilo, i) => <span key={`e${i}`} className="estrella" style={estilo}>{i % 3 === 0 ? '✦' : '·'}</span>)}
      {PETALOS.map((estilo, i) => <span key={i} className="petalo" style={estilo} />)}
    </div>
  )
}
