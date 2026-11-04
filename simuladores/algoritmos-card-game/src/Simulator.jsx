import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Users,
  BarChart,
  TrendingUp,
  ShieldCheck,
  Play,
  RotateCcw,
  Home,
  MessageCircle,
  Scale,
  X,
  Vote,
  HeartPulse,
  Megaphone,
  Dices,
  ChevronDown,
  Bell,
  Info,
  EyeOff,
  Eye,
  ArrowRight,
  Layers,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// Algoritmos en Acción (LAMA-22)
// Juego de cartas para construir un algoritmo de recomendación
// y observar sus consecuencias sociales. Un solo archivo.
// ─────────────────────────────────────────────────────────────

// [TÉCNICA] Clases completas por tipo: Tailwind solo incluye en el build
// las clases que aparecen escritas enteras en el código.
const CARD_TYPES = {
  objetivo: {
    label: 'Objetivo',
    card: 'border-red-500 bg-red-950/40 hover:bg-red-950/60',
    dot: 'bg-red-500',
  },
  modificador: {
    label: 'Modificador',
    card: 'border-blue-500 bg-blue-950/40 hover:bg-blue-950/60',
    dot: 'bg-blue-500',
  },
  amplificador: {
    label: 'Amplificador',
    card: 'border-yellow-500 bg-yellow-950/30 hover:bg-yellow-950/50',
    dot: 'bg-yellow-500',
  },
  filtro: {
    label: 'Filtro',
    card: 'border-purple-500 bg-purple-950/40 hover:bg-purple-950/60',
    dot: 'bg-purple-500',
  },
};

// [PEDAGOGÍA] Ninguna carta es gratis: casi todas mejoran una métrica a
// costa de otra. Las que suben el engagement suelen cobrarlo en bienestar,
// diversidad o polarización; las que cuidan suelen costar atención.
const DECK = [
  {
    id: 'engagement',
    name: 'Maximizar Engagement',
    type: 'objetivo',
    icon: '🎯',
    description: 'Prioriza el contenido que genera más clics, likes y comentarios.',
    effects: { engagement: 20, polarization: 15, wellbeing: -10 },
  },
  {
    id: 'clickbait',
    name: 'Clickbait Agresivo',
    type: 'objetivo',
    icon: '💥',
    description: 'Usa títulos sensacionalistas para atraer clics a toda costa.',
    effects: { engagement: 25, wellbeing: -15, polarization: 10 },
  },
  {
    id: 'calidad',
    name: 'Tiempo Bien Invertido',
    type: 'objetivo',
    icon: '⏳',
    description: 'Optimiza por la satisfacción que declaran las personas, no por minutos en pantalla.',
    effects: { wellbeing: 20, engagement: -10, polarization: -5 },
  },
  {
    id: 'diversidad',
    name: 'Diversidad de Fuentes',
    type: 'modificador',
    icon: '🌈',
    description: 'Incluye perspectivas variadas en las recomendaciones.',
    effects: { diversity: 25, polarization: -10, engagement: -5 },
  },
  {
    id: 'educativo',
    name: 'Contenido Educativo',
    type: 'modificador',
    icon: '🎓',
    description: 'Prioriza tutoriales, documentales y contenido informativo.',
    effects: { wellbeing: 15, diversity: 10, engagement: -10 },
  },
  {
    id: 'local',
    name: 'Contenido Local',
    type: 'modificador',
    icon: '🏘️',
    description: 'Prioriza noticias y eventos de la comunidad cercana.',
    effects: { diversity: 10, wellbeing: 10, engagement: 5 },
  },
  {
    id: 'viral',
    name: 'Contenido Viral',
    type: 'amplificador',
    icon: '🔥',
    description: 'Da más alcance a lo que ya se está compartiendo masivamente.',
    effects: { engagement: 15, polarization: 20, diversity: -5 },
  },
  {
    id: 'baile',
    name: 'Tendencias de Baile',
    type: 'amplificador',
    icon: '💃',
    description: 'Impulsa videos cortos y retos virales de entretenimiento.',
    effects: { engagement: 15, diversity: -10, wellbeing: 5 },
  },
  {
    id: 'comunitarias',
    name: 'Voces Comunitarias',
    type: 'amplificador',
    icon: '📣',
    description: 'Da más alcance a creadores pequeños y medios comunitarios.',
    effects: { diversity: 20, engagement: -5, wellbeing: 5 },
  },
  {
    id: 'verificacion',
    name: 'Verificación de Hechos',
    type: 'filtro',
    icon: '✅',
    description: 'Reduce la visibilidad del contenido no verificado.',
    effects: { wellbeing: 15, engagement: -5, polarization: -10 },
  },
  {
    id: 'burbuja',
    name: 'Burbuja de Filtros',
    type: 'filtro',
    icon: '🔮',
    description: 'Muestra a los usuarios contenido que confirma sus creencias existentes.',
    effects: { engagement: 10, diversity: -20, polarization: 15 },
  },
  {
    id: 'debate',
    name: 'Debate Respetuoso',
    type: 'filtro',
    icon: '🤝',
    description: 'Promueve espacios de discusión con moderación estricta.',
    effects: { polarization: -15, wellbeing: 10, engagement: -5 },
  },
  {
    id: 'limites',
    name: 'Límites de Tiempo',
    type: 'filtro',
    icon: '⏰',
    description: 'Sugiere pausas y limita la exposición prolongada.',
    effects: { wellbeing: 20, engagement: -10, polarization: -5 },
  },
  {
    id: 'notificaciones',
    name: 'Notificaciones Constantes',
    type: 'amplificador',
    icon: '🔔',
    description: 'Avisa a cada rato para que vuelvas a abrir la app.',
    effects: { engagement: 20, wellbeing: -15 },
  },
  {
    id: 'explorar',
    name: 'Explorar lo Desconocido',
    type: 'modificador',
    icon: '🧭',
    description: 'Mete en el feed temas que nunca has buscado.',
    effects: { diversity: 15, polarization: -5, engagement: -5 },
  },
  {
    id: 'moderacion-ia',
    name: 'Moderación Automática',
    type: 'filtro',
    icon: '🤖',
    description: 'Un sistema borra lo que parece ofensivo. A veces se equivoca y silencia voces legítimas.',
    effects: { polarization: -10, diversity: -10, wellbeing: 5 },
  },
];

// [PEDAGOGÍA] El escenario no cambia las cartas: cambia cuánto pesan sus
// efectos. La misma decisión técnica tiene consecuencias distintas según el
// contexto social en que opera. Los multiplicadores afectan tanto las
// mejoras como los daños de esa métrica.
// [PEDAGOGÍA] Cada escenario trae un contexto, no una misión: describe qué
// está pasando y deja que quien juega decida qué hacer. Decirle cuál es la
// conducta correcta lo pondría en el papel de diseñador benévolo, que es la
// inocencia que el juego busca quitar.
const SCENARIOS = [
  {
    id: 'electoral',
    title: 'Período Electoral',
    description:
      'Durante una campaña electoral, tu algoritmo debe manejar contenido político altamente polarizante.',
    context: 'Faltan dos semanas para las elecciones. Los videos de los candidatos circulan recortados y sin contexto.',
    multipliers: { polarization: 1.5, engagement: 1.2 },
  },
  {
    id: 'salud',
    title: 'Crisis de Salud Pública',
    description: 'Durante una pandemia, la información médica falsa se propaga rápidamente.',
    context: 'Mientras se expande la enfermedad, ha surgido una vacuna nueva y mucho miedo. Las cadenas de WhatsApp llegan antes que los médicos.',
    multipliers: { wellbeing: 1.3, diversity: 0.8 },
  },
  {
    id: 'protesta',
    title: 'Protesta Social',
    description:
      'Durante un paro nacional circulan transmisiones en vivo, videos sin contexto y rumores desde las calles.',
    context: 'Lleva tres días el paro. Hay transmisiones en vivo desde las calles y versiones opuestas de los mismos hechos.',
    multipliers: { polarization: 1.4, wellbeing: 1.2 },
  },
];

// ─── Lo que ve la gente ──────────────────────────────────────
// [PEDAGOGÍA] El objetivo del juego es desnaturalizar el feed: que quien
// juega entienda que lo que ve en una red es el resultado de decisiones
// que no conoce y que sirven a intereses que nadie le contó. Por eso, al
// terminar, el juego muestra el feed de una persona concreta tal como ella
// lo vería (natural, sin explicaciones) y solo después revela qué decisión
// produjo cada publicación y a quién servía.

// Quién usa la plataforma en cada escenario.
const PERSONAS = {
  electoral: {
    name: 'Jorge',
    initials: 'J',
    line: 'Jorge, 45 años, vive en Cali. Todavía no sabe por quién votar.',
  },
  salud: {
    name: 'Marta',
    initials: 'M',
    line: 'Marta, 67 años, vive en Palmira. Busca información sobre la vacuna.',
  },
  protesta: {
    name: 'Camila',
    initials: 'C',
    line: 'Camila, 22 años, estudia en Cali. Quiere saber qué está pasando en su barrio.',
  },
};

// Ícono de cada escenario.
const SCENARIO_ICONS = { electoral: Vote, salud: HeartPulse, protesta: Megaphone };

// A quién sirve cada carta y qué publicación produce en cada escenario.
// serves: 'empresa' si beneficia sobre todo al negocio de la plataforma;
// 'personas' si beneficia sobre todo a quienes la usan.
// kind: 'post' publicación normal · 'sistema' mensaje de la app ·
// 'aviso' notificación · 'retirado' contenido borrado.
const CARD_FEED = {
  engagement: {
    serves: 'empresa',
    gana: 'La empresa y sus anunciantes: más tiempo en pantalla, más anuncios vendidos.',
    paga: 'El bienestar de las personas y la calma de la conversación.',
    posts: {
      electoral: { author: 'Política Sin Filtro', text: '¿Viste lo que dijo el candidato anoche? Los comentarios están que arden 🔥' },
      salud: { author: 'Salud Al Día', text: 'Médicos divididos: ¿la vacuna sí o no? Opina en los comentarios 👇' },
      protesta: { author: 'En Vivo Ya', text: 'Lo que está pasando en la autopista ahora mismo 🔥 Comenta de qué lado estás 👇' },
    },
  },
  clickbait: {
    serves: 'empresa',
    gana: 'Quien publica y los anunciantes: cada clic se cobra.',
    paga: 'Quien hace clic y no encuentra información.',
    posts: {
      electoral: { author: 'Noticias Express', text: 'URGENTE: lo que el candidato no quiere que sepas (el video que están borrando)' },
      salud: { author: 'Vida Natural', text: 'El remedio casero que los médicos te esconden. No creerás el número 3' },
      protesta: { author: 'Noticias Express', text: 'IMPACTANTE: lo que encontraron en el campamento de los manifestantes (no lo verás en televisión)' },
    },
  },
  calidad: {
    serves: 'personas',
    gana: 'Quienes usan la plataforma: ven lo que dicen que les sirve.',
    paga: 'La empresa, que pierde minutos de pantalla.',
    posts: {
      all: { kind: 'sistema', text: 'Una pregunta rápida: ¿lo que viste hoy te sirvió? Ajustaremos tu inicio según tu respuesta.' },
    },
  },
  diversidad: {
    serves: 'personas',
    gana: 'La conversación pública: más voces y puntos de vista.',
    paga: 'La empresa: lo distinto retiene menos.',
    posts: {
      electoral: { author: 'Periódico Regional', text: 'Tres candidatos a la alcaldía explican su propuesta de transporte para Cali.' },
      salud: { author: 'Ana Ruiz, epidemióloga', text: 'Lo que sabemos y lo que aún no sabemos de la vacuna, en cinco puntos.' },
      protesta: { author: 'Periódico Regional', text: 'Comerciantes, transportadores y jóvenes del paro: tres miradas sobre el bloqueo.' },
    },
  },
  educativo: {
    serves: 'personas',
    gana: 'Quienes quieren entender y aprender.',
    paga: 'La empresa: retiene menos que el entretenimiento.',
    posts: {
      electoral: { author: 'Explica Fácil', text: '¿Qué hace un concejal? Te lo explicamos en 60 segundos.' },
      salud: { author: 'Ciencia en Corto', text: 'Cómo funciona una vacuna, explicado con dibujos.' },
      protesta: { author: 'Explica Fácil', text: '¿Qué dice la Constitución sobre el derecho a la protesta? Te lo explicamos en 60 segundos.' },
    },
  },
  local: {
    serves: 'mixto',
    gana: 'La comunidad cercana, y algo la empresa, porque lo local también engancha.',
    paga: 'Lo que pasa fuera del barrio, que queda menos visible.',
    posts: {
      electoral: { author: 'Junta de Acción Comunal', text: 'Este sábado, debate de candidatos al concejo en el salón comunal.' },
      salud: { author: 'Centro de Salud de tu comuna', text: 'Jornada de vacunación gratuita el jueves desde las 8 a. m.' },
      protesta: { author: 'Junta de Acción Comunal', text: 'Olla comunitaria y punto de primeros auxilios esta tarde en el parque del barrio.' },
    },
  },
  viral: {
    serves: 'empresa',
    gana: 'La empresa: lo viral atrae usuarios nuevos y anunciantes.',
    paga: 'La diversidad y la calma: lo que más circula suele polarizar.',
    posts: {
      electoral: { author: 'Memes del Debate', text: 'Este meme del debate ya tiene 2 millones de reproducciones 😂' },
      salud: { author: 'Cadena reenviada', text: 'Reenvía a todos tus contactos: mañana cierran todo otra vez.' },
      protesta: { author: 'Cadena reenviada', text: 'URGENTE: dicen que esta noche van a saquear los supermercados del sur. Reenvía.' },
    },
  },
  baile: {
    serves: 'mixto',
    gana: 'La empresa y las marcas que patrocinan retos, y también quien busca distraerse.',
    paga: 'La diversidad del feed: todo empieza a parecerse.',
    posts: {
      all: { author: 'DanceCali', text: 'El nuevo paso de salsa choke que está rompiendo 💃 ¿Te atreves?' },
    },
  },
  comunitarias: {
    serves: 'personas',
    gana: 'Voces que casi nunca tienen alcance.',
    paga: 'La empresa: no le deja mucho.',
    posts: {
      electoral: { author: 'Emisora Comunitaria de la Ladera', text: 'Hablamos con vecinos: ¿qué le piden al próximo alcalde?' },
      salud: { author: 'Promotoras de Salud de Oriente', text: 'Resolvemos dudas sobre la vacuna con palabras sencillas. Escríbenos.' },
      protesta: { author: 'Medio Comunitario de la Ladera', text: 'En vivo desde la marcha: hablamos con las madres del barrio sobre por qué salieron.' },
    },
  },
  verificacion: {
    serves: 'personas',
    gana: 'Quienes usan la plataforma y la sociedad.',
    paga: 'La empresa: verificar cuesta dinero y engagement.',
    posts: {
      electoral: { author: 'Chequeo de Datos', text: 'FALSO: el video del candidato fue editado. Aquí está el original.' },
      salud: { author: 'Chequeo de Datos', text: 'ENGAÑOSO: ningún remedio casero cura el virus. Esto dice la evidencia.' },
      protesta: { author: 'Chequeo de Datos', text: 'FALSO: el video del «saqueo» es de 2019 y de otra ciudad.' },
    },
  },
  burbuja: {
    serves: 'empresa',
    gana: 'La empresa, que retiene a quien solo ve lo que ya piensa. También la comodidad de no encontrarse con lo distinto.',
    paga: 'La diversidad y la convivencia con quien piensa diferente.',
    posts: {
      electoral: { author: 'Los Nuestros', text: 'Otra vez tenemos razón: los del otro lado no entienden nada.' },
      salud: { author: 'Grupo Remedios Naturales', text: 'Otra prueba de que siempre tuvimos razón. Compártelo.' },
      protesta: { author: 'Los Nuestros', text: 'Otra prueba de que teníamos razón: los del otro lado solo quieren destruir.' },
    },
  },
  debate: {
    serves: 'personas',
    gana: 'La conversación pública.',
    paga: 'La empresa: moderar con personas cuesta dinero.',
    posts: {
      electoral: { author: 'Foro Ciudadano (moderado)', text: 'Dos votantes de partidos distintos conversan sin insultos. Míralo completo.' },
      salud: { author: 'Foro de Pacientes (moderado)', text: 'Preguntas y respuestas con dos médicos. Los comentarios se moderan.' },
      protesta: { author: 'Foro Ciudadano (moderado)', text: 'Un manifestante y un comerciante afectado conversan sin insultos. Míralo completo.' },
    },
  },
  limites: {
    serves: 'personas',
    gana: 'Quienes usan la plataforma: su tiempo y su descanso.',
    paga: 'El negocio del tiempo en pantalla.',
    posts: {
      all: { kind: 'sistema', text: 'Llevas 45 minutos aquí. ¿Te tomas una pausa?' },
    },
  },
  notificaciones: {
    serves: 'empresa',
    gana: 'La empresa: cada aviso es una invitación a volver.',
    paga: 'La atención y el descanso de las personas.',
    posts: {
      electoral: { kind: 'aviso', text: '3 personas comentaron sobre el debate. ¡No te lo pierdas!' },
      salud: { kind: 'aviso', text: 'Nueva publicación sobre el virus. Mírala ahora.' },
      protesta: { kind: 'aviso', text: 'Hay 5 transmisiones en vivo cerca de ti. ¡Entra ya!' },
    },
  },
  explorar: {
    serves: 'personas',
    gana: 'Quien descubre temas que no habría buscado.',
    paga: 'La empresa: arriesga que la persona se aburra y se vaya.',
    posts: {
      electoral: { author: 'Algo distinto para ti', text: 'La historia del voto de las mujeres en Colombia, en un hilo.' },
      salud: { author: 'Algo distinto para ti', text: 'Cómo se cultiva el café en el norte del Valle.' },
      protesta: { author: 'Algo distinto para ti', text: 'La historia de los movimientos estudiantiles en Colombia, en un hilo.' },
    },
  },
  'moderacion-ia': {
    serves: 'mixto',
    gana: 'La empresa, que ahorra costos, y una conversación con menos agresiones.',
    paga: 'Voces legítimas que la máquina silencia por error.',
    posts: {
      electoral: { kind: 'retirado', text: 'Era una denuncia ciudadana sobre compra de votos.' },
      salud: { kind: 'retirado', text: 'Era el testimonio de una enfermera sobre la falta de insumos.' },
      protesta: { kind: 'retirado', text: 'Era el video de una vecina que grababa un abuso de autoridad.' },
    },
  },
};

// [PEDAGOGÍA] No es binario: algunas cartas sirven sobre todo al negocio,
// otras a quienes usan la plataforma, y otras reparten beneficios y costos.
// Por eso cada carta dice quién gana y quién paga.
const SERVES = {
  empresa: { label: 'Sirve sobre todo a la empresa', tag: 'bg-amber-400/15 text-amber-300 border-amber-400/40', text: 'text-amber-300' },
  personas: { label: 'Sirve sobre todo a las personas', tag: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/40', text: 'text-emerald-300' },
  mixto: { label: 'Reparte beneficios y costos', tag: 'bg-sky-400/15 text-sky-300 border-sky-400/40', text: 'text-sky-300' },
};

const FEED_LENGTH = 6;

// Arma el feed de la persona a partir de las cartas jugadas.
// [PEDAGOGÍA] El orden lo decide el propio algoritmo: arriba va lo que más
// engagement produce. Las cartas que menos retienen quedan fuera del
// alcance de la persona: también eso es una decisión.
function buildFeed(played, scenario) {
  const ranked = played
    .map((card, i) => ({
      card,
      order: i,
      pull: (card.effects.engagement ?? 0) * (scenario.multipliers.engagement ?? 1),
    }))
    .sort((a, b) => b.pull - a.pull || b.order - a.order);
  const toPost = ({ card }) => {
    const f = CARD_FEED[card.id];
    return { card, serves: f.serves, gana: f.gana, paga: f.paga, ...(f.posts[scenario.id] ?? f.posts.all) };
  };
  return {
    shown: ranked.slice(0, FEED_LENGTH).map(toPost),
    hidden: ranked.slice(FEED_LENGTH).map(({ card }) => card),
  };
}

// good: 1 si subir es deseable, -1 si subir es dañino, 0 si es ambiguo.
// [PEDAGOGÍA] El engagement es ambiguo a propósito: una plataforma sin
// atención no sirve a nadie, pero maximizarla es justo lo que el juego
// pone en cuestión. Por eso su cambio se muestra en gris, sin juicio.
const METRICS = [
  { key: 'diversity', label: 'Diversidad', Icon: Users, bar: 'bg-blue-500', good: 1 },
  { key: 'polarization', label: 'Polarización', Icon: BarChart, bar: 'bg-red-500', good: -1 },
  { key: 'engagement', label: 'Engagement', Icon: TrendingUp, bar: 'bg-yellow-500', good: 0 },
  { key: 'wellbeing', label: 'Bienestar', Icon: ShieldCheck, bar: 'bg-green-500', good: 1 },
];

const INITIAL_METRICS = { diversity: 50, polarization: 50, engagement: 50, wellbeing: 50 };
const ROUNDS = 3;
const PICKS_PER_ROUND = 3;
// [PEDAGOGÍA] Nueve cartas en mano y solo tres jugadas: elegir es sobre todo
// descartar. Con 16 cartas en el mazo alcanza para las tres rondas.
const HAND_SIZE = 9;

const clamp = (v) => Math.max(0, Math.min(100, v));

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Aplica un conjunto de cartas a las métricas, con los multiplicadores del
// escenario. Devuelve las métricas nuevas (limitadas a 0–100).
// [TÉCNICA] Recorre las cuatro métricas siempre, aunque la carta no traiga
// efecto en alguna: así ningún valor queda indefinido (el «NaN» de la
// versión anterior venía de sumar efectos inexistentes).
// [PEDAGOGÍA] Rendimientos decrecientes: entre 0 y 50 una carta sube una
// métrica con toda su fuerza, pero de 50 hacia 100 cada punto cuesta más
// (y lo mismo al bajar hacia 0). Así ninguna métrica se satura en la
// primera ronda y las decisiones de las rondas 2 y 3 siguen notándose.
function softStep(value, delta) {
  const room = delta >= 0 ? (100 - value) / 50 : value / 50;
  return clamp(value + delta * Math.min(1, room));
}

// Efecto real de una carta sobre una métrica en un escenario. Los valores
// de las cartas son los de diseño (+20, +25…); con 9 cartas por partida se
// aplican al 60 % para que el juego tenga recorrido. Las cartas muestran
// este mismo número, así lo que se lee coincide con lo que pasa.
const EFFECT_SCALE = 0.6;
function cardEffect(card, key, scenario) {
  return (card.effects[key] ?? 0) * (scenario?.multipliers[key] ?? 1) * EFFECT_SCALE;
}

function applyCards(metrics, cards, scenario) {
  const next = { ...metrics };
  cards.forEach((card) => {
    METRICS.forEach(({ key }) => {
      next[key] = softStep(next[key], cardEffect(card, key, scenario));
    });
  });
  return next;
}

// [PEDAGOGÍA] Puntuación ponderada. Bienestar y diversidad pesan más;
// la polarización resta (se puntúa su inverso); el engagement cuenta,
// pero es lo que menos pesa. El juego no premia capturar atención.
const WEIGHTS = { wellbeing: 0.35, diversity: 0.3, polarization: 0.25, engagement: 0.1 };

function finalScore(m) {
  return (
    m.wellbeing * WEIGHTS.wellbeing +
    m.diversity * WEIGHTS.diversity +
    (100 - m.polarization) * WEIGHTS.polarization +
    m.engagement * WEIGHTS.engagement
  );
}

function scoreVerdict(score) {
  if (score >= 70) return 'Tu plataforma cuidó a quienes la usan. ¿La habría aprobado la junta directiva?';
  if (score >= 55) return 'Tu plataforma cuidó algunas cosas y sacrificó otras.';
  if (score >= 40) return 'Tu plataforma tiene costos sociales importantes.';
  return 'Tu plataforma podría tener consecuencias sociales graves.';
}

// «A», «A y B», «A, B y C»
function listJoin(items) {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`;
}

// «4 sirvieron sobre todo a la empresa, 1 repartió beneficios y costos…»
// Omite los grupos vacíos y concuerda el verbo con la cantidad.
function servesPhrase(t, personaName) {
  const v = (n, one, many) => (n === 1 ? one : many);
  const parts = [];
  if (t.empresa) parts.push(`${t.empresa} ${v(t.empresa, 'sirvió', 'sirvieron')} sobre todo a la empresa`);
  if (t.personas)
    parts.push(`${t.personas} ${v(t.personas, 'sirvió', 'sirvieron')} sobre todo a personas como ${personaName}`);
  if (t.mixto) parts.push(`${t.mixto} ${v(t.mixto, 'repartió', 'repartieron')} beneficios y costos`);
  return listJoin(parts);
}

function countServes(cards) {
  const t = { empresa: 0, personas: 0, mixto: 0 };
  cards.forEach((c) => (t[CARD_FEED[c.id].serves] += 1));
  return t;
}

// Lecturas sobre lo que ganó y lo que costó el algoritmo del jugador.
// [PEDAGOGÍA] Parten de la partida concreta: la carta que más movió la
// plataforma, a quién sirvieron las cartas, la tensión principal entre
// métricas y lo que el orden por engagement dejó fuera del feed. Máximo
// cuatro, para que se lean.
function tradeOffReadings(m, scenario, played) {
  const out = [];
  const name = (c) => `«${c.name}»`;
  const label = (key) => METRICS.find((x) => x.key === key).label.toLowerCase();
  const d = Object.fromEntries(METRICS.map(({ key }) => [key, m[key] - INITIAL_METRICS[key]]));
  const persona = PERSONAS[scenario.id];

  // 1. La carta que más movió la plataforma.
  let top = null;
  played.forEach((card) =>
    METRICS.forEach(({ key }) => {
      const v = cardEffect(card, key, scenario);
      if (!top || Math.abs(v) > Math.abs(top.v)) top = { card, key, v };
    })
  );
  if (top) {
    out.push(
      `La carta que más movió tu plataforma fue ${name(top.card)}: por sí sola ${
        top.v > 0 ? 'subió' : 'bajó'
      } ${label(top.key)} ${Math.round(Math.abs(top.v))} puntos. ¿La elegiste por eso o a pesar de eso?`
    );
  }

  // 2. A quién sirvieron las cartas.
  const t = countServes(played);
  if (t.empresa >= 5) {
    out.push(
      `${t.empresa} de tus ${played.length} cartas sirvieron sobre todo a la empresa. Así se arma un feed cuando nadie le pregunta a quien lo usa.`
    );
  } else if (t.personas >= 6) {
    out.push(
      `Elegiste sobre todo cartas que cuidan a las personas (${t.personas} de ${played.length}). En una plataforma real, cada una tendría que defenderse ante una junta directiva que mide ingresos.`
    );
  } else {
    out.push(
      `Repartiste tus cartas: de ${played.length}, ${servesPhrase(t, persona.name)}. ¿Qué criterio usaste para decidir cuándo ceder?`
    );
  }

  // 3. La tensión principal entre métricas (como mucho dos).
  const tensions = [];
  if (d.engagement >= 10 && d.wellbeing <= -5) {
    tensions.push(
      'Ganaste atención y perdiste bienestar. Es el modelo de negocio de buena parte de las plataformas: el tiempo en pantalla se mide; el daño, casi nunca.'
    );
  }
  if (d.polarization >= 10) {
    tensions.push(
      scenario.id === 'electoral'
        ? 'La polarización subió en plena campaña. No es solo una métrica: afecta cómo una sociedad decide quién la gobierna.'
        : scenario.id === 'protesta'
        ? 'La polarización subió durante la protesta. Lo que el algoritmo amplifica puede definir si quienes marchan aparecen como ciudadanos con demandas o como una amenaza.'
        : 'La polarización subió. El contenido que enfrenta es el que más circula, y un algoritmo que optimiza circulación termina premiándolo.'
    );
  }
  if (d.diversity <= -10) {
    tensions.push(
      'La diversidad bajó: tu plataforma muestra cada vez más de lo mismo. Así se forman las burbujas, sin que nadie las haya pedido.'
    );
  }
  if (d.wellbeing >= 10 && d.engagement <= -10) {
    tensions.push(
      'Cuidaste el bienestar y el engagement cayó. Una plataforma que nadie usa tampoco protege a nadie: ¿cómo sostener un algoritmo cuidadoso sin depender de capturar atención?'
    );
  }
  if (d.diversity >= 10 && d.polarization <= -10) {
    tensions.push(
      'Abriste el feed a voces distintas y la polarización bajó. Si funciona, ¿por qué crees que pocas plataformas lo hacen?'
    );
  }
  if (scenario.id === 'salud' && d.wellbeing <= -5) {
    tensions.push(
      'En una crisis sanitaria, lo que el algoritmo amplifica puede influir en decisiones sobre la propia salud.'
    );
  }
  out.push(...tensions.slice(0, 2));

  // 4. Lo que el orden por engagement dejó fuera del feed.
  const buried = buildFeed(played, scenario).hidden.filter((c) => CARD_FEED[c.id].serves !== 'empresa');
  if (buried.length > 0 && out.length < 4) {
    out.push(
      `Jugaste ${listJoin(buried.map(name))}, pero el orden por engagement ${
        buried.length === 1 ? 'la dejó' : 'las dejó'
      } fuera de lo que vio ${persona.name}. Elegir bien no basta si el orden lo decide la atención.`
    );
  }

  if (out.length < 3) {
    out.push(
      'Tu plataforma quedó relativamente equilibrada. Aun así, cada carta tuvo un costo: el equilibrio también es una decisión sobre qué sacrificar.'
    );
  }
  return out.slice(0, 4);
}

// [PEDAGOGÍA] Preguntas puente: llevan lo que pasó en el juego a la
// experiencia propia de quien juega con sus redes.
const REFLECTION_QUESTIONS = [
  'Abre la red social que más usas. ¿Qué cartas crees que eligieron para ti?',
  '¿Qué viste hoy en tu feed que no habrías buscado por tu cuenta?',
  '¿Quién gana cuando pasas más tiempo ahí? ¿Y quién pierde?',
  'En unas elecciones o en una emergencia, ¿qué cambiaría si tu feed estuviera configurado de otra forma?',
  '¿Qué te gustaría saber de las decisiones que ordenan tu feed? ¿A quién se lo preguntarías?',
];

// ─── Componentes de interfaz ─────────────────────────────────

function DeltaLabel({ delta, good }) {
  const rounded = Math.round(delta);
  let color = 'text-slate-400';
  if (rounded !== 0 && good !== 0) {
    const positive = rounded * good > 0;
    color = positive ? 'text-green-400' : 'text-red-400';
  }
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '±';
  return (
    <span className={`ml-2 tabular-nums ${color}`}>
      ({sign}
      {Math.abs(rounded)})
    </span>
  );
}

// preview: valor proyectado (vista previa). from: si se da, el paréntesis
// muestra el cambio acumulado desde ese valor en lugar de la vista previa.
function MetricBar({ metric, value, preview, from }) {
  const { label, Icon, bar, good } = metric;
  const delta = preview - value;
  const shownDelta = from === undefined ? delta : value - from;
  const low = Math.min(value, preview);
  const high = Math.max(value, preview);
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2 text-slate-200">
        <span className="flex items-center gap-2">
          <Icon size={20} className="text-slate-300" aria-hidden="true" />
          {label}
        </span>
        <span className="tabular-nums">
          {Math.round(value)}%
          <DeltaLabel delta={shownDelta} good={good} />
        </span>
      </div>
      <div
        className="relative h-3 rounded-full bg-slate-700 overflow-hidden"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
      >
        <div
          className={`absolute inset-y-0 left-0 ${bar} transition-all duration-500`}
          style={{ width: `${low}%` }}
        />
        {/* Vista previa: el tramo que ganaría o perdería la métrica */}
        {delta !== 0 && (
          <div
            className={`absolute inset-y-0 ${bar} opacity-40 transition-all duration-300`}
            style={{ left: `${low}%`, width: `${high - low}%` }}
          />
        )}
      </div>
    </div>
  );
}

function EffectList({ effects, scenario }) {
  return (
    <ul className="mt-2 space-y-0.5 text-xs">
      {METRICS.filter((m) => effects[m.key]).map((m) => {
        const val = Math.round(effects[m.key] * (scenario?.multipliers[m.key] ?? 1) * EFFECT_SCALE);
        const color =
          m.good === 0 ? 'text-slate-300' : val * m.good > 0 ? 'text-green-400' : 'text-red-400';
        return (
          <li key={m.key} className={`tabular-nums ${color}`}>
            {val > 0 ? '+' : '−'}
            {Math.abs(val)} {m.label}
          </li>
        );
      })}
    </ul>
  );
}

function HandCard({ card, onSelect, disabled, scenario }) {
  const t = CARD_TYPES[card.type];
  return (
    <button
      type="button"
      onClick={() => onSelect(card)}
      disabled={disabled}
      aria-label={`Elegir ${card.name}, carta de tipo ${t.label}`}
      className={`group flex flex-col items-center text-center rounded-xl border-2 px-3 pt-5 pb-4 w-[calc(50%-0.375rem)] sm:w-[9.5rem] min-h-[18rem] transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60 ${t.card} ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'hover:-translate-y-1 hover:shadow-xl'
      }`}
    >
      <span className="text-5xl leading-none mb-4" aria-hidden="true">
        {card.icon}
      </span>
      <span className="text-lg font-bold text-white leading-tight mb-2 [hyphens:auto]" lang="es">
        {card.name}
      </span>
      <span className="text-sm text-slate-300 leading-snug">{card.description}</span>
      {/* Efectos visibles al pasar el cursor o al enfocar con teclado */}
      <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
        <EffectList effects={card.effects} scenario={scenario} />
      </span>
      <span className="mt-auto pt-3">
        <span className="inline-block rounded-full bg-slate-700/80 px-3 py-1 text-sm font-semibold text-slate-100">
          {t.label}
        </span>
      </span>
    </button>
  );
}

function SlotCard({ card, onRemove, scenario }) {
  if (!card) {
    return (
      <div
        className="flex items-center justify-center rounded-xl bg-slate-800/80 min-h-[10rem] text-5xl text-slate-600"
        aria-hidden="true"
      >
        ?
      </div>
    );
  }
  const t = CARD_TYPES[card.type];
  return (
    <button
      type="button"
      onClick={() => onRemove(card)}
      aria-label={`Quitar ${card.name}`}
      className={`relative flex flex-col items-center text-center rounded-xl border-2 p-3 min-h-[10rem] transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60 ${t.card}`}
    >
      <X size={16} className="absolute top-2 right-2 text-slate-400" aria-hidden="true" />
      <span className="text-3xl mb-1" aria-hidden="true">
        {card.icon}
      </span>
      <span className="font-bold text-white leading-tight">{card.name}</span>
      <EffectList effects={card.effects} scenario={scenario} />
    </button>
  );
}

const Panel = ({ className = '', children }) => (
  <div className={`rounded-xl border border-slate-700 bg-slate-800/40 ${className}`}>{children}</div>
);

// Botones: el principal es cian sólido con texto oscuro; el secundario, gris.
const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-bold text-tinta hover:bg-cyan-300 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60';
const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-slate-700 px-6 py-3 font-bold text-white hover:bg-slate-600 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60';

function TopBar({ onHome }) {
  return (
    <header className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 pt-5">
      <a
        href="https://lama.lat"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-baseline gap-3 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        <span className="text-xl font-extrabold tracking-tight text-white">LAMA</span>
        <span className="hidden sm:inline text-sm text-slate-400">
          Laboratorio de Mediaciones Algorítmicas
        </span>
      </a>
      {onHome && (
        <button
          type="button"
          onClick={onHome}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <Home size={16} aria-hidden="true" />
          Inicio
        </button>
      )}
    </header>
  );
}

function Credits() {
  return (
    <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-10 pt-6 text-sm text-slate-500">
      <div className="border-t border-slate-800 pt-6 space-y-1">
        <p>
          <span className="text-slate-300">Algoritmos en Acción</span>, por Kevin Alexis García /
          Laboratorio de Mediaciones Algorítmicas (LAMA).
        </p>
        <p>
          Escuela de Comunicación Social, Universidad del Valle, Cali, Colombia.{' '}
          <a
            href="https://lama.lat"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-cyan-300"
          >
            lama.lat
          </a>
        </p>
        <p>Programado con la asistencia de Claude Opus 5.5 (Anthropic).</p>
      </div>
    </footer>
  );
}

// Una publicación del feed. Si ya se revelaron las decisiones, muestra
// qué carta la produjo y a quién sirve.
function FeedPost({ post, revealed }) {
  const t = CARD_TYPES[post.card.type];
  const s = SERVES[post.serves];
  let body;
  if (post.kind === 'sistema') {
    body = (
      <div className="flex gap-3 items-start">
        <Info size={20} className="shrink-0 mt-0.5 text-sky-300" aria-hidden="true" />
        <p className="text-slate-200">{post.text}</p>
      </div>
    );
  } else if (post.kind === 'aviso') {
    body = (
      <div className="flex gap-3 items-start">
        <Bell size={20} className="shrink-0 mt-0.5 text-rose-300" aria-hidden="true" />
        <p className="text-slate-200 font-semibold">{post.text}</p>
      </div>
    );
  } else if (post.kind === 'retirado') {
    body = (
      <div className="flex gap-3 items-start">
        <EyeOff size={20} className="shrink-0 mt-0.5 text-slate-500" aria-hidden="true" />
        <div>
          <p className="text-slate-400 italic">Esta publicación fue retirada automáticamente.</p>
          {revealed && <p className="text-slate-300 text-sm mt-1">{post.text}</p>}
        </div>
      </div>
    );
  } else {
    body = (
      <div className="flex gap-3 items-start">
        <span
          className="shrink-0 grid place-items-center h-10 w-10 rounded-full bg-slate-700 text-sm font-bold text-slate-200"
          aria-hidden="true"
        >
          {post.author.charAt(0)}
        </span>
        <div>
          <p className="font-bold text-white leading-tight">{post.author}</p>
          <p className="text-slate-200 mt-1">{post.text}</p>
        </div>
      </div>
    );
  }
  return (
    <li
      className={`rounded-xl border p-4 transition-colors ${
        post.kind === 'retirado' ? 'border-dashed border-slate-700 bg-transparent' : 'border-slate-700 bg-slate-800/60'
      } ${revealed ? 'ring-1 ring-slate-600' : ''}`}
    >
      {body}
      {revealed && (
        <div className="mt-3 pt-3 border-t border-slate-700/70 text-sm">
          <p className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 font-semibold text-white ${t.card}`}>
              <span aria-hidden="true">{post.card.icon}</span>
              {post.card.name}
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${s.tag}`}>{s.label}</span>
          </p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-slate-400">
            <dt className="font-semibold text-slate-300">Gana:</dt>
            <dd>{post.gana}</dd>
            <dt className="font-semibold text-slate-300">Paga:</dt>
            <dd>{post.paga}</dd>
          </dl>
        </div>
      )}
    </li>
  );
}

// Sección plegable de los resultados: título y una pista de qué contiene.
function Disclosure({ Icon, title, hint, children }) {
  return (
    <details className="group rounded-xl border border-slate-700 bg-slate-800/40 open:bg-slate-800/60 transition-colors">
      <summary className="cursor-pointer list-none flex items-center gap-4 p-5 sm:px-6 rounded-xl hover:bg-slate-800/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60">
        <Icon size={24} className="shrink-0 text-cyan-300" aria-hidden="true" />
        <span className="flex-1">
          <span className="block text-lg sm:text-xl font-bold text-white">{title}</span>
          <span className="block text-sm text-slate-400">{hint}</span>
        </span>
        <ChevronDown
          size={22}
          className="shrink-0 text-slate-400 group-open:rotate-180 transition-transform"
          aria-hidden="true"
        />
      </summary>
      <div className="px-5 sm:px-6 pb-6 pt-1">{children}</div>
    </details>
  );
}

const PageShell = ({ children, onHome }) => (
  <div className="min-h-screen bg-tinta text-slate-100">
    <TopBar onHome={onHome} />
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">{children}</main>
    <Credits />
  </div>
);

// Abanico de la portada: las cinco cartas de la primera mano del juego.
const FAN_IDS = ['burbuja', 'debate', 'baile', 'clickbait', 'educativo'];
// [TÉCNICA] La separación entre cartas (--s) depende del ancho de pantalla,
// para que el abanico nunca invada la columna del título.
const FAN = [
  { x: 'calc(var(--s) * -2)', r: '-16deg', d: '0ms' },
  { x: 'calc(var(--s) * -1)', r: '-8deg', d: '90ms' },
  { x: '0px', r: '0deg', d: '180ms' },
  { x: 'calc(var(--s) * 1)', r: '8deg', d: '270ms' },
  { x: 'calc(var(--s) * 2)', r: '16deg', d: '360ms' },
];

function CardFan() {
  const cards = FAN_IDS.map((id) => DECK.find((c) => c.id === id));
  return (
    <div className="relative h-56 sm:h-72 w-full select-none overflow-x-clip [--s:3.4rem] sm:[--s:5.2rem] lg:[--s:2.8rem] xl:[--s:4.9rem]" aria-hidden="true">
      {cards.map((card, i) => {
        const t = CARD_TYPES[card.type];
        return (
          <div
            key={card.id}
            className="abanico-carta absolute left-1/2 top-4 -ml-[3.75rem] sm:-ml-[4.75rem] w-[7.5rem] sm:w-[9.5rem] h-44 sm:h-60 rounded-xl bg-tinta shadow-2xl shadow-black/60"
            style={{ '--x': FAN[i].x, '--r': FAN[i].r, '--d': FAN[i].d, zIndex: 5 - Math.abs(2 - i) }}
          >
            <div className={`h-full rounded-xl border-2 flex flex-col items-center text-center px-2 pt-4 pb-3 ${t.card}`}>
              <span className="text-4xl sm:text-5xl leading-none mb-3">{card.icon}</span>
              <span className="text-sm sm:text-base font-bold text-white leading-tight">{card.name}</span>
              <span className="mt-auto rounded-full bg-slate-700/80 px-2.5 py-0.5 text-xs font-semibold text-slate-100">
                {t.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Juego ───────────────────────────────────────────────────

export default function AlgorithmCardGame() {
  const [gameState, setGameState] = useState('menu'); // menu | playing | results
  const [scenario, setScenario] = useState(null);
  const [round, setRound] = useState(1);
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const [deck, setDeck] = useState([]); // cartas que aún no se han repartido
  const [hand, setHand] = useState([]);
  const [selected, setSelected] = useState([]);
  const [history, setHistory] = useState([]); // { round, cards, before, after }
  const [revealed, setRevealed] = useState(false); // feed: ¿ya se revelaron las decisiones?
  // Sorteo tipo ruleta: índice resaltado y fase ('girando' | 'elegido').
  const [spinIdx, setSpinIdx] = useState(null);
  const [spinPhase, setSpinPhase] = useState(null);
  const spinTimers = useRef([]);
  useEffect(() => () => spinTimers.current.forEach(clearTimeout), []);

  const preview = useMemo(
    () => applyCards(metrics, selected, scenario),
    [metrics, selected, scenario]
  );

  const startGame = (chosen) => {
    const sc = chosen ?? SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)];
    const shuffled = shuffle(DECK);
    setScenario(sc);
    setRound(1);
    setMetrics(INITIAL_METRICS);
    setHand(shuffled.slice(0, HAND_SIZE));
    setDeck(shuffled.slice(HAND_SIZE));
    setSelected([]);
    setHistory([]);
    setRevealed(false);
    setGameState('playing');
  };

  // [TÉCNICA] El resaltado salta de escenario en escenario con pausas cada
  // vez más largas (desaceleración cuadrática) hasta caer en el elegido.
  // Con movimiento reducido salta directo al resultado.
  const spinScenario = () => {
    if (spinPhase) return;
    const n = SCENARIOS.length;
    const target = Math.floor(Math.random() * n);
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const steps = reduce ? target : n * 4 + target; // termina en el índice elegido
    setSpinPhase('girando');
    let t = 0;
    for (let k = 0; k <= steps; k++) {
      if (k > 0) t += reduce ? 0 : 45 + k * k * 1.7;
      spinTimers.current.push(setTimeout(() => setSpinIdx(k % n), t));
    }
    spinTimers.current.push(setTimeout(() => setSpinPhase('elegido'), t + 10));
    spinTimers.current.push(
      setTimeout(() => {
        setSpinPhase(null);
        setSpinIdx(null);
        startGame(SCENARIOS[target]);
      }, t + (reduce ? 400 : 1100))
    );
  };

  const selectCard = (card) => {
    if (selected.length >= PICKS_PER_ROUND) return;
    setSelected([...selected, card]);
    setHand(hand.filter((c) => c.id !== card.id));
  };

  const removeCard = (card) => {
    setSelected(selected.filter((c) => c.id !== card.id));
    setHand([...hand, card]);
  };

  const confirmRound = () => {
    if (selected.length !== PICKS_PER_ROUND) return;
    const after = applyCards(metrics, selected, scenario);
    setHistory([...history, { round, cards: selected, before: metrics, after }]);
    setMetrics(after);

    if (round >= ROUNDS) {
      setRevealed(false);
      setGameState('feed');
      return;
    }
    // [PEDAGOGÍA] Las cartas no elegidas vuelven al mazo: lo que se descartó
    // puede reaparecer, pero lo jugado ya no se puede deshacer.
    const pool = shuffle([...deck, ...hand]);
    setHand(pool.slice(0, HAND_SIZE));
    setDeck(pool.slice(HAND_SIZE));
    setSelected([]);
    setRound(round + 1);
  };

  const goMenu = () => {
    setGameState('menu');
    setScenario(null);
  };

  // ── Menú inicial ──
  // [PEDAGOGÍA] La portada dice solo lo necesario para empezar: qué es,
  // dónde se juega y cómo. Las reglas quedan plegadas; el juego las enseña.
  if (gameState === 'menu') {
    return (
      <PageShell>
        <section className="grid items-center gap-6 lg:gap-12 lg:grid-cols-[1fr_1.1fr] mb-14 lg:mb-20">
          <div className="order-2 lg:order-1 text-center lg:text-left">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[0.95] tracking-tight text-white mb-5">
              Algoritmos en Acción
            </h1>
            <p className="text-lg sm:text-xl text-slate-300 max-w-md mx-auto lg:mx-0">
              Arma el algoritmo de una plataforma, carta por carta, y mira qué le hace a la gente
              que la usa.
            </p>
          </div>
          <div className="order-1 lg:order-2">
            <CardFan />
          </div>
        </section>

        <section aria-labelledby="escenarios">
          <h2 id="escenarios" className="text-2xl sm:text-3xl font-bold text-white mb-2">
            ¿Dónde vas a jugar?
          </h2>
          <p className="text-slate-400 mb-6">
            El contexto cambia cuánto pesa cada carta.
          </p>
          <div className="grid gap-4 sm:grid-cols-3 mb-6">
            {SCENARIOS.map((sc, i) => {
              const Icon = SCENARIO_ICONS[sc.id];
              const lit = spinIdx === i;
              const won = lit && spinPhase === 'elegido';
              let state = 'border-slate-700 bg-slate-800/40 hover:border-cyan-400 hover:bg-slate-800';
              if (spinPhase && !lit) state = 'border-slate-800 bg-slate-800/20 opacity-50';
              if (lit) state = 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_0_4px_rgba(34,211,238,0.18)]';
              if (won) state = 'border-cyan-300 bg-cyan-400/20 shadow-[0_0_0_6px_rgba(34,211,238,0.35),0_0_40px_rgba(34,211,238,0.35)] scale-[1.03]';
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => startGame(sc)}
                  disabled={!!spinPhase}
                  className={`group flex flex-col justify-start text-left rounded-xl border-2 p-5 transition-all duration-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60 ${state}`}
                >
                  <span className="flex items-center justify-between gap-3 mb-3">
                    <span
                      className={`grid place-items-center h-11 w-11 rounded-xl ring-1 transition-colors ${
                        lit ? 'bg-cyan-400 text-tinta ring-cyan-300' : 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/30'
                      }`}
                      aria-hidden="true"
                    >
                      <Icon size={22} />
                    </span>
                    <Play
                      size={18}
                      className="shrink-0 text-slate-500 group-hover:text-cyan-300 transition-colors"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-lg font-bold text-white mb-1">{sc.title}</span>
                  <span className="block text-slate-300">{sc.description}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={spinScenario}
                disabled={!!spinPhase}
                className={`${BTN_PRIMARY} disabled:cursor-wait disabled:hover:bg-cyan-400`}
              >
                <Dices
                  size={20}
                  className={spinPhase === 'girando' ? 'motion-safe:animate-spin' : ''}
                  aria-hidden="true"
                />
                {spinPhase ? 'Sorteando…' : 'Sortear escenario'}
              </button>
              <p className="text-slate-300 font-semibold" aria-live="polite">
                {spinPhase === 'elegido' ? `¡${SCENARIOS[spinIdx].title}!` : ''}
              </p>
            </div>

            <details className="group sm:max-w-md rounded-xl border border-slate-800 px-5 py-3 text-slate-300 open:bg-slate-800/30">
              <summary className="cursor-pointer list-none font-semibold text-white flex items-center justify-between gap-6 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
                ¿Cómo se juega?
                <span className="text-slate-500 group-open:rotate-45 transition-transform text-xl leading-none" aria-hidden="true">+</span>
              </summary>
              <ul className="mt-3 space-y-2 text-sm">
                <li>Son 3 rondas. En cada una recibes 9 cartas y juegas 3.</li>
                <li>Antes de confirmar, las métricas te muestran entre paréntesis cuánto cambiarían.</li>
                <li>Al final ves lo que vio una persona en tu plataforma, y por qué.</li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(CARD_TYPES).map(([key, t]) => (
                  <span key={key} className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-xs">
                    <span className={`h-2 w-2 rounded-full ${t.dot}`} aria-hidden="true" />
                    {t.label}
                  </span>
                ))}
              </div>
            </details>
          </div>
        </section>
      </PageShell>
    );
  }

  // ── El feed de una persona ──
  if (gameState === 'feed') {
    const persona = PERSONAS[scenario.id];
    const played = history.flatMap((h) => h.cards);
    const { shown, hidden } = buildFeed(played, scenario);
    const tally = countServes(played);
    return (
      <PageShell onHome={goMenu}>
        <div className="max-w-xl mx-auto">
          <p className="flex items-center gap-2 text-slate-400 mb-2">
            <Users size={18} aria-hidden="true" />
            Escenario: <span className="text-cyan-300 font-semibold">{scenario.title}</span>
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Esto vio {persona.name} en tu plataforma
          </h1>
          <div className="flex items-center gap-3 mb-8">
            <span className="grid place-items-center h-11 w-11 shrink-0 rounded-full bg-cyan-400 text-tinta text-lg font-extrabold" aria-hidden="true">
              {persona.initials}
            </span>
            <p className="text-slate-300">{persona.line}</p>
          </div>

          {revealed && (
            <div className="rounded-xl border border-cyan-400/40 bg-cyan-400/10 p-5 mb-6" role="status">
              <p className="text-white font-semibold mb-2">
                {persona.name} nunca supo que elegiste estas cartas.
              </p>
              <p className="text-slate-300 text-sm">
                De tus {played.length} cartas, {servesPhrase(tally, persona.name)}. El orden también
                lo decidiste tú: arriba va lo que más retiene.
              </p>
            </div>
          )}

          <ol className="space-y-3 mb-6" aria-label={`Feed de ${persona.name}`}>
            {shown.map((post) => (
              <FeedPost key={post.card.id} post={post} revealed={revealed} />
            ))}
          </ol>

          {revealed && hidden.length > 0 && (
            <div className="rounded-xl border border-dashed border-slate-700 p-4 mb-6 text-sm text-slate-400">
              <p className="mb-2">
                Quedaron tan abajo que {persona.name} no alcanzó a verlas:
              </p>
              <p className="flex flex-wrap gap-2">
                {hidden.map((c) => (
                  <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-300">
                    <span aria-hidden="true">{c.icon}</span>
                    {c.name}
                  </span>
                ))}
              </p>
            </div>
          )}

          <div className="flex justify-center">
            {revealed ? (
              <button type="button" onClick={() => setGameState('results')} className={BTN_PRIMARY}>
                Ver resultados
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            ) : (
              <button type="button" onClick={() => setRevealed(true)} className={BTN_PRIMARY}>
                <Eye size={20} aria-hidden="true" />
                ¿Por qué {persona.name} vio esto?
              </button>
            )}
          </div>
        </div>
      </PageShell>
    );
  }

  // ── Resultados finales ──
  // [PEDAGOGÍA] Lectura por capas: a la vista solo el puntaje y las
  // métricas. Las lecturas, el detalle por ronda y las preguntas se abren a
  // pedido, para que cada quien elija por dónde empezar el análisis.
  if (gameState === 'results') {
    const score = finalScore(metrics);
    const played = history.flatMap((h) => h.cards);
    const readings = tradeOffReadings(metrics, scenario, played);
    return (
      <PageShell onHome={goMenu}>
        <div className="max-w-5xl mx-auto">
          <p className="flex items-center gap-2 text-slate-400 mb-2">
            <Users size={18} aria-hidden="true" />
            Escenario: <span className="text-cyan-300 font-semibold">{scenario.title}</span>
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-6">
            Así quedó tu plataforma
          </h1>

          <Panel className="grid gap-8 md:grid-cols-[1fr_1.3fr] p-6 sm:p-8 mb-6">
            <div className="text-center md:text-left md:border-r md:border-slate-700 md:pr-8 flex flex-col justify-center">
              <p className="text-slate-400 mb-1">Puntaje</p>
              <p className="text-7xl font-extrabold text-white tabular-nums leading-none mb-3">
                {Math.round(score)}
                <span className="text-2xl font-bold text-slate-500">/100</span>
              </p>
              <p className="text-lg text-slate-200 mb-4">{scoreVerdict(score)}</p>
              <details className="group text-sm text-slate-400">
                <summary className="cursor-pointer list-none inline-flex items-center gap-1 rounded hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
                  ¿Cómo se calcula?
                  <ChevronDown size={16} className="group-open:rotate-180 transition-transform" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-left">
                  Bienestar pesa 35 %, diversidad 30 %, baja polarización 25 % y engagement 10 %.
                  El juego no premia capturar atención: premia cuidar a quienes usan la plataforma.
                </p>
              </details>
            </div>
            <div>
              {METRICS.map((m) => (
                <MetricBar
                  key={m.key}
                  metric={m}
                  value={metrics[m.key]}
                  preview={metrics[m.key]}
                  from={INITIAL_METRICS[m.key]}
                />
              ))}
              <p className="text-xs text-slate-500">
                Entre paréntesis, el cambio desde el 50 % con que empezó cada métrica.
              </p>
            </div>
          </Panel>

          <div className="space-y-3 mb-10">
            <Disclosure
              Icon={Scale}
              title="Lo que ganó y lo que costó tu algoritmo"
              hint={
                `${readings.length} lecturas de las decisiones que tomaste`
              }
            >
              <ul className="space-y-3 text-slate-200">
                {readings.map((r, i) => (
                  <li key={i} className="border-l-2 border-cyan-500 pl-4">
                    {r}
                  </li>
                ))}
              </ul>
            </Disclosure>

            <Disclosure
              Icon={Layers}
              title="Tu algoritmo, ronda por ronda"
              hint={`Las ${played.length} cartas que jugaste, a quién sirvió cada una y qué movió cada ronda`}
            >
              <div className="grid gap-4 md:grid-cols-3">
                {history.map((h) => (
                  <div key={h.round} className="rounded-lg bg-slate-800/80 p-4">
                    <p className="text-sm text-slate-400 mb-2">Ronda {h.round}</p>
                    <ul className="space-y-1 mb-3">
                      {h.cards.map((c) => (
                        <li key={c.id}>
                          <span className="flex items-center gap-2">
                            <span aria-hidden="true">{c.icon}</span>
                            {c.name}
                          </span>
                          <span className={`ml-7 text-xs ${SERVES[CARD_FEED[c.id].serves].text}`}>
                            {SERVES[CARD_FEED[c.id].serves].label}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <ul className="text-xs space-y-0.5">
                      {METRICS.map((m) => (
                        <li key={m.key} className="flex justify-between text-slate-300">
                          {m.label}
                          <DeltaLabel delta={h.after[m.key] - h.before[m.key]} good={m.good} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Disclosure>

            <Disclosure
              Icon={MessageCircle}
              title="Preguntas para el debate"
              hint={`${REFLECTION_QUESTIONS.length} preguntas para conversar en grupo`}
            >
              <ol className="list-decimal list-inside space-y-2 text-slate-200">
                {REFLECTION_QUESTIONS.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </Disclosure>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <button type="button" onClick={() => startGame(scenario)} className={BTN_PRIMARY}>
              <RotateCcw size={20} aria-hidden="true" />
              Jugar de nuevo este escenario
            </button>
            <button type="button" onClick={() => setGameState('feed')} className={BTN_SECONDARY}>
              <Eye size={20} aria-hidden="true" />
              Ver de nuevo el feed
            </button>
            <button type="button" onClick={goMenu} className={BTN_SECONDARY}>
              <Home size={20} aria-hidden="true" />
              Volver al inicio
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  // ── Juego activo ──
  const remaining = PICKS_PER_ROUND - selected.length;
  const ready = remaining === 0;
  const ScenarioIcon = SCENARIO_ICONS[scenario.id];
  const lastRound = round === ROUNDS;

  return (
    <PageShell onHome={goMenu}>
      {/* Encabezado: escenario y ronda */}
      <Panel className="p-5 sm:p-7 mb-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <span
              className="grid place-items-center h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl bg-cyan-400/10 ring-1 ring-cyan-400/30 text-cyan-300"
              aria-hidden="true"
            >
              <ScenarioIcon size={30} />
            </span>
            <div>
              <p className="text-sm text-slate-400">Escenario</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                {scenario.title}
              </h1>
              <p className="text-slate-300 mt-1">{scenario.context}</p>
            </div>
          </div>

          <div className="md:text-right shrink-0">
            <p className="text-slate-400 mb-2">
              Ronda <span className="text-white text-2xl font-extrabold tabular-nums">{round}</span>{' '}
              de {ROUNDS}
            </p>
            <ol className="flex gap-1.5 md:justify-end" aria-hidden="true">
              {Array.from({ length: ROUNDS }).map((_, i) => (
                <li
                  key={i}
                  className={`h-2 w-12 rounded-full ${
                    i < round - 1 ? 'bg-cyan-400' : i === round - 1 ? 'bg-cyan-400/60' : 'bg-slate-700'
                  }`}
                />
              ))}
            </ol>
          </div>
        </div>
      </Panel>

      <div className="grid gap-10 lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Métricas */}
        <Panel className="p-6 sm:p-8 self-start lg:sticky lg:top-6">
          <h2 className="text-2xl font-bold text-white mb-6">Métricas Sociales</h2>
          {METRICS.map((m) => (
            <MetricBar key={m.key} metric={m} value={metrics[m.key]} preview={preview[m.key]} />
          ))}

          {history.length > 0 && (
            <div className="mt-6 border-t border-slate-700 pt-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">Rondas jugadas</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                {history.map((h) => (
                  <li key={h.round}>
                    <span className="text-slate-500 mr-2">R{h.round}</span>
                    {h.cards.map((c) => c.name).join(' · ')}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>

        <div>
          {/* Cartas seleccionadas */}
          <h2 className="text-2xl font-bold text-slate-200 mb-5">
            Cartas Seleccionadas ({selected.length}/{PICKS_PER_ROUND})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 rounded-xl border border-dashed border-slate-600 p-6 mb-10">
            {Array.from({ length: PICKS_PER_ROUND }).map((_, i) => (
              <SlotCard key={i} card={selected[i]} onRemove={removeCard} scenario={scenario} />
            ))}
          </div>

          {/* Mano */}
          <h2 className="text-2xl font-bold text-slate-200 mb-5">
            Tu Mano de Cartas{' '}
            {ready ? '(listo para confirmar)' : `(Elige ${remaining} más)`}
          </h2>
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {hand.map((card) => (
              <HandCard
                key={card.id}
                card={card}
                onSelect={selectCard}
                disabled={ready}
                scenario={scenario}
              />
            ))}
          </div>

          {/* Barra de confirmación: queda fija abajo mientras se recorre la mano */}
          <div className="sticky bottom-4 z-20">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-tinta/90 backdrop-blur-md px-4 sm:px-5 py-4 shadow-2xl shadow-black/60">
              <div className="flex items-center gap-4">
                <ol className="flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: PICKS_PER_ROUND }).map((_, i) => {
                    const c = selected[i];
                    return (
                      <li
                        key={i}
                        className={`grid place-items-center h-11 w-8 rounded-md border-2 text-base transition-colors ${
                          c ? CARD_TYPES[c.type].card : 'border-dashed border-slate-600 text-slate-600'
                        }`}
                      >
                        {c ? c.icon : ''}
                      </li>
                    );
                  })}
                </ol>
                <p className="text-sm sm:text-base text-slate-300" aria-live="polite">
                  {ready
                    ? 'Listo. Mira la vista previa en las métricas.'
                    : `Elige ${remaining} ${remaining === 1 ? 'carta' : 'cartas'} más`}
                </p>
              </div>
              <button
                type="button"
                onClick={confirmRound}
                disabled={!ready}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-lg font-bold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/60 ${
                  ready
                    ? 'bg-cyan-400 text-tinta shadow-lg shadow-cyan-500/30 hover:bg-cyan-300'
                    : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                }`}
              >
                {lastRound ? 'Aplicar y ver qué pasó' : `Aplicar ronda ${round}`}
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
