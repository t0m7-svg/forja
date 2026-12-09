import { rirNum } from './rpe';
import type { Ejercicio, Serie, Sesion } from './tipos';

// Volumen = suma de kg × reps.
export const volumen = (series: Serie[]) => series.reduce((t, s) => t + s.kg * s.reps, 0);
export const volumenSesion = (s: Sesion) => s.ejercicios.reduce((t, e) => t + volumen(e.series), 0);
export const seriesSesion = (s: Sesion) => s.ejercicios.reduce((t, e) => t + e.series.length, 0);

// 1RM estimado (fórmula de Epley): el peso máximo que podrías levantar 1 vez.
// Si anotaste RPE, se suman las repeticiones en reserva (lo que habrías llegado a hacer al fallo),
// lo que da una estimación más precisa que usar solo las reps hechas.
export function unoRM(s: Serie) {
  const repsAlFallo = s.reps + rirNum(s.rpe);
  return repsAlFallo <= 1 ? s.kg : s.kg * (1 + repsAlFallo / 30);
}

export const num = (txt: string) => {
  const n = parseFloat(txt.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export const fmtKg = (n: number) => (Math.round(n * 10) / 10).toLocaleString('es-CL');

export function fmtDuracion(ms: number) {
  const min = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(min / 60);
  return h > 0 ? `${h} h ${min % 60} min` : `${min} min`;
}

export function fmtReloj(seg: number) {
  const s = Math.max(0, Math.floor(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

export function fmtFecha(ms: number) {
  return new Date(ms).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
}

// Series de la última vez que hiciste este ejercicio (para la columna "Anterior").
export function ultimasSeries(sesiones: Sesion[], ejercicioId: string): Serie[] {
  for (const s of sesiones) {
    const e = s.ejercicios.find((x) => x.ejercicioId === ejercicioId);
    if (e && e.series.length) return e.series;
  }
  return [];
}

// Lunes de esta semana a las 00:00.
export function inicioSemana(ahora = new Date()) {
  const d = new Date(ahora);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

// Índice id → nombre por lista (se arma una vez por lista, así buscar nombres es instantáneo).
const indices = new WeakMap<Ejercicio[], Map<string, string>>();
export function nombreDe(lista: Ejercicio[], id: string) {
  let m = indices.get(lista);
  if (!m) { m = new Map(lista.map((e) => [e.id, e.nombre])); indices.set(lista, m); }
  return m.get(id) ?? 'Ejercicio borrado';
}
