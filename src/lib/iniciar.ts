import { router } from 'expo-router';

import { grupos as gruposDB, guardarEnCurso, leerEnCurso, leerSesiones, planes as planesDB } from './almacen';
import { ultimasSeries } from './calculos';
import { confirmar } from './confirmar';
import { type ContextoPlan, contextoPlan, RPE_SIN_PLAN, sugerirSerie } from './progresion';
import type { EjercicioEnCurso, EntrenamientoEnCurso, Rutina, Sesion } from './tipos';

// Sesiones de un atleta (atletaId vacío = tú).
export const sesionesDe = (sesiones: Sesion[], atletaId?: string) => sesiones.filter((s) => (s.atletaId ?? undefined) === (atletaId ?? undefined));

function ejerciciosPara(rutina: Rutina | undefined, historial: Sesion[], semana: ContextoPlan | null): EjercicioEnCurso[] {
  const rpe = semana?.rpe ?? RPE_SIN_PLAN;
  const descarga = semana?.tipo === 'Descarga' || semana?.tipo === 'Recuperación';
  return (rutina?.ejercicios ?? []).map((e) => {
    const ultimas = ultimasSeries(historial, e.ejercicioId);
    const meta = e.reps ? `${e.series} × ${e.reps}` : undefined;
    return {
      ejercicioId: e.ejercicioId,
      series: Array.from({ length: Math.max(1, e.series) }, (_, i) => {
        const u = ultimas[i] ?? ultimas[ultimas.length - 1];
        // Progresión de cargas: se propone el peso sugerido para hoy (según la vez anterior y la semana del plan).
        const sug = sugerirSerie(u, rpe, meta, descarga);
        if (sug) return { kg: String(sug.kg).replace('.', ','), reps: String(sug.reps), hecha: false };
        // Si no, el peso y reps de la última vez de ESE atleta; se pueden cambiar.
        // Sin historial, si la rutina pide reps (ej. "8-12") se propone el número más bajo del rango.
        const repsRutina = e.reps && /^\d+(-\d+)?$/.test(e.reps.trim()) ? e.reps.trim().split('-')[0] : '';
        return { kg: u ? String(u.kg).replace('.', ',') : '', reps: u ? String(u.reps) : repsRutina, hecha: false };
      }),
      ...(meta ? { meta } : {}),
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
  const [sesiones, planes, grupos] = await Promise.all([leerSesiones(), planesDB.leer(), gruposDB.leer()]);
  const ids = atletaIds.length ? atletaIds : [undefined];
  const [primero, ...resto] = ids.map((id) => ({
    atletaId: id,
    ejercicios: ejerciciosPara(rutina, sesionesDe(sesiones, id), contextoPlan(planes, grupos, id, rutina?.id)),
  }));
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
