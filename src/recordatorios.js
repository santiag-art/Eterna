// Arma un archivo de calendario (.ics) con recordatorios. No necesita servidor ni notificaciones push:
// el calendario del iPhone es quien avisa. Los UID fijos hacen que, si se importa otra vez, se actualice sin duplicar.
const dos = (n) => String(n).padStart(2, '0')
const fechaIcs = (f) => `${f.getFullYear()}${dos(f.getMonth() + 1)}${dos(f.getDate())}`
const sumarDias = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n)

// Primer día desde "desde" (incluido) con ese día del mes y uno de esos meses (1 a 12)
export function primeraFecha(desde, dia, meses) {
  for (let i = 0; i < 800; i++) {
    const f = sumarDias(desde, i)
    if (f.getDate() === dia && meses.includes(f.getMonth() + 1)) return f
  }
  return null
}

const escapar = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

// Las líneas del .ics no pueden pasar de 75 bytes: se parten con un espacio al inicio de la siguiente
function plegar(linea) {
  const bytes = new TextEncoder()
  let salida = '', actual = '', largo = 0
  for (const ch of linea) {
    const b = bytes.encode(ch).length
    if (largo + b > 73) { salida += actual + '\r\n '; actual = ''; largo = 1 }
    actual += ch; largo += b
  }
  return salida + actual
}

function evento(lineas) {
  return ['BEGIN:VEVENT', ...lineas, 'END:VEVENT']
}
const alarma = (texto, disparo) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapar(texto)}`, `TRIGGER;RELATED=START:${disparo}`, 'END:VALARM']

/**
 * cfg: { nombre, apertura: {anio,mes,dia}, inicio: {mes,dia}, cumple: {mes,dia}, app }
 * op:  { mensual, aniversario, cumple, diario, hora }
 * hoy: Date
 */
export function crearIcs(cfg, op, hoy = new Date()) {
  const manana = sumarDias(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()), 1)
  const apertura = new Date(cfg.apertura.anio, cfg.apertura.mes - 1, cfg.apertura.dia)
  const desde = manana > apertura ? manana : apertura // antes de la apertura la app está bloqueada
  const sello = hoy.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const base = (uid) => [`UID:${uid}@eterna`, `DTSTAMP:${sello}`]
  const diaCompleto = (f) => [`DTSTART;VALUE=DATE:${fechaIcs(f)}`, `DTEND;VALUE=DATE:${fechaIcs(sumarDias(f, 1))}`]
  const eventos = []

  if (op.mensual) {
    // El 18 de cada mes, menos enero (ese día es el aniversario)
    const meses = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    const f = primeraFecha(desde, cfg.inicio.dia, meses)
    eventos.push(evento([...base('mensual'), ...diaCompleto(f),
      `RRULE:FREQ=YEARLY;BYMONTH=${meses.join(',')};BYMONTHDAY=${cfg.inicio.dia}`,
      `SUMMARY:${escapar(`Nuestro ${cfg.inicio.dia} ♡`)}`,
      `DESCRIPTION:${escapar(`Abre ${cfg.app} y registra lo que hicieron hoy.`)}`,
      ...alarma(`Nuestro ${cfg.inicio.dia} ♡ Abre ${cfg.app}`, 'PT9H')]))
  }
  if (op.aniversario) {
    const f = primeraFecha(desde, cfg.inicio.dia, [cfg.inicio.mes])
    eventos.push(evento([...base('aniversario'), ...diaCompleto(f),
      `RRULE:FREQ=YEARLY;BYMONTH=${cfg.inicio.mes};BYMONTHDAY=${cfg.inicio.dia}`,
      `SUMMARY:${escapar('Nuestro aniversario ♡')}`,
      `DESCRIPTION:${escapar(`Feliz aniversario. Abre ${cfg.app} y mira lo que hemos vivido.`)}`,
      ...alarma(`Nuestro aniversario ♡ Abre ${cfg.app}`, 'PT9H')]))
  }
  if (op.cumple) {
    const f = primeraFecha(desde, cfg.cumple.dia, [cfg.cumple.mes])
    eventos.push(evento([...base('cumple'), ...diaCompleto(f),
      `RRULE:FREQ=YEARLY;BYMONTH=${cfg.cumple.mes};BYMONTHDAY=${cfg.cumple.dia}`,
      `SUMMARY:${escapar(`Cumpleaños de ${cfg.nombre}`)}`,
      `DESCRIPTION:${escapar(`Hoy es su cumpleaños. Abre ${cfg.app}.`)}`,
      ...alarma(`Cumpleaños de ${cfg.nombre}. Abre ${cfg.app}`, 'PT9H')]))
  }
  if (op.diario) {
    const h = Math.min(23, Math.max(0, Number(op.hora) || 9))
    const ini = `${fechaIcs(desde)}T${dos(h)}0000`
    const fin = `${fechaIcs(desde)}T${dos(h)}1000`
    eventos.push(evento([...base('diario'), `DTSTART:${ini}`, `DTEND:${fin}`, 'RRULE:FREQ=DAILY',
      `SUMMARY:${escapar(`Abre ${cfg.app}: tu mensaje del día`)}`,
      `DESCRIPTION:${escapar('Cada día hay un mensaje nuevo esperándote.')}`,
      ...alarma(`Abre ${cfg.app}: tu mensaje del día`, 'PT0S')]))
  }
  if (!eventos.length) return null

  const lineas = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${cfg.app}//ES`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...eventos.flat(), 'END:VCALENDAR']
  return lineas.map(plegar).join('\r\n') + '\r\n'
}
