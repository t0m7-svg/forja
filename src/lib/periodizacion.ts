import { nuevoId } from './almacen';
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
  { id: 'Acumulación', color: '#8b5cf6', texto: 'Mucho volumen e intensidad moderada (RPE 6-8). Construye la base: hipertrofia, resistencia a la fuerza y técnica.' },
  { id: 'Transformación', color: '#2ee6d6', texto: 'Menos volumen y más intensidad (RPE 7-9). Convierte la base en fuerza máxima y capacidades específicas del deporte.' },
  { id: 'Realización', color: '#f5b544', texto: 'Volumen bajo e intensidad alta (RPE 8-10). Afinar y llegar al máximo rendimiento (puesta a punto o taper).' },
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

export const colorMeso = (t: TipoMeso) => TIPOS_MESO.find((x) => x.id === t)?.color ?? '#8b5cf6';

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

export const PLANTILLAS: { id: string; nombre: string; objetivo: string; texto: string; mesos: PlantillaMeso[] }[] = [
  {
    id: 'fuerza',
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
  {
    id: 'vacio',
    nombre: 'En blanco',
    objetivo: '',
    texto: 'Un mesociclo de 4 semanas para armarlo a tu manera.',
    mesos: [{ nombre: 'Mesociclo 1', tipo: 'Acumulación', objetivo: '', semanas: [['Introductorio', 90, 7], ['Carga', 100, 7.5], ['Carga', 110, 8], ['Descarga', 60, 6]] }],
  },
];

export function nuevoMicro(tipo: TipoMicro = 'Carga', volumen = 100, rpe = 7.5, dias?: (string | null)[]): Microciclo {
  return { id: nuevoId(), tipo, volumen, rpe, dias: dias ?? [null, null, null, null, null, null, null] };
}

/** Crea un macrociclo desde una plantilla. Si hay rutinas, las reparte en lunes, miércoles y viernes. */
export function desdePlantilla(id: string, rutinas: Rutina[]): Macrociclo {
  const p = PLANTILLAS.find((x) => x.id === id) ?? PLANTILLAS[PLANTILLAS.length - 1];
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
      microciclos: m.semanas.map(([tipo, vol, rpe]) => nuevoMicro(tipo, vol, rpe, tipo === 'Recuperación' ? undefined : [...dias])),
    })),
  };
}
