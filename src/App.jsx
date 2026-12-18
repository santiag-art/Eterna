import { useEffect, useState } from 'react'
import Clave from './Clave'
import Inicio from './Inicio'
import Historia from './Historia'
import Cartas from './Cartas'
import Carta from './Carta'
import Juntos from './Juntos'
import { BIENVENIDA, CARTA_CUMPLE, CUMPLE, FOTO_BIENVENIDA } from './datos'
import Secreto from './Secreto'
import { esCumple, ultimoCumple } from './fechas'
import Respaldo from './Respaldo'
import Icono from './Icono'
import Petalos from './Petalos'
import Estreno from './Estreno'
import Instalar, { AvisoNavegador } from './Instalar'
import Recordatorios from './Recordatorios.jsx'
import { escribir, leer, LETRAS } from './guardado'

const PESTANAS = ['Inicio', 'Historia', 'Cartas', 'Juntos', 'Ajustes']

function Interruptor({ texto, activo, alCambiar }) {
  return (
    <div className="tarjeta flex items-center justify-between gap-4">
      <span className="font-semibold">{texto}</span>
      <button role="switch" aria-checked={activo} aria-label={texto} className="interruptor" onClick={alCambiar} />
    </div>
  )
}

export default function App() {
  const [dentro, setDentro] = useState(false)
  const [pestana, setPestana] = useState('Inicio')
  const [oscuro, setOscuro] = useState(() => leer('oscuro', false))
  const [petalos, setPetalos] = useState(() => leer('petalos', true))
  const [hoy, setHoy] = useState(() => new Date())
  const [letra, setLetra] = useState(() => leer('letra', 0))

  useEffect(() => {
    document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'
    escribir('oscuro', oscuro)
  }, [oscuro])
  useEffect(() => { escribir('petalos', petalos) }, [petalos])
  useEffect(() => { document.documentElement.style.fontSize = LETRAS[letra]?.valor ?? '100%'; escribir('letra', letra) }, [letra])
  useEffect(() => { window.scrollTo(0, 0) }, [pestana])
  const [toques, setToques] = useState(0)
  // Candado de estreno: bloquea la app hasta APERTURA y luego muestra los fuegos artificiales una vez. Con ?estreno se prueba en el computador.
  const demoEstreno = new URLSearchParams(location.search).has('estreno')
  const [estreno, setEstreno] = useState(() => demoEstreno || !leer('estreno', false))
  const [bienvenida, setBienvenida] = useState(() => !leer('bienvenida', false))
  const [cumpleVisto, setCumpleVisto] = useState(() => leer('cumpleVisto', null))
  const anioCumple = ultimoCumple(hoy, CUMPLE)
  const hayCarta = anioCumple !== null && cumpleVisto !== anioCumple
  useEffect(() => {
    const activo = anioCumple !== null && esCumple(hoy, CUMPLE)
    document.documentElement.toggleAttribute('data-cumple', activo)
  }, [hoy, anioCumple])
  useEffect(() => {
    // Cambia de día aunque la app haya quedado abierta
    const actualizar = () => setHoy(new Date())
    const id = setInterval(actualizar, 60000)
    document.addEventListener('visibilitychange', actualizar)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', actualizar) }
  }, [])

  return (
    <>
      {petalos && <Petalos />}
      {estreno ? (
        <Estreno demo={demoEstreno} alSaltar={() => setEstreno(false)}
          alAcabar={() => { if (!demoEstreno) escribir('estreno', true); setEstreno(false) }} />
      ) : !dentro ? <Clave alEntrar={() => setDentro(true)} /> : bienvenida ? (
        <main className="pantalla">
          <Carta titulo="Para Salomé" texto={BIENVENIDA} foto={FOTO_BIENVENIDA}
            alCerrar={() => { escribir('bienvenida', true); setBienvenida(false) }} />
        </main>
      ) : hayCarta ? (
        <main className="pantalla">
          <Carta titulo="Feliz cumpleaños" texto={CARTA_CUMPLE}
            alCerrar={() => { escribir('cumpleVisto', anioCumple); setCumpleVisto(anioCumple) }} />
        </main>
      ) : (
        <>
          <main className="pantalla con-barra">
            <div key={pestana} className="aparece flex flex-col gap-5">
              {pestana !== 'Ajustes' && <AvisoNavegador alVer={() => setPestana('Ajustes')} />}
              {pestana === 'Inicio' && <Inicio hoy={hoy} />}
              {pestana === 'Historia' && <Historia hoy={hoy} />}
              {pestana === 'Cartas' && <Cartas hoy={hoy} />}
              {pestana === 'Ajustes' && (
                <>
                  <h1 className="titulo" onClick={() => setToques(toques + 1)}>Ajustes</h1>
                  {toques >= 5 && <Secreto alCerrar={() => setToques(0)} />}
                  <Interruptor texto="Modo oscuro" activo={oscuro} alCambiar={() => setOscuro(!oscuro)} />
                  <Interruptor texto="Pétalos y estrellas" activo={petalos} alCambiar={() => setPetalos(!petalos)} />
                  <div className="tarjeta flex flex-col gap-3">
                    <span className="font-semibold">Tamaño de la letra</span>
                    <div className="flex gap-2" role="group" aria-label="Tamaño de la letra">
                      {LETRAS.map((l, n) => (
                        <button key={l.nombre} aria-pressed={letra === n} onClick={() => setLetra(n)}
                          className={letra === n ? 'boton !px-4 !py-2 text-sm' : 'rounded-full border border-acento px-4 py-2 text-sm font-semibold'}>{l.nombre}</button>
                      ))}
                    </div>
                  </div>
                  <Recordatorios />
                  <Instalar />
                  <Respaldo />
                </>
              )}
              {pestana === 'Juntos' && <Juntos hoy={hoy} />}
            </div>
          </main>
          <nav className="barra">
            {PESTANAS.map((nombre) => (
              <button key={nombre} onClick={() => setPestana(nombre)}
                aria-current={pestana === nombre ? 'page' : undefined}>
                <Icono nombre={nombre} />{nombre}
              </button>
            ))}
          </nav>
        </>
      )}
    </>
  )
}
