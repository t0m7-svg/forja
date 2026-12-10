import { nuevoId } from './almacen';
import { C } from './estilo';
import type { GrupoAtletas, Macrociclo, Mesociclo, Microciclo, Rutina, Sesion, TipoMeso, TipoMicro } from './tipos';

// ---------------------------------------------------------------------------
// Periodización del entrenamiento
//  · Macrociclo: toda la temporada o preparación (por ejemplo 12 a 16 semanas hasta una competencia).
//  · Mesociclo: bloque de 2 a 6 semanas con un objetivo principal.
//  · Microciclo: 1 semana; define cuánto volumen y qué intensidad (RPE) toca.
// Tipos de mesociclo según la periodización por bloques (Issurin, 2008) y de
// microciclo según la clasificación clásica (Matveyev; Platonov).
// ---------------------------------------------------------------------------

export const TIPOS_MESO: { id: TipoMeso; color: string; texto: string }[] = [
  { id: 'Acumulación', color: C.acento, texto: 'Mucho volumen e intensidad moderada (RPE 6-8). Construye la base: hipertrofia, resistencia a la fuerza y técnica.' },
  { id: 'Transformación', color: C.turquesa, texto: 'Menos volumen y más intensidad (RPE 7-9). Convierte la base en fuerza máxima y capacidades específicas del deporte.' },
  { id: 'Realización', color: '#f5c542', texto: 'Volumen bajo e intensidad alta (RPE 8-10). Afinar y llegar al máximo rendimiento (puesta a punto o taper).' },
  { id: 'Transición', color: '#6b7280', texto: 'Recuperación activa después de una competencia o temporada: poco volumen, baja intensidad, variedad.' },
];

export const TIPOS_MICRO: { id: TipoMicro; texto: string }[] = [
  { id: 'Introductorio', texto: 'Cargas moderadas para adaptarse al bloque nuevo.' },
  { id: 'Carga', texto: 'Semana de trabajo normal: aquí se acumula la mayor parte del estímulo.' },
  { id: 'Choque', texto: 'La semana más exigente del bloque (sobrecarga). Debe ir seguida de una descarga.' },
  { id: 'Descarga', texto: 'Baja el volumen 40-60% manteniendo algo de intensidad, para recuperar y asimilar.' },
  { id: 'Competencia', texto: 'Semana de la competencia o de test de máximos. Volumen mínimo.' },
  { id: 'Recuperación', texto: 'Descanso activo: movilidad, cardio suave, poca carga.' },
];

export const colorMeso = (t: TipoMeso) => TIPOS_MESO.find((x) => x.id === t)?.color ?? C.acento;

export const DIAS_CORTOS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const SEMANA = 7 * 86400000;

/** Lunes de la semana de una fecha (00:00). */
export function lunesDe(ms: number) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

/** Todas las semanas del macrociclo en orden, con su mesociclo y fecha. */
export function semanas(m: Macrociclo) {
  const lista: { meso: Mesociclo; mi: number; micro: Microciclo; wi: number; n: number; inicio: number }[] = [];
  m.mesociclos.forEach((meso, mi) => meso.microciclos.forEach((micro, wi) => {
    const n = lista.length;
    // Se suma por días (no por ms) para no descuadrarse con el cambio de horario.
    const d = new Date(m.inicio);
    d.setDate(d.getDate() + n * 7);
    lista.push({ meso, mi, micro, wi, n, inicio: d.getTime() });
  }));
  return lista;
}

/** Semana actual (índice) o null si el plan no ha empezado o ya terminó. */
export function semanaActual(m: Macrociclo, ahora = Date.now()) {
  const n = Math.floor((ahora - m.inicio) / SEMANA);
  const total = semanas(m).length;
  return n >= 0 && n < total ? n : null;
}

/** Qué rutina toca hoy según el plan (o null). */
export function hoyToca(m: Macrociclo, ahora = Date.now()) {
  const n = semanaActual(m, ahora);
  if (n == null) return null;
  const s = semanas(m)[n];
  const dia = (new Date(ahora).getDay() + 6) % 7;
  const rutinaId = s.micro.dias[dia];
  return rutinaId ? { rutinaId, semana: s } : null;
}

/** Ids de las personas a quienes va dirigido el plan (undefined = tú). */
export function personasDe(m: Macrociclo, grupos: GrupoAtletas[]): (string | undefined)[] {
  if (!m.para) return [undefined];
  if (m.para.tipo === 'atleta') return [m.para.id];
  return grupos.find((g) => g.id === m.para!.id)?.atletaIds ?? [];
}

/** Días de esa semana en que se entrenó (de las personas del plan). */
export function diasHechos(inicioSemana: number, sesiones: Sesion[], personas: (string | undefined)[]) {
  const dias = new Set<number>();
  for (const s of sesiones) {
    if (s.inicio < inicioSemana || s.inicio >= inicioSemana + SEMANA) continue;
    if (!personas.includes(s.atletaId ?? undefined)) continue;
    dias.add(Math.floor((s.inicio - inicioSemana) / 86400000));
  }
  return dias.size;
}

// ---------- Plantillas ----------
type Sem = [TipoMicro, number, number]; // tipo, volumen %, RPE
type PlantillaMeso = { nombre: string; tipo: TipoMeso; objetivo: string; semanas: Sem[] };
export type GrupoPlantilla = 'Clásicas' | 'Bompa · planes anuales' | 'Bompa · cómo sube la carga';
export type Plantilla = {
  id: string;
  grupo: GrupoPlantilla;
  nivel?: 'Principiante' | 'Intermedio' | 'Avanzado' | 'Todos';
  nombre: string;
  objetivo: string;
  texto: string;
  mesos: PlantillaMeso[];
};

// ---------- Patrones de carga (Bompa, "Periodización", cap. 2 y 5) ----------
// Textos propios basados en las ideas del libro, no copiados.

/**
 * Carga escalonada: la carga sube varias semanas seguidas y luego baja en una
 * semana de descarga. "3:1" = 3 semanas subiendo + 1 de descarga.
 * Cada escalón nuevo parte un poco más arriba que el anterior (ondas que suben).
 */
export function escalonada(bloques: number, subida: number, base = 90, paso = 8, rpe = 7): Sem[][] {
  return Array.from({ length: bloques }, (_, b) => {
    const inicio = base + b * paso / 2;
    const sem: Sem[] = Array.from({ length: subida }, (_, i) =>
      [i === subida - 1 && subida > 2 ? 'Choque' : i === 0 && b === 0 ? 'Introductorio' : 'Carga', inicio + i * paso, Math.min(9.5, rpe + b * 0.5 + i * 0.5)]);
    sem.push(['Descarga', Math.round(inicio * 0.6), Math.max(5, rpe - 1 + b * 0.5)]);
    return sem;
  });
}

/** Carga plana: 2 semanas con la misma carga alta + 1 de descarga. */
export function plana(bloques: number, vol = 100, rpe = 8): Sem[][] {
  return Array.from({ length: bloques }, (_, b) => [
    ['Carga', vol, rpe + b * 0.5],
    ['Carga', vol, rpe + b * 0.5],
    ['Descarga', Math.round(vol * 0.6), rpe - 1],
  ] as Sem[]);
}

const plano = (bloques: Sem[][]) => bloques.flat();

export const PLANTILLAS: Plantilla[] = [
  {
    id: 'fuerza',
    grupo: 'Clásicas',
    nombre: 'Fuerza · 12 semanas',
    objetivo: 'Aumentar la fuerza máxima en sentadilla, banca y peso muerto',
    texto: 'Bloques de acumulación → transformación → realización, con descarga cada 4 semanas y test de máximos al final.',
    mesos: [
      { nombre: 'Base', tipo: 'Acumulación', objetivo: 'Hipertrofia y técnica (8-12 reps)', semanas: [['Introductorio', 90, 7], ['Carga', 100, 7.5], ['Choque', 110, 8], ['Descarga', 60, 6]] },
      { nombre: 'Fuerza', tipo: 'Transformación', objetivo: 'Fuerza máxima (3-6 reps)', semanas: [['Carga', 90, 8], ['Carga', 95, 8.5], ['Choque', 100, 9], ['Descarga', 55, 6.5]] },
      { nombre: 'Pico', tipo: 'Realización', objetivo: 'Puesta a punto (1-3 reps)', semanas: [['Carga', 75, 9], ['Descarga', 50, 8.5], ['Competencia', 35, 9.5]] },
      { nombre: 'Recuperar', tipo: 'Transición', objetivo: 'Descanso activo', semanas: [['Recuperación', 40, 5]] },
    ],
  },
  {
    id: 'hipertrofia',
    grupo: 'Clásicas',
    nombre: 'Hipertrofia · 8 semanas',
    objetivo: 'Ganar masa muscular',
    texto: 'Dos bloques de acumulación con volumen creciente (sobrecarga progresiva) y una descarga al final de cada uno.',
    mesos: [
      { nombre: 'Acumulación 1', tipo: 'Acumulación', objetivo: '10-15 series por músculo a la semana, RPE 7-8', semanas: [['Introductorio', 90, 7], ['Carga', 100, 7.5], ['Carga', 110, 8], ['Descarga', 60, 6]] },
      { nombre: 'Acumulación 2', tipo: 'Acumulación', objetivo: '12-20 series por músculo a la semana, RPE 8-9', semanas: [['Carga', 105, 8], ['Carga', 115, 8.5], ['Choque', 125, 9], ['Descarga', 55, 6]] },
    ],
  },
  {
    id: 'halterofilia',
    grupo: 'Clásicas',
    nombre: 'Halterofilia · competencia 10 semanas',
    objetivo: 'Llegar al máximo en arranque y envión el día de la competencia',
    texto: 'Base de tirones y sentadillas, luego trabajo pesado de los olímpicos y taper de 2 semanas.',
    mesos: [
      { nombre: 'General', tipo: 'Acumulación', objetivo: 'Tirones, sentadillas y técnica al 70-80%', semanas: [['Introductorio', 95, 7], ['Carga', 105, 7.5], ['Choque', 115, 8], ['Descarga', 60, 6.5]] },
      { nombre: 'Específico', tipo: 'Transformación', objetivo: 'Olímpicos al 80-90%', semanas: [['Carga', 95, 8.5], ['Choque', 100, 9], ['Descarga', 60, 7]] },
      { nombre: 'Competencia', tipo: 'Realización', objetivo: 'Taper: menos volumen, intensidad alta', semanas: [['Carga', 70, 9], ['Competencia', 40, 10]] },
      { nombre: 'Transición', tipo: 'Transición', objetivo: 'Recuperar', semanas: [['Recuperación', 40, 5]] },
    ],
  },

  // ----- Planes anuales (cuántos picos de rendimiento hay en el año) -----
  {
    id: 'monociclo',
    grupo: 'Bompa · planes anuales',
    nivel: 'Principiante',
    nombre: 'Monociclo · 1 pico (22 semanas)',
    objetivo: 'Una sola temporada competitiva con un gran objetivo',
    texto: 'Una preparación larga y luego la temporada. Recomendado para principiantes y juveniles: da tiempo de construir una base sólida. Versión resumida; en un año real la preparación dura 6 meses o más.',
    mesos: [
      { nombre: 'Preparación general', tipo: 'Acumulación', objetivo: 'Base: fuerza general, técnica y capacidad de trabajo. Carga escalonada 3:1', semanas: plano(escalonada(2, 3, 90, 8, 6.5)) },
      { nombre: 'Preparación específica', tipo: 'Transformación', objetivo: 'Fuerza máxima y luego convertirla en potencia. Carga plana 2:1', semanas: plano(plana(2, 100, 8)) },
      { nombre: 'Precompetitivo', tipo: 'Realización', objetivo: 'Afinar: menos volumen, más intensidad', semanas: [['Carga', 85, 8.5], ['Carga', 80, 9], ['Descarga', 55, 7.5]] },
      { nombre: 'Competitivo', tipo: 'Realización', objetivo: 'Mantener fuerza y potencia mientras compites', semanas: [['Competencia', 60, 9], ['Carga', 75, 8.5], ['Competencia', 50, 9.5]] },
      { nombre: 'Transición', tipo: 'Transición', objetivo: 'Descanso activo antes del próximo año', semanas: [['Recuperación', 40, 5], ['Recuperación', 35, 5]] },
    ],
  },
  {
    id: 'biciclo',
    grupo: 'Bompa · planes anuales',
    nivel: 'Intermedio',
    nombre: 'Biciclo · 2 picos (28 semanas)',
    objetivo: 'Dos temporadas competitivas al año (por ejemplo apertura y clausura)',
    texto: 'Dos ciclos seguidos, cada uno con preparación, competencia y una transición corta. El segundo parte más arriba porque aprovecha la base del primero. Para deportistas con experiencia.',
    mesos: [
      { nombre: 'Preparación 1', tipo: 'Acumulación', objetivo: 'Base general. Escalonada 3:1', semanas: plano(escalonada(2, 3, 90, 8, 6.5)) },
      { nombre: 'Específica 1', tipo: 'Transformación', objetivo: 'Fuerza máxima → potencia. Plana 2:1', semanas: plano(plana(1, 100, 8)) },
      { nombre: 'Competencia 1', tipo: 'Realización', objetivo: 'Primer pico', semanas: [['Carga', 80, 9], ['Competencia', 50, 9.5]] },
      { nombre: 'Transición corta', tipo: 'Transición', objetivo: 'Recuperar sin perder la base', semanas: [['Recuperación', 50, 5.5]] },
      { nombre: 'Preparación 2', tipo: 'Acumulación', objetivo: 'Más corta, parte de un nivel más alto. Escalonada 2:1', semanas: plano(escalonada(2, 2, 95, 8, 7)) },
      { nombre: 'Específica 2', tipo: 'Transformación', objetivo: 'Fuerza máxima → potencia. Plana 2:1', semanas: plano(plana(1, 100, 8.5)) },
      { nombre: 'Competencia 2', tipo: 'Realización', objetivo: 'Segundo pico (el más importante)', semanas: [['Carga', 80, 9], ['Descarga', 60, 8.5], ['Competencia', 45, 10]] },
      { nombre: 'Transición', tipo: 'Transición', objetivo: 'Descanso activo', semanas: [['Recuperación', 40, 5], ['Recuperación', 35, 5]] },
    ],
  },
  {
    id: 'triciclo',
    grupo: 'Bompa · planes anuales',
    nivel: 'Avanzado',
    nombre: 'Triciclo · 3 picos (33 semanas)',
    objetivo: 'Tres competencias importantes en la temporada',
    texto: 'Tres ciclos cortos seguidos. Cada uno repite preparación → competencia, con poco tiempo para la base, por eso es para deportistas de alto nivel que ya la tienen.',
    mesos: [1, 2, 3].flatMap((n) => [
      { nombre: `Preparación ${n}`, tipo: 'Acumulación' as TipoMeso, objetivo: n === 1 ? 'Base general. Escalonada 3:1' : 'Recargar. Escalonada 2:1', semanas: plano(n === 1 ? escalonada(2, 3, 90, 8, 7) : escalonada(1, 2, 95, 8, 7.5)) },
      { nombre: `Específica ${n}`, tipo: 'Transformación' as TipoMeso, objetivo: 'Fuerza máxima → potencia. Plana 2:1', semanas: plano(plana(1, 100, 8.5)) },
      { nombre: `Competencia ${n}`, tipo: 'Realización' as TipoMeso, objetivo: `Pico ${n}`, semanas: [['Carga', 75, 9], ['Competencia', 45, 9.5]] as Sem[] },
      { nombre: n === 3 ? 'Transición' : 'Recuperar', tipo: 'Transición' as TipoMeso, objetivo: 'Descanso activo', semanas: (n === 3 ? [['Recuperación', 40, 5], ['Recuperación', 35, 5]] : [['Recuperación', 50, 5.5]]) as Sem[] },
    ]),
  },
  {
    id: 'atr',
    grupo: 'Bompa · planes anuales',
    nivel: 'Avanzado',
    nombre: 'Múltiples picos · ATR (18 semanas)',
    objetivo: 'Rendir bien en muchas competencias durante la temporada',
    texto: 'Bloques cortos que se repiten: Acumulación (volumen) → Transformación (específico) → Realización (afinar y competir). Sirve cuando hay competencias cada 5-6 semanas. Muy exigente: solo para avanzados.',
    mesos: [1, 2, 3].flatMap((n) => [
      { nombre: `A${n} · Acumulación`, tipo: 'Acumulación' as TipoMeso, objetivo: 'Volumen alto, intensidad moderada', semanas: [['Carga', 100 + n * 5, 7], ['Choque', 110 + n * 5, 7.5]] as Sem[] },
      { nombre: `T${n} · Transformación`, tipo: 'Transformación' as TipoMeso, objetivo: 'Fuerza máxima y potencia específica', semanas: [['Carga', 90, 8.5], ['Carga', 85, 9]] as Sem[] },
      { nombre: `R${n} · Realización`, tipo: 'Realización' as TipoMeso, objetivo: 'Afinar y competir', semanas: [['Competencia', 50, 9.5]] as Sem[] },
      { nombre: `Recuperar ${n}`, tipo: 'Transición' as TipoMeso, objetivo: 'Recuperación activa', semanas: [['Recuperación', 45, 5]] as Sem[] },
    ]),
  },

  // ----- Cómo sube la carga dentro del bloque -----
  {
    id: 'lineal',
    grupo: 'Bompa · cómo sube la carga',
    nivel: 'Principiante',
    nombre: 'Carga lineal · 6 semanas',
    objetivo: 'Empezar a progresar de forma simple',
    texto: 'La carga sube un poco cada semana sin bajar. Funciona solo por poco tiempo y en principiantes; si se alarga, el cansancio se acumula (riesgo de sobreentrenamiento). Por eso termina con una descarga.',
    mesos: [
      { nombre: 'Progresión lineal', tipo: 'Acumulación', objetivo: 'Subir un poco cada semana', semanas: [['Introductorio', 80, 6], ['Carga', 85, 6.5], ['Carga', 90, 7], ['Carga', 95, 7.5], ['Carga', 100, 8], ['Descarga', 60, 6]] },
    ],
  },
  {
    id: 'escalonada-31',
    grupo: 'Bompa · cómo sube la carga',
    nivel: 'Todos',
    nombre: 'Carga escalonada 3:1 · 12 semanas',
    objetivo: 'Progresar de forma sostenida y segura',
    texto: 'El método más usado: 3 semanas subiendo + 1 de descarga, y cada escalón parte más arriba que el anterior. La descarga deja recuperar y "asimilar" lo entrenado. Ideal en la preparación general.',
    mesos: escalonada(3, 3, 90, 8, 6.5).map((semanas, i) => ({ nombre: `Escalón ${i + 1}`, tipo: (i < 2 ? 'Acumulación' : 'Transformación') as TipoMeso, objetivo: '3 semanas subiendo + 1 de descarga', semanas })),
  },
  {
    id: 'escalonada-21',
    grupo: 'Bompa · cómo sube la carga',
    nivel: 'Todos',
    nombre: 'Carga escalonada 2:1 · 9 semanas',
    objetivo: 'Progresar con descargas más frecuentes',
    texto: 'Igual que la 3:1 pero con escalones de 2 semanas + 1 de descarga. Útil si te cuesta recuperarte, si entrenas muy pesado o hacia el final de la preparación.',
    mesos: escalonada(3, 2, 90, 10, 7).map((semanas, i) => ({ nombre: `Escalón ${i + 1}`, tipo: (i < 2 ? 'Acumulación' : 'Transformación') as TipoMeso, objetivo: '2 semanas subiendo + 1 de descarga', semanas })),
  },
  {
    id: 'plana',
    grupo: 'Bompa · cómo sube la carga',
    nivel: 'Intermedio',
    nombre: 'Carga plana 2:1 · 9 semanas',
    objetivo: 'Mantener una carga alta y estable antes de competir',
    texto: '2 semanas con la misma carga alta + 1 de descarga. Pensada para la preparación específica y la etapa de competencias, cuando ya no conviene seguir subiendo el volumen sino sostener la calidad.',
    mesos: plana(3, 100, 8).map((semanas, i) => ({ nombre: `Bloque plano ${i + 1}`, tipo: (i < 2 ? 'Transformación' : 'Realización') as TipoMeso, objetivo: '2 semanas iguales + 1 de descarga', semanas })),
  },
  {
    id: 'combinada',
    grupo: 'Bompa · cómo sube la carga',
    nivel: 'Intermedio',
    nombre: 'Escalonada → plana · 15 semanas',
    objetivo: 'Construir base y luego afinar',
    texto: 'La combinación que propone el libro: carga escalonada 3:1 y 2:1 en la preparación general y carga plana 2:1 en la preparación específica.',
    mesos: [
      { nombre: 'General (3:1)', tipo: 'Acumulación', objetivo: 'Base: 3 semanas subiendo + 1 de descarga', semanas: plano(escalonada(1, 3, 90, 8, 6.5)) },
      { nombre: 'General (2:1)', tipo: 'Acumulación', objetivo: 'Seguir subiendo con descargas más seguidas', semanas: plano(escalonada(1, 2, 100, 8, 7.5)).map(([t, v, r]) => [t === 'Introductorio' ? 'Carga' : t, v, r] as Sem) },
      { nombre: 'Específica (plana)', tipo: 'Transformación', objetivo: 'Carga alta estable: 2 iguales + 1 de descarga', semanas: plano(plana(2, 100, 8.5)) },
      { nombre: 'Competencia', tipo: 'Realización', objetivo: 'Afinar y llegar al máximo', semanas: [['Carga', 75, 9], ['Competencia', 45, 9.5]] },
    ],
  },
  {
    id: 'concentrada',
    grupo: 'Bompa · cómo sube la carga',
    nivel: 'Avanzado',
    nombre: 'Bloques concentrados (conjugada) · 12 semanas',
    objetivo: 'Llevar una cualidad al límite y luego transformarla',
    texto: 'Varias semanas muy cargadas enfocadas en UNA cualidad (fuerza) mientras las demás solo se mantienen; luego un bloque más liviano donde el énfasis pasa a otra (potencia y velocidad), aprovechando el efecto retardado del bloque duro. Solo para avanzados.',
    mesos: [
      { nombre: 'Concentrado: fuerza', tipo: 'Acumulación', objetivo: 'Mucho volumen de fuerza; potencia y velocidad solo en mantención', semanas: [['Choque', 120, 8], ['Choque', 125, 8.5], ['Choque', 125, 8.5], ['Descarga', 55, 6]] },
      { nombre: 'Énfasis: potencia', tipo: 'Transformación', objetivo: 'Menos volumen; ejercicios rápidos y explosivos', semanas: [['Carga', 85, 8], ['Carga', 85, 8.5], ['Carga', 80, 8.5], ['Descarga', 55, 7]] },
      { nombre: 'Realización', tipo: 'Realización', objetivo: 'Velocidad y afinar', semanas: [['Carga', 70, 9], ['Descarga', 50, 8], ['Competencia', 40, 9.5]] },
      { nombre: 'Recuperar', tipo: 'Transición', objetivo: 'Descanso activo', semanas: [['Recuperación', 40, 5]] },
    ],
  },
  {
    id: 'vacio',
    grupo: 'Clásicas',
    nombre: 'En blanco',
    objetivo: '',
    texto: 'Un mesociclo de 4 semanas para armarlo a tu manera.',
    mesos: [{ nombre: 'Mesociclo 1', tipo: 'Acumulación', objetivo: '', semanas: [['Introductorio', 90, 7], ['Carga', 100, 7.5], ['Carga', 110, 8], ['Descarga', 60, 6]] }],
  },
];

export const GRUPOS_PLANTILLA: { id: GrupoPlantilla; texto: string }[] = [
  { id: 'Clásicas', texto: 'Planes listos según tu objetivo.' },
  { id: 'Bompa · planes anuales', texto: 'Según cuántas competencias o picos de rendimiento tienes en la temporada (Bompa, Periodización).' },
  { id: 'Bompa · cómo sube la carga', texto: 'Distintas formas de aumentar y bajar la carga semana a semana (Bompa, Periodización).' },
];

export function nuevoMicro(tipo: TipoMicro = 'Carga', volumen = 100, rpe = 7.5, dias?: (string | null)[]): Microciclo {
  return { id: nuevoId(), tipo, volumen, rpe, dias: dias ?? [null, null, null, null, null, null, null] };
}

/** Crea un macrociclo desde una plantilla. Si hay rutinas, las reparte en lunes, miércoles y viernes. */
export function desdePlantilla(id: string, rutinas: Rutina[]): Macrociclo {
  const p = PLANTILLAS.find((x) => x.id === id) ?? PLANTILLAS.find((x) => x.id === 'vacio')!;
  const dias: (string | null)[] = [null, null, null, null, null, null, null];
  [0, 2, 4].forEach((d, i) => { if (rutinas.length) dias[d] = rutinas[i % rutinas.length].id; });
  return {
    id: nuevoId(),
    nombre: p.id === 'vacio' ? 'Mi plan' : p.nombre,
    objetivo: p.objetivo,
    inicio: lunesDe(Date.now()),
    mesociclos: p.mesos.map((m) => ({
      id: nuevoId(),
      nombre: m.nombre,
      tipo: m.tipo,
      objetivo: m.objetivo,
      microciclos: m.semanas.map(([tipo, vol, rpe]) => nuevoMicro(tipo, Math.round(vol), Math.round(rpe * 2) / 2, tipo === 'Recuperación' ? undefined : [...dias])),
    })),
  };
}
