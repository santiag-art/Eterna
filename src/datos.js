import { leer } from './guardado'

// Edita aquí los textos y fechas
export const NOMBRE = 'Salomé'
export const INICIO = { anio: 2025, mes: 1, dia: 18 }
export const CLAVE = '18012025' // día, mes y año
export const APERTURA = { anio: 2027, mes: 1, dia: 1 } // la app se abre a las 00:00 de esta fecha
export const PIN_ADMIN = '8116' // desbloqueo secreto y panel privado
// Pistas de la clave: la primera sale tras 3 intentos fallidos y la segunda tras 6
export const PISTAS_CLAVE = ['Pista: son 8 números, con el día, el mes y el año.', 'Pista: es el día en que empezamos, y el día es el mismo que celebramos cada mes.']
export const ESTRENO_TEXTO = 'que este año nos encuentre aún más juntos.' // frase tras los fuegos artificiales

// Cartas "Ábreme cuando…": cambia los textos por los tuyos
const CARTAS_BASE = [
  { titulo: 'me extrañes', texto: 'Aunque no esté a tu lado, sigo pensando en ti. Cierra los ojos, recuerda nuestro último abrazo y escríbeme. Yo también te extraño.' },
  { titulo: 'tengas un mal día', texto: 'Respira. Un día difícil no borra todo lo valiosa que eres. No tienes que resolverlo todo hoy; aquí estoy para escucharte.' },
  { titulo: 'no puedas dormir', texto: 'Deja para mañana lo que te da vueltas. Piensa en un lugar al que iremos juntos y descansa, que yo te cuido desde mis pensamientos.' },
  { titulo: 'dudes de ti', texto: 'Mulan tampoco sabía todo lo que era capaz de hacer hasta que lo intentó. Yo ya veo tu fuerza. Confía en ti.' },
]

const CITAS_BASE = ['Picnic en un parque', 'Noche de películas', 'Cocinar algo nuevo juntos', 'Salir por un helado', 'Paseo y fotos al atardecer', 'Tarde de juegos']

const CUPONES_BASE = ['Un masaje', 'Tú eliges la película', 'Una cena preparada por mí', 'Un día de consentirte', 'Un abrazo muy largo']

// Carta de cumpleaños (mes 7 = julio). Escribe aquí tu carta antes de esa fecha.
export const CUMPLE = { mes: 7, dia: 5, primerAnio: 2027 }
const BIENVENIDA_BASE = 'Bienvenida a nuestro rincón. Lo hice pensando en ti, para guardar lo que somos y lo que nos falta por vivir.'
const CARTA_CUMPLE_BASE = 'Feliz cumpleaños, Salomé. (Aquí va tu carta.)'

const RAZONES_BASE = [
  'Me encanta tu risa.', 'Contigo puedo ser yo.', 'Admiro tu valentía.', 'Haces bonitos los días normales.',
  'Me gusta cómo cuidas lo que quieres.', 'Tu compañía me da paz.', 'Cada día quiero conocerte más.',
]
const MISIONES_BASE = [
  'Tómate un momento para hacer algo que te guste.', 'Mándame una foto de algo que te haya parecido bonito.',
  'Escribe en el frasco algo por lo que te sientas agradecida.', 'Recuérdate una cosa que haces muy bien.',
  'Pon tu canción favorita y disfrútala completa.',
]
const ANIMOS_BASE = {
  Feliz: 'Me alegra muchísimo. Guarda este momento en el frasco para que lo recordemos.',
  Triste: 'Está bien sentirte así. Escríbeme o llámame, quiero escucharte.',
  Cansada: 'Descansa sin culpa. Has hecho suficiente por hoy.',
  Estresada: 'Respira despacio. Vamos paso a paso, no estás sola.',
}

// Sorpresas que se desbloquean en una fecha (año-mes-día)
const SORPRESAS_BASE = [
  { abre: '2027-01-18', titulo: 'Dos años', texto: 'Feliz aniversario. Dos años eligiéndonos, y quiero seguir haciéndolo.' },
]

// r = posición de la respuesta correcta (0 es la primera). Cambia o agrega preguntas.
const QUIZ_BASE = [
  { p: '¿Qué día empezamos?', o: ['8 de enero', '18 de enero', '18 de febrero'], r: 1 },
  { p: '¿En qué año?', o: ['2024', '2025', '2026'], r: 1 },
  { p: '¿Qué color no puede faltar?', o: ['Morado', 'Naranja', 'Verde'], r: 0 },
]

const PREGUNTAS_SEMANA_BASE = [
  '¿Cuál fue tu momento favorito de esta semana?', '¿Qué plan quieres que hagamos pronto?',
  '¿Qué es algo que te gustaría aprender conmigo?', '¿Cuándo te sentiste más querida últimamente?',
  '¿Qué canción te suena a nosotros?', '¿Qué lugar quieres conocer juntos?',
]

const AMO_BASE = {
  'Tu forma de ser': ['Tu valentía.', 'Tu autenticidad.'],
  'Tus detalles': ['Cómo te emocionas con lo que te gusta.', 'Tu risa.'],
  'Lo que me haces sentir': ['Paz.', 'Ganas de ser mejor.'],
}

const MENSAJES_BASE = [
  'Hice este rincón para que nunca se te olvide lo mucho que te quiero. Aquí caben los momentos que ya vivimos y todos los que nos faltan. Gracias por ser tú.',
  'Como Mulan, tienes una valentía que a veces ni tú notas. Si hoy algo pesa, ve paso a paso, que yo creo en ti y estoy a tu lado.',
  'Hoy te deseo un día con la actitud de Kuromi: auténtica, traviesa y sin pedir permiso para ser tú. Así me encantas.',
  'Si hoy el día se pone gris, acuérdate de que hay alguien que piensa en ti y sonríe. Ese alguien soy yo, y lo hago más seguido de lo que imaginas.',
  'No tienes que poder con todo hoy. Descansa cuando lo necesites, que también así se avanza. Yo te quiero en tus días fuertes y en los suaves.',
  'Me gusta la vida un poco más desde que estás en ella. Hasta los planes más simples se vuelven especiales cuando son contigo.',
  'Las flores no se apuran y aun así florecen. Ve a tu ritmo, confía en ti y mira todo lo que ya has logrado. Qué orgullo me da verte crecer.',
]

// Tarjetas para rascar. abre (opcional, año-mes-día): hasta esa fecha se ven bloqueadas. El título no debe adelantar la sorpresa.
const RASCAS_BASE = [
  { titulo: 'Una promesa', texto: 'Prometo seguir eligiéndote, también en los días normales.' },
  { titulo: 'Un plan', texto: 'Te debo una tarde entera de tu plan favorito, sin prisa y sin celular.' },
  { titulo: 'Para el aniversario', abre: '2027-01-18', texto: 'Dos años contigo y lo mejor sigue siendo lo que viene.' },
]

const BASE = {
  mensajes: MENSAJES_BASE,
  razones: RAZONES_BASE,
  misiones: MISIONES_BASE,
  animos: ANIMOS_BASE,
  cartas: CARTAS_BASE,
  cartaCumple: CARTA_CUMPLE_BASE,
  bienvenida: BIENVENIDA_BASE,
  sorpresas: SORPRESAS_BASE,
  quiz: QUIZ_BASE,
  preguntas: PREGUNTAS_SEMANA_BASE,
  amo: AMO_BASE,
  citas: CITAS_BASE,
  cupones: CUPONES_BASE,
  rascas: RASCAS_BASE,
  quizSorpresa: { titulo: 'Sorpresa del quiz', texto: 'Texto de ejemplo' },
  fotoBienvenida: 'data:image/jpeg;base64,',
}

// Revisa que lo importado tenga la misma forma que los ejemplos, para no romper la app
function igual(valor, base) {
  if (Array.isArray(base)) return Array.isArray(valor) && valor.length > 0 && valor.every((x) => igual(x, base[0]))
  if (typeof base === 'object') return !!valor && typeof valor === 'object' && !Array.isArray(valor)
  return typeof valor === typeof base
}

export function validar(archivo) {
  const claves = Object.keys(archivo ?? {})
  if (!claves.length) throw new Error('El archivo está vacío')
  for (const k of claves) {
    const v = archivo[k]
    let bien = Object.hasOwn(BASE, k) && igual(v, BASE[k])
    if (bien && k === 'cartas') bien = v.every((c) => typeof c.titulo === 'string' && typeof c.texto === 'string')
    if (bien && k === 'sorpresas') bien = v.every((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.abre) && typeof c.texto === 'string' && typeof c.titulo === 'string')
    if (bien && k === 'quiz') bien = v.every((q) => typeof q.p === 'string' && Array.isArray(q.o) && Number.isInteger(q.r) && q.r >= 0 && q.r < q.o.length)
    if (bien && k === 'rascas') bien = v.every((r) => typeof r.titulo === 'string' && typeof r.texto === 'string' && (r.abre === undefined || /^\d{4}-\d{2}-\d{2}$/.test(r.abre))) && new Set(v.map((r) => r.titulo)).size === v.length
    if (bien && k === 'quizSorpresa') bien = typeof v.texto === 'string' && v.texto.trim() !== '' && (v.titulo === undefined || typeof v.titulo === 'string')
    if (bien && k === 'fotoBienvenida') bien = v.startsWith('data:image/') && v.length < 1500000
    if (bien && k === 'animos') bien = Object.values(v).every((x) => typeof x === 'string')
    if (bien && k === 'amo') bien = Object.values(v).every((x) => Array.isArray(x) && x.every((t) => typeof t === 'string'))
    if (!bien) throw new Error(`Revisa la sección "${k}" del archivo`)
  }
  return archivo
}

const propio = leer('contenido', {})
export const MENSAJES = propio.mensajes ?? BASE.mensajes
export const RAZONES = propio.razones ?? BASE.razones
export const MISIONES = propio.misiones ?? BASE.misiones
export const ANIMOS = propio.animos ?? BASE.animos
export const CARTAS = propio.cartas ?? BASE.cartas
export const CARTA_CUMPLE = propio.cartaCumple ?? BASE.cartaCumple
export const BIENVENIDA = propio.bienvenida ?? BASE.bienvenida
export const SORPRESAS = propio.sorpresas ?? BASE.sorpresas
export const QUIZ = propio.quiz ?? BASE.quiz
export const PREGUNTAS_SEMANA = propio.preguntas ?? BASE.preguntas
export const AMO = propio.amo ?? BASE.amo
export const CITAS = propio.citas ?? BASE.citas
export const CUPONES = propio.cupones ?? BASE.cupones
export const RASCAS = propio.rascas ?? BASE.rascas
// Sorpresa del quiz: solo existe si se importó (no hay ejemplo). Sin ella, el quiz es solo un quiz.
export const QUIZ_SORPRESA = propio.quizSorpresa ?? null
// Foto de la pantalla de bienvenida: solo existe si se importó. Sin ella, la bienvenida sale como siempre.
export const FOTO_BIENVENIDA = propio.fotoBienvenida ?? null
