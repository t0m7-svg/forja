// Escala de esfuerzo percibido (RPE) para fuerza, basada en repeticiones en reserva (RIR).
// Es la escala de Borg CR10 adaptada al entrenamiento con pesas (Zourdos y cols., 2016; Helms y cols., 2016):
// RPE 10 = no podías hacer ni una repetición más (RIR 0), RPE 9 = te quedaba 1 (RIR 1), y así.
// Por eso RIR = 10 − RPE. Bajo RPE 6 las RIR pierden precisión (quedaban "4 o más").

export const ESCALA_RPE: { rpe: number; texto: string }[] = [
  { rpe: 10, texto: 'Máximo. No podías hacer otra repetición ni subir el peso.' },
  { rpe: 9.5, texto: 'No quedaban repeticiones, pero quizás un poco más de peso.' },
  { rpe: 9, texto: 'Quedaba 1 repetición.' },
  { rpe: 8.5, texto: 'Quedaban 1 o 2 repeticiones.' },
  { rpe: 8, texto: 'Quedaban 2 repeticiones.' },
  { rpe: 7.5, texto: 'Quedaban 2 o 3 repeticiones.' },
  { rpe: 7, texto: 'Quedaban 3 repeticiones. La barra aún se mueve rápido.' },
  { rpe: 6, texto: 'Quedaban 4 repeticiones o más.' },
  { rpe: 5, texto: 'Moderado. Calentamiento pesado o cardio moderado.' },
  { rpe: 3, texto: 'Ligero. Calentamiento o cardio suave.' },
  { rpe: 1, texto: 'Muy ligero. Casi sin esfuerzo.' },
];

// Repeticiones en reserva a partir del RPE.
export function rirDe(rpe?: number): string {
  if (rpe == null) return '';
  if (rpe < 6) return '5+';
  if (rpe === 6) return '4+';
  const rir = 10 - rpe;
  return Number.isInteger(rir) ? String(rir) : `${Math.floor(rir)}-${Math.ceil(rir)}`;
}

// RIR "efectivas" como número (para cálculos). Solo confiable desde RPE 6.
export const rirNum = (rpe?: number) => (rpe != null && rpe >= 6 ? 10 - rpe : 0);

export const fmtRpe = (rpe?: number) => (rpe == null ? '' : String(rpe).replace('.', ','));

// Color según intensidad.
export function colorRpe(rpe?: number) {
  if (rpe == null) return undefined;
  if (rpe >= 9.5) return '#ff5d73';
  if (rpe >= 8) return '#ffb02e';
  if (rpe >= 6) return '#4cd08a';
  return '#7fb4ff';
}
