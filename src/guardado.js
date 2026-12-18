export const leer = (k, def) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? def } catch { return def }
}
export const escribir = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sin espacio o bloqueado */ }
}

// Lo canjeado o descubierto se guarda por posición en la lista (0, 1, 2...), no por el texto:
// así corregir una falta o cambiar un texto no borra el estado. Acepta también lo guardado
// con el sistema anterior (por texto) y lo convierte; ignora posiciones que ya no existen.
export const posiciones = (guardado, lista) => [...new Set(
  (Array.isArray(guardado) ? guardado : [])
    .map((x) => (typeof x === 'number' ? x : lista.indexOf(x)))
    .filter((n) => Number.isInteger(n) && n >= 0 && n < lista.length),
)]

// Tamaños de letra de Ajustes (se aplican al tamaño base; todo lo demás crece con él)
export const LETRAS = [{ nombre: 'Normal', valor: '100%' }, { nombre: 'Grande', valor: '115%' }, { nombre: 'Muy grande', valor: '130%' }]
