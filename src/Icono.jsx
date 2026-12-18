const TRAZOS = {
  Inicio: 'M3 11 12 3l9 8M5 10v10h14V10',
  Historia: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  Cartas: 'M3 6h18v12H3zM3 7l9 7 9-7',
  Juntos: 'M12 20S3 14.5 3 8.8C3 6 5 4 7.6 4c1.8 0 3.400 1 4.400 2.600C13 5 14.600 4 16.400 4 19 4 21 6 21 8.800 21 14.500 12 20 12 20z',
  Ajustes: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
}

export default function Icono({ nombre }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  )
}
