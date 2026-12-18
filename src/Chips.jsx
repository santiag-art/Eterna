export default function Chips({ opciones, valor, alElegir }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {opciones.map((n) => (
        <button key={n} className="chip" aria-pressed={valor === n} onClick={() => alElegir(n)}>{n}</button>
      ))}
    </div>
  )
}
