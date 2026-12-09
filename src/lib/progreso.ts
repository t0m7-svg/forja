import { unoRM } from './calculos';
import type { Objetivo, RegistroCorporal, Sesion } from './tipos';

// ---------------------------------------------------------------------------
// Cómo se mide el progreso según el objetivo (referencias generales, no reemplazan a un profesional):
//  · Perder grasa: bajar ~0,5-1% del peso por semana conserva mejor la masa muscular (Helms y col., 2014).
//    La cintura es un buen indicador complementario.
//  · Ganar masa muscular: subir ~0,25-0,5% del peso por semana limita la ganancia de grasa (Iraki y col., 2019).
//  · Fuerza: subir el 1RM estimado de los básicos; la fuerza relativa = 1RM / peso corporal.
//  · Rendimiento: 1RM y frecuencia de trabajo de potencia (pliometría, halterofilia).
//  · Salud: OMS 2020 → 150-300 min de actividad moderada a la semana + fuerza al menos 2 días.
// ---------------------------------------------------------------------------

const SEMANA = 7 * 86400000;

export const RANGOS: Partial<Record<Objetivo, [number, number]>> = {
  'Perder grasa': [-1, -0.5],
  'Ganar masa muscular': [0.25, 0.5],
};

export const TEXTO_OBJETIVO: Record<Objetivo, string> = {
  'Perder grasa': 'Meta: bajar 0,5-1% de tu peso por semana manteniendo (o subiendo) la fuerza. Proteína alta (1,6-2,2 g por kg) y sigue entrenando pesado.',
  'Ganar masa muscular': 'Meta: subir 0,25-0,5% de tu peso por semana y aumentar las series semanales (10-20 por músculo), con sobrecarga progresiva.',
  'Aumentar fuerza': 'Meta: que suba el 1RM estimado de los ejercicios básicos. La fuerza relativa (1RM ÷ peso) permite comparar aunque cambie tu peso.',
  'Rendimiento deportivo': 'Meta: más fuerza y potencia. Se mira el 1RM de los básicos y cuántas sesiones con pliometría u halterofilia haces.',
  'Salud general': 'Meta OMS: 150-300 min de actividad moderada a la semana y fuerza al menos 2 días por semana.',
};

/** Peso: cambio semanal en % calculado con una recta (regresión lineal) sobre las últimas 4 semanas. */
export function ritmoSemanal(registros: RegistroCorporal[], ahora = Date.now()) {
  const r = registros.filter((x) => x.fecha >= ahora - 4 * SEMANA).sort((a, b) => a.fecha - b.fecha);
  if (r.length < 3 || r[r.length - 1].fecha - r[0].fecha < 10 * 86400000) return null;
  const xs = r.map((x) => (x.fecha - r[0].fecha) / SEMANA);
  const ys = r.map((x) => x.peso);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const pend = xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0) / xs.reduce((t, x) => t + (x - mx) ** 2, 0);
  return { kg: pend, pct: (pend / my) * 100 };
}

export function estadoRitmo(objetivo: Objetivo, pct: number) {
  const r = RANGOS[objetivo];
  if (!r) return null;
  if (pct < r[0]) return { texto: objetivo === 'Perder grasa' ? 'Bajando muy rápido: podrías perder músculo.' : 'Subiendo más lento de lo ideal.', ok: false };
  if (pct > r[1]) return { texto: objetivo === 'Perder grasa' ? 'Bajando más lento de lo ideal (o subiendo).' : 'Subiendo muy rápido: probablemente ganas grasa.', ok: false };
  return { texto: 'Vas en el rango recomendado. ¡Sigue así!', ok: true };
}

export const BASICOS = [
  { id: 'sentadilla', nombre: 'Sentadilla' },
  { id: 'press-banca', nombre: 'Press de banca' },
  { id: 'peso-muerto', nombre: 'Peso muerto' },
  { id: 'press-militar', nombre: 'Press militar' },
];

/** Mejor 1RM estimado de un ejercicio en un período. */
export function mejor1RM(sesiones: Sesion[], ejercicioId: string, desde: number, hasta: number) {
  let m = 0;
  for (const s of sesiones) {
    if (s.inicio < desde || s.inicio >= hasta) continue;
    for (const e of s.ejercicios) if (e.ejercicioId === ejercicioId) for (const x of e.series) m = Math.max(m, unoRM(x));
  }
  return m;
}

/** Progreso de fuerza: últimas 4 semanas comparadas con las 4 anteriores. */
export function progresoFuerza(sesiones: Sesion[], ahora = Date.now()) {
  return BASICOS.map((b) => {
    const actual = mejor1RM(sesiones, b.id, ahora - 4 * SEMANA, ahora + 1);
    const antes = mejor1RM(sesiones, b.id, ahora - 8 * SEMANA, ahora - 4 * SEMANA);
    const total = mejor1RM(sesiones, b.id, 0, ahora + 1);
    return { ...b, actual, antes, total, cambio: actual && antes ? ((actual - antes) / antes) * 100 : null };
  }).filter((x) => x.total > 0);
}

/** Resumen de los últimos 7 días. */
export function semanaActividad(sesiones: Sesion[], ejCat: (id: string) => string[], ahora = Date.now()) {
  const ult = sesiones.filter((s) => s.inicio >= ahora - SEMANA);
  const minutos = ult.reduce((t, s) => t + (s.fin - s.inicio) / 60000, 0);
  const dias = new Set(ult.map((s) => new Date(s.inicio).toDateString())).size;
  const series = ult.reduce((t, s) => t + s.ejercicios.reduce((a, e) => a + e.series.length, 0), 0);
  const potencia = ult.filter((s) => s.ejercicios.some((e) => ejCat(e.ejercicioId).some((c) => c === 'Pliometría' || c === 'Halterofilia'))).length;
  return { sesiones: ult.length, minutos: Math.round(minutos), dias, series, potencia };
}

export function imc(peso: number, estaturaCm: number) {
  const v = peso / (estaturaCm / 100) ** 2;
  const cat = v < 18.5 ? 'bajo peso' : v < 25 ? 'normal' : v < 30 ? 'sobrepeso' : 'obesidad';
  return { v, cat };
}
