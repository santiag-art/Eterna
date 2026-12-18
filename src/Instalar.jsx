import { useEffect, useState } from 'react'

const UA = navigator.userAgent
export const esIphone = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
// Navegadores de iPhone que no son Safari (Chrome, Firefox, Edge) y navegadores dentro de otras apps
const OTRO = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|Instagram|FBAN|FBAV|Line\/|WhatsApp/.test(UA)
export const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true

// Aviso fijo arriba cuando está en iPhone pero abierta desde el navegador y no desde el icono
export function AvisoNavegador({ alVer }) {
  const [oculto, setOculto] = useState(() => sessionStorage.getItem('avisoInstalar') === '1')
  if (!esIphone || instalada() || oculto) return null
  return (
    <div className="tarjeta flex flex-col gap-2 text-sm" role="status">
      <p><b>Estás en el navegador.</b> Lo que guardes aquí no se verá en el icono instalado. Instálala y ábrela siempre desde el icono.</p>
      <div className="flex gap-4">
        <button className="min-h-11 font-bold text-acento" onClick={alVer}>Cómo instalarla</button>
        <button className="min-h-11 opacity-60" onClick={() => { sessionStorage.setItem('avisoInstalar', '1'); setOculto(true) }}>Ahora no</button>
      </div>
    </div>
  )
}

export default function Instalar() {
  const [listo, setListo] = useState(() => !!window.__instalar)
  const [copiado, setCopiado] = useState(false)
  useEffect(() => {
    const f = () => setListo(!!window.__instalar)
    window.addEventListener('instalable', f)
    return () => window.removeEventListener('instalable', f)
  }, [])

  async function instalar() {
    const p = window.__instalar
    if (!p) return
    p.prompt()
    await p.userChoice.catch(() => {})
    window.__instalar = null
    setListo(false)
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(location.href.split('#')[0]); setCopiado(true) } catch { /* sin permiso */ }
  }

  let contenido
  if (instalada()) {
    contenido = <p>Ya está instalada como aplicación. Ábrela siempre desde su icono ♡</p>
  } else if (listo) {
    contenido = <button className="boton" onClick={instalar}>Instalar como aplicación</button>
  } else if (esIphone && !OTRO) {
    contenido = (
      <>
        <p>En iPhone no se puede instalar con un solo botón: Apple lo pide a mano, pero son 3 toques.</p>
        <ol className="list-decimal pl-5 flex flex-col gap-1">
          <li>Toca el botón Compartir (el cuadro con una flecha hacia arriba), abajo o arriba en Safari.</li>
          <li>Baja y toca "Agregar a pantalla de inicio" (si no lo ves, toca "Ver más").</li>
          <li>Toca "Agregar". Después ábrela desde el nuevo icono.</li>
        </ol>
      </>
    )
  } else if (esIphone) {
    contenido = (
      <>
        <p>Para instalarla en iPhone ábrela en Safari (o, desde este navegador, usa Compartir y "Agregar a pantalla de inicio" si aparece).</p>
        <button className="boton" onClick={copiar}>{copiado ? 'Enlace copiado' : 'Copiar enlace para Safari'}</button>
      </>
    )
  } else {
    contenido = <p>Si tu navegador lo permite, abre su menú y busca "Instalar app" o "Agregar a pantalla de inicio".</p>
  }

  return (
    <section className="tarjeta flex flex-col gap-3">
      <h2 className="font-bold">Instalar como aplicación</h2>
      {contenido}
    </section>
  )
}
