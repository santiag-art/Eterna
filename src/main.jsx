import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import '@fontsource-variable/nunito'
import '@fontsource/dancing-script/700.css'
import './index.css'
import { LETRAS, leer } from './guardado'

document.documentElement.style.fontSize = LETRAS[leer('letra', 0)]?.valor ?? '100%'

// Guarda el aviso de instalación del navegador (Android y computador) para usarlo desde Ajustes
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__instalar = e; window.dispatchEvent(new Event('instalable')) })

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)

// Pide al iPhone que no borre sus datos (recuerdos, audios, fotos) si necesita espacio
navigator.storage?.persist?.().catch(() => {})

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js').then(async () => {
    await navigator.serviceWorker.ready
    // Guarda los archivos ya cargados para que funcione sin internet desde la primera visita
    const cache = await caches.open('nosotros-v2')
    const urls = [location.href, ...performance.getEntriesByType('resource').map((r) => r.name)]
    cache.addAll(urls.filter((u) => u.startsWith(location.origin))).catch(() => {})
  })
}
