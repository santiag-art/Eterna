import { useEffect, useState } from 'react'
import { CITAS, CUPONES } from './datos'
import { escribir, leer, posiciones } from './guardado'
import Lista from './Lista'
import Chips from './Chips'
import { Quiz, Semana } from './Preguntas'
import Rueda from './Rueda'
import Rascar from './Rascar'
import Memorama from './Memorama'
import Rompecabezas from './Rompecabezas'
import { explotarDesde } from './Efectos'

const SECCIONES = ['Ruleta', 'Cupones', 'Rascar', 'Memorama', 'Rompecabezas', 'Listas', 'Buzón', 'Quiz', 'Semana']

export default function Juntos({ hoy }) {
  const [seccion, setSeccion] = useState('Ruleta')
  const [usados, setUsados] = useState(() => posiciones(leer('cupones', []), CUPONES))
  useEffect(() => { escribir('cupones', usados) }, [usados])

  return (
    <>
      <h1 className="titulo">Juntos</h1>
      <Chips opciones={SECCIONES} valor={seccion} alElegir={setSeccion} />

      {seccion === 'Ruleta' && <Rueda opciones={CITAS} hoy={hoy} />}

      {seccion === 'Cupones' && <section className="flex flex-col gap-3">
        <h2 className="etiqueta text-center">Cupones para canjear</h2>
        {CUPONES.map((c, i) => (
          <div key={i} className="cupon aparece flex items-center justify-between gap-3" style={{ animationDelay: `${i * 60}ms` }}>
            <span className={`relative z-0 font-bold ${usados.includes(i) ? 'opacity-40' : ''}`}>{c}</span>
            {usados.includes(i)
              ? <span className="sello-canje">Canjeado ♡</span>
              : <button className="boton relative z-[1] text-sm" onClick={(e) => { if (confirm(`¿Canjear “${c}”?`)) { explotarDesde(e, 16); setUsados([...usados, i]) } }}>Canjear</button>}
          </div>
        ))}
      </section>}

      {seccion === 'Rascar' && <Rascar hoy={hoy} />}

      {seccion === 'Memorama' && <Memorama />}

      {seccion === 'Rompecabezas' && <Rompecabezas />}

      {seccion === 'Listas' && (
        <>
          <Lista clave="suenos" titulo="Nuestros sueños" ejemplo="Un sueño por cumplir" conCheck />
          <Lista clave="viajes" titulo="Metas de viaje" ejemplo="Un lugar por visitar" conCheck />
          <Lista clave="peliculas" titulo="Películas y series" ejemplo="Para ver juntos" conCheck />
          <Lista clave="logros" titulo="Logros de pareja" ejemplo="Algo que ya logramos" />
          <Lista clave="medallas" titulo="Medallas de valentía 🏅" ejemplo="Por qué la ganaste" />
        </>
      )}
      {seccion === 'Quiz' && <Quiz />}
      {seccion === 'Semana' && <Semana hoy={hoy} />}
      {seccion === 'Buzón' && (
        <>
          <Lista clave="buzon" titulo="Buzón de respuestas" ejemplo="Déjame un mensaje" />
          <Lista clave="gratitud" titulo="Frasco de gratitud" ejemplo="Un momento bonito" />
        </>
      )}
    </>
  )
}
