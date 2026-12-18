// Los recuerdos con fotos y los audios se guardan en IndexedDB (localStorage se llena muy rápido)
let conexion
const abrir = () => (conexion ??= new Promise((ok, mal) => {
  const r = indexedDB.open('nosotros', 3)
  r.onupgradeneeded = () => {
    for (const nombre of ['recuerdos', 'voces', 'stickers']) {
      if (!r.result.objectStoreNames.contains(nombre)) r.result.createObjectStore(nombre, { keyPath: 'id' })
    }
  }
  r.onsuccess = () => ok(r.result)
  r.onerror = () => { conexion = undefined; mal(r.error) }
}))

async function operar(almacen, modo, accion) {
  const db = await abrir()
  return new Promise((ok, mal) => {
    const tx = db.transaction(almacen, modo)
    const pedido = accion(tx.objectStore(almacen))
    tx.oncomplete = () => ok(pedido?.result)
    tx.onerror = tx.onabort = () => mal(tx.error)
  })
}

const porFecha = (lista) => lista.sort((a, b) => b.fecha.localeCompare(a.fecha))
export const listar = async () => porFecha(await operar('recuerdos', 'readonly', (s) => s.getAll()))
export const guardar = (r) => operar('recuerdos', 'readwrite', (s) => s.put(r))
export const borrar = (id) => operar('recuerdos', 'readwrite', (s) => s.delete(id))

// Audios: { id, de: 'el' | 'ella', titulo, fecha, audio: dataURL }
export const listarVoces = async () => porFecha(await operar('voces', 'readonly', (s) => s.getAll()))
export const guardarVoz = (v) => operar('voces', 'readwrite', (s) => s.put(v))
export const borrarVoz = (id) => operar('voces', 'readwrite', (s) => s.delete(id))

// Stickers propios: { id, titulo, imagen: dataURL con fondo transparente }
export const listarStickers = async () => (await operar('stickers', 'readonly', (s) => s.getAll())).sort((a, b) => a.id - b.id)
export const guardarSticker = (v) => operar('stickers', 'readwrite', (s) => s.put(v))
export const borrarSticker = (id) => operar('stickers', 'readwrite', (s) => s.delete(id))

export function comprimir(archivo, lado = 1200) {
  return new Promise((ok, mal) => {
    const img = new Image()
    const url = URL.createObjectURL(archivo)
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      ok(c.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la foto')) }
    img.src = url
  })
}

// Miniatura de la portada (360 px): la galería la usa en vez de la foto completa para ir fluida con muchos recuerdos
export const portadaDe = (r) => r.fotos?.[0] ?? r.foto
export const miniDe = (r) => r.mini ?? portadaDe(r)
export function reducir(src, lado = 360) {
  return new Promise((ok, mal) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      ok(c.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = () => mal(new Error('No se pudo leer la foto'))
    img.src = src
  })
}
