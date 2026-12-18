// Convierte un enlace de Spotify o YouTube en la dirección de su reproductor incrustado.
// Solo se arma a partir de partes validadas (tipo e identificador), nunca con el enlace tal cual.
const ID = /^[A-Za-z0-9_-]{6,64}$/
const SPOTIFY = ['track', 'album', 'playlist', 'episode', 'show', 'artist']

export function incrustar(enlace) {
  let u
  try { u = new URL(String(enlace).trim()) } catch { return null }
  if (u.protocol !== 'https:') return null
  const host = u.hostname.replace(/^(www|m|music)\./, '')
  const partes = u.pathname.split('/').filter(Boolean)

  if (host === 'open.spotify.com') {
    if (/^intl-/.test(partes[0] ?? '')) partes.shift()
    const [tipo, id] = partes
    if (!SPOTIFY.includes(tipo) || !ID.test(id ?? '')) return null
    return { plataforma: 'Spotify', src: `https://open.spotify.com/embed/${tipo}/${id}`, alto: tipo === 'track' || tipo === 'episode' ? 152 : 352 }
  }

  let video = null
  if (host === 'youtu.be') video = partes[0]
  else if (host === 'youtube.com') {
    if (partes[0] === 'watch') video = u.searchParams.get('v')
    else if (partes[0] === 'shorts' || partes[0] === 'embed') video = partes[1]
    else if (partes[0] === 'playlist') {
      const lista = u.searchParams.get('list')
      if (ID.test(lista ?? '')) return { plataforma: 'YouTube', src: `https://www.youtube-nocookie.com/embed/videoseries?list=${lista}`, alto: 0 }
    }
  }
  if (!ID.test(video ?? '')) return null
  return { plataforma: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${video}?rel=0&playsinline=1`, alto: 0 }
}
