import type { Objetivo } from './tipos';

// ---------------------------------------------------------------------------
// Guía de inicio: anamnesis (cómo vive la persona) + PAR-Q+ (preguntas generales de salud).
// El PAR-Q+ (Warburton y col., 2011; versión 2023) es un cuestionario de preparación para la
// actividad física. Si alguna respuesta es "Sí", se recomienda consultar a un médico o a un
// profesional calificado ANTES de aumentar la actividad. Las preguntas están resumidas aquí.
// ---------------------------------------------------------------------------

export const DIA_A_DIA = ['Trabajo sentado', 'Trabajo de pie o físico', 'Estudio', 'Cuidado de hijos o familia', 'Camino harto', 'Ya hago ejercicio', 'Tareas del hogar'];
export const TRANSPORTE = ['Caminando', 'Trotando', 'Bicicleta', 'Metro o micro', 'Auto', 'Moto', 'Teletrabajo'];
export const HORAS_SUENO = ['Menos de 6 h', '6-7 h', '7-9 h', 'Más de 9 h'];
export const CALIDAD_SUENO = ['Buena', 'Regular', 'Mala'];
export const NIVELES = ['Sedentario', 'Bajo', 'Medio', 'Avanzado'] as const;
export const TEXTO_NIVEL: Record<Nivel, string> = {
  Sedentario: 'Casi nada de ejercicio, la mayor parte del día sentado.',
  Bajo: 'Algo de actividad, menos de 2 veces por semana.',
  Medio: 'Ejercicio 2-4 veces por semana.',
  Avanzado: 'Entreno 4 o más veces por semana hace tiempo.',
};
export const MOTIVACIONES = ['Salud', 'Verme mejor', 'Sentirme con energía', 'Bajar el estrés', 'Rendir en mi deporte', 'Recomendación médica', 'Socializar'];
export const DIAS_SEMANA = [2, 3, 4, 5];
export const MINUTOS = [20, 30, 45, 60];
export const FRECUENCIA_ALCOHOL = ['Ocasional (fiestas)', '1-2 veces por semana', '3 o más veces por semana', 'A diario'];
export const DESDE_CUANDO = ['Menos de 1 año', '1-5 años', '5-10 años', 'Más de 10 años'];
export const CIGARROS = ['Menos de 5 al día', '5-10 al día', 'Más de 10 al día'];
export const LUGARES = ['Casa', 'Gimnasio', 'Aire libre'] as const;
export const EQUIPOS = ['Nada', 'Mancuernas', 'Barra y discos', 'Kettlebell', 'Bandas elásticas', 'Barra de dominadas', 'Banco o silla firme', 'TRX o anillas', 'Máquina multifuncional', 'Bicicleta estática', 'Trotadora', 'Cuerda para saltar'] as const;

/** Equipos guardados con nombres antiguos → nombres actuales. */
export function normalizarEquipo(lista: string[]): Equipo[] {
  const salida = lista.flatMap((e) => (e === 'Bicicleta o trotadora' ? ['Bicicleta estática', 'Trotadora'] : [e]));
  return salida.filter((e): e is Equipo => (EQUIPOS as readonly string[]).includes(e));
}

export type Nivel = (typeof NIVELES)[number];
export type Lugar = (typeof LUGARES)[number];
export type Equipo = (typeof EQUIPOS)[number];

export const PARQ = [
  '¿Un médico te ha dicho que tienes una enfermedad del corazón o presión arterial alta?',
  '¿Sientes dolor en el pecho en reposo, en tus actividades diarias o al hacer ejercicio?',
  '¿Has perdido el equilibrio por mareos o te has desmayado en los últimos 12 meses?',
  '¿Tienes otra enfermedad crónica diagnosticada (por ejemplo diabetes, asma, artritis, cáncer)?',
  '¿Tomas medicamentos recetados para una enfermedad crónica?',
  '¿Tienes (o tuviste en los últimos 12 meses) un problema de huesos, articulaciones o músculos que podría empeorar con más actividad?',
  '¿Un médico te ha dicho que solo debes hacer actividad física supervisada?',
];

export type SiNo = { si: boolean; detalle?: string; frecuencia?: string; desde?: string };

export type Anamnesis = {
  fecha: number;
  pasatiempos: string;
  diaADia: string[];
  transporte: string[];
  sueno: { horas?: string; calidad?: string };
  nivel?: Nivel;
  motivacion: string[];
  motivacionOtra?: string;
  objetivo: Objetivo;
  metaPersonal?: string;
  dias: number;
  minutos: number;
  alcohol: SiNo;
  fuma: SiNo;
  lesiones: SiNo;
  cardioResp: SiNo;
  parq: boolean[];
  lugar: Lugar;
  equipo: Equipo[];
};

export const ANAMNESIS_VACIA = (): Anamnesis => ({
  fecha: Date.now(), pasatiempos: '', diaADia: [], transporte: [], sueno: {}, motivacion: [], objetivo: 'Salud general',
  dias: 3, minutos: 45, alcohol: { si: false }, fuma: { si: false }, lesiones: { si: false }, cardioResp: { si: false },
  parq: PARQ.map(() => false), lugar: 'Gimnasio', equipo: [],
});

/** ¿Debe consultar a un profesional antes de empezar? (cualquier "Sí" del PAR-Q+ o diagnóstico cardiorrespiratorio) */
export const requiereConsulta = (a: Anamnesis) => a.parq.some(Boolean) || a.cardioResp.si;

/** Recomendaciones simples a partir de las respuestas. */
export function recomendaciones(a: Anamnesis): string[] {
  const r: string[] = [];
  if (requiereConsulta(a)) r.push('Respondiste "Sí" a alguna pregunta de salud: antes de aumentar tu actividad consulta a tu médico o a un profesional del ejercicio. Mientras, empieza suave (RPE 5-6) y detente si aparece dolor en el pecho, mareo o falta de aire anormal.');
  if (a.lesiones.si) r.push('Tienes antecedentes de lesión o cirugía: evita el dolor en esa zona, prioriza la técnica y avísale a tu entrenador.');
  if (a.nivel === 'Sedentario' || a.nivel === 'Bajo') r.push('Como estás empezando: 2-3 días por semana de cuerpo completo, terminando cada serie con 3-4 repeticiones en reserva (RPE 6-7). La constancia importa más que la intensidad.');
  if (a.sueno.horas === 'Menos de 6 h' || a.sueno.calidad === 'Mala') r.push('Tu sueño es corto o de mala calidad: dormir 7-9 h mejora la recuperación, el apetito y el rendimiento. Intenta horarios regulares y menos pantallas de noche.');
  if (a.diaADia.includes('Trabajo sentado') && !a.transporte.some((t) => ['Caminando', 'Trotando', 'Bicicleta'].includes(t))) r.push('Pasas mucho tiempo sentado: suma pasos durante el día (pausas activas, bajarte antes de la micro). La OMS recomienda 150-300 min de actividad moderada a la semana.');
  if (a.fuma.si) r.push('Fumar reduce tu capacidad aeróbica; el ejercicio aeróbico regular puede ayudarte a dejarlo. Progresa más lento en el trabajo de resistencia.');
  if (a.alcohol.si && (a.alcohol.frecuencia === '3 o más veces por semana' || a.alcohol.frecuencia === 'A diario')) r.push('El alcohol frecuente afecta el sueño y la recuperación muscular; reducirlo acelera tu progreso.');
  if (a.minutos <= 30) r.push('Tienes poco tiempo por sesión: las rutinas recomendadas son cortas y puedes hacerlas en circuito.');
  return r;
}
