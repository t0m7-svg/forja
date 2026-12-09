import { router } from 'expo-router';

import { guardarEnCurso, leerEnCurso, leerSesiones } from './almacen';
import { ultimasSeries } from './calculos';
import { confirmar } from './confirmar';
import type { EjercicioEnCurso, EntrenamientoEnCurso, Rutina, Sesion } from './tipos';

// Sesiones de un atleta (atletaId vacío = tú).
export const sesionesDe = (sesiones: Sesion[], atletaId?: string) => sesiones.filter((s) => (s.atletaId ?? undefined) === (atletaId ?? undefined));

function ejerciciosPara(rutina: Rutina | undefined, historial: Sesion[]): EjercicioEnCurso[] {
  return (rutina?.ejercicios ?? []).map((e) => {
    const ultimas = ultimasSeries(historial, e.ejercicioId);
    return {
      ejercicioId: e.ejercicioId,
      series: Array.from({ length: Math.max(1, e.series) }, (_, i) => {
        const u = ultimas[i] ?? ultimas[ultimas.length - 1];
        // Se propone el peso y reps de la última vez de ESE atleta; se pueden cambiar.
        // Sin historial, si la rutina pide reps (ej. "8-12") se propone el número más bajo del rango.
        const repsRutina = e.reps && /^\d+(-\d+)?$/.test(e.reps.trim()) ? e.reps.trim().split('-')[0] : '';
        return { kg: u ? String(u.kg).replace('.', ',') : '', reps: u ? String(u.reps) : repsRutina, hecha: false };
      }),
      ...(e.reps ? { meta: `${e.series} × ${e.reps}` } : {}),
    };
  });
}

/**
 * Empieza un entrenamiento. Con varios atletas es un entrenamiento en grupo:
 * todos hacen la misma rutina y cada uno anota sus propios kg, reps y RPE.
 */
export async function iniciarEntrenamiento(rutina?: Rutina, atletaIds: (string | undefined)[] = [undefined], nombre?: string) {
  const enCurso = await leerEnCurso();
  if (enCurso) {
    const ok = await confirmar('Ya tienes un entrenamiento abierto', `"${enCurso.nombre}" sigue en curso. ¿Descartarlo y empezar otro?`, 'Descartar');
    if (!ok) return;
  }
  const sesiones = await leerSesiones();
  const ids = atletaIds.length ? atletaIds : [undefined];
  const [primero, ...resto] = ids.map((id) => ({ atletaId: id, ejercicios: ejerciciosPara(rutina, sesionesDe(sesiones, id)) }));
  const nuevo: EntrenamientoEnCurso = {
    nombre: nombre ?? rutina?.nombre ?? 'Entrenamiento libre',
    rutinaId: rutina?.id,
    inicio: Date.now(),
    atletaId: primero.atletaId,
    ejercicios: primero.ejercicios,
    otros: resto.length ? resto : undefined,
  };
  await guardarEnCurso(nuevo);
  router.push('/entrenar');
}
