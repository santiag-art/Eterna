import { useState } from 'react'
import { APERTURA, CUMPLE, INICIO, NOMBRE } from './datos'
import { compartir } from './archivos'
import { crearIcs } from './recordatorios.js'

const CFG = { nombre: NOMBRE, apertura: APERTURA, inicio: INICIO, cumple: CUMPLE, app: 'Eterna' }
const OPCIONES = [
  ['mensual', 'El 18 de cada mes'],
  ['aniversario', 'Nuestro aniversario (18 de enero)'],
  ['cumple', 'Su cumpleaños'],
  ['diario', 'Aviso diario: "abre tu mensaje del día"'],
]

export default function Recordatorios() {
  const [op, setOp] = useState({ mensual: true, aniversario: true, cumple: true, diario: false, hora: 9 })
  const [aviso, setAviso] = useState('')

  async function agregar() {
    const ics = crearIcs(CFG, op)
    if (!ics) return setAviso('Elige al menos un recordatorio.')
    try {
      await compartir(new Blob([ics], { type: 'text/calendar' }), 'eterna-recordatorios.ics')
      setAviso('Listo. Elige Calendario en la hoja que se abre. Si no aparece, guárdalo en Archivos y ábrelo desde ahí.')
    } catch { setAviso('No se pudo crear el archivo. Inténtalo otra vez.') }
  }

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="font-bold">Recordatorios en el calendario</h2>
      <p className="text-sm opacity-80">La app no puede mandar notificaciones, pero tu calendario sí. Estos avisos empiezan después de la apertura del regalo.</p>
      {OPCIONES.map(([k, texto]) => (
        <label key={k} className="flex items-center gap-3">
          <input type="checkbox" className="size-5 accent-[#7b4bb7]" checked={op[k]} onChange={(e) => setOp({ ...op, [k]: e.target.checked })} />
          <span>{texto}</span>
        </label>
      ))}
      {op.diario && (
        <label className="flex items-center gap-3 text-sm">A las
          <select className="campo !w-auto" value={op.hora} onChange={(e) => setOp({ ...op, hora: Number(e.target.value) })}>
            {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => <option key={h} value={h}>{h}:00</option>)}
          </select>
        </label>
      )}
      <button className="boton" onClick={agregar}>Agregar al calendario</button>
      <p className="text-sm text-acento" role="status">{aviso}</p>
    </section>
  )
}
