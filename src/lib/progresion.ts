import { unoRM } from './calculos';
import { personasDe, semanaActual, semanas } from './periodizacion';
import type { GrupoAtletas, Macrociclo, Serie, TipoMicro } from './tipos';

// ---------------------------------------------------------------------------
// Progresión de cargas: cuántos kilos poner HOY en cada serie.
//
// Idea (Bompa: la carga se ajusta según la semana del plan; Zourdos/Helms: RPE por RIR):
//  1. Con tu serie anterior (kg, reps y RPE) se estima tu 1RM de hoy.
//     Ej.: 80 kg × 8 a RPE 8 (te quedaban 2) → como 10 reps al fallo → 1RM ≈ 106,7 kg.
//  2. La semana del macrociclo dice qué esfuerzo toca (RPE objetivo):
//     carga/choque = más pesado, descarga = más liviano.
//  3. Se calcula el peso que da esas reps a ese RPE y se redondea a discos reales.
// Si no hay plan, el objetivo es RPE 8 (esfuerzo alto pero sin llegar al fallo).
// ---------------------------------------------------------------------------

export const RPE_SIN_PLAN = 8;

export type ContextoPlan = { plan: string; semana: number; tipo: TipoMicro; rpe: number; volumen: number };

/** Semana del macrociclo que le toca a esta persona hoy (prefiere el plan que tiene esta rutina hoy). */
export function contextoPlan(planes: Macrociclo[], grupos: GrupoAtletas[], atletaId?: string, rutinaId?: string, ahora = Date.now()): ContextoPlan | null {
  const activos = planes
    .filter((p) => personasDe(p, grupos).includes(atletaId))
    .map((p) => ({ p, n: semanaActual(p, ahora) }))
    .filter((x): x is { p: Macrociclo; n: number } => x.n != null);
  if (!activos.length) return null;
  const dia = (new Date(ahora).getDay() + 6) % 7;
  const elegido = activos.find(({ p, n }) => rutinaId && semanas(p)[n].micro.dias[dia] === rutinaId) ?? activos[0];
  const { micro } = semanas(elegido.p)[elegido.n];
  return { plan: elegido.p.nombre, semana: elegido.n + 1, tipo: micro.tipo, rpe: micro.rpe, volumen: micro.volumen };
}

/** "3 × 8-12" → [8, 12]; "3 × 10" → [10, 10]. */
export function rangoReps(meta?: string): [number, number] | null {
  const m = meta?.match(/×\s*(\d+)(?:\s*-\s*(\d+))?/);
  if (!m) return null;
  const lo = Number(m[1]);
  return [lo, m[2] ? Number(m[2]) : lo];
}

/** Redondea a lo que se puede cargar: de 2,5 en 2,5 kg (barra) o de 0,5 en 0,5 si es liviano. */
export function redondearKg(kg: number) {
  const paso = kg >= 20 ? 2.5 : 0.5;
  return Math.round(kg / paso) * paso;
}

/** Peso para hacer `reps` repeticiones dejando (10 − rpe) en reserva, según un 1RM (Epley al revés). */
export function kgPara(rm: number, reps: number, rpe: number) {
  const alFallo = reps + Math.max(0, 10 - rpe);
  return alFallo <= 1 ? rm : rm / (1 + alFallo / 30);
}

export type Sugerencia = { kg: number; reps: number; rpe: number };

/**
 * Kilos sugeridos para una serie a partir de la misma serie de la vez anterior.
 * Si no anotaste RPE la vez pasada, se asume que fue 1 punto más fácil que el objetivo
 * (así la carga sube de a poco, como una progresión lineal suave).
 */
export function sugerirSerie(ant: Serie | undefined, rpeObjetivo: number, meta?: string, descarga = false): Sugerencia | null {
  if (!ant || ant.kg <= 0 || ant.reps <= 0) return null;
  const rango = rangoReps(meta);
  const reps = rango ? Math.min(Math.max(ant.reps, rango[0]), rango[1]) : ant.reps;
  const rm = unoRM({ ...ant, rpe: ant.rpe ?? Math.max(6, rpeObjetivo - 1) });
  let kg = kgPara(rm, reps, rpeObjetivo);
  // Límites de seguridad: no saltar más de +5% de una vez ni bajar más de 10% (20% en descarga),
  // por si el RPE anotado no fue exacto.
  kg = Math.min(kg, ant.kg * 1.05);
  kg = Math.max(kg, ant.kg * (descarga ? 0.8 : 0.9));
  return { kg: redondearKg(kg), reps, rpe: rpeObjetivo };
}

/** Texto corto del tipo de semana para mostrar en entrenar. */
export function textoSemana(c: ContextoPlan) {
  const extra = c.volumen < 80 ? ` · haz ~${Math.round(c.volumen)}% de las series` : '';
  return `Semana ${c.semana} de "${c.plan}": ${c.tipo}${extra}`;
}
