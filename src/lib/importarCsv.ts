// Importar rutinas (y, si se quiere, el historial) desde un archivo CSV.
// Entiende tres formatos:
//  1. Hevy  (Perfil → Ajustes → Exportar e importar datos → Exportar entrenamientos)
//  2. Strong (Ajustes → Exportar datos)
//  3. Plantilla de Forja: una fila por ejercicio, columnas rutina, ejercicio, series, reps, nota
// Hevy y Strong exportan ENTRENAMIENTOS (lo que hiciste), no rutinas: Forja arma una rutina por cada
// nombre de entrenamiento, con los ejercicios y series de la última vez que lo hiciste.

import { crearEjercicio, guardarRutina, guardarSesion, leerEjercicios, leerRutinas, leerSesiones, nuevoId } from './almacen';
import { NOMBRES_INGLES, normalizar } from './nombresIngles';
import type { Ejercicio, Rutina, Serie, Sesion } from './tipos';

export type Formato = 'hevy' | 'strong' | 'forja';
type EjRutina = { nombre: string; series: number; reps?: string };
type EjSesion = { nombre: string; series: Serie[]; tiempo?: boolean }; // tiempo = reps son segundos
export type Analisis = {
  formato: Formato;
  rutinas: { nombre: string; ejercicios: EjRutina[]; nota?: string; ultima?: number }[]; // ultima = fecha del último entreno
  sesiones: { nombre: string; inicio: number; fin: number; ejercicios: EjSesion[] }[];
};

export const NOMBRE_FORMATO: Record<Formato, string> = { hevy: 'Hevy', strong: 'Strong', forja: 'plantilla de Forja' };

export const PLANTILLA_CSV =
  'rutina,ejercicio,series,reps,nota\n' +
  'Torso A,Press de banca,4,6-8,Descanso 2 min\n' +
  'Torso A,Remo con barra,4,8-10,\n' +
  'Torso A,Elevaciones laterales,3,12-15,\n' +
  'Pierna A,Sentadilla,4,6-8,\n' +
  'Pierna A,Peso muerto rumano,3,8-10,\n' +
  'Pierna A,Plancha,3,30 s,\n';

// ---------- Lectura del CSV ----------
/** Separa el texto en filas y columnas. Respeta comillas ("a, b") y detecta si el separador es coma o punto y coma. */
export function leerCsv(texto: string): string[][] {
  const t = texto.replace(/^﻿/, '');
  const primera = t.split(/\r?\n/, 1)[0] ?? '';
  const sep = (primera.match(/;/g)?.length ?? 0) > (primera.match(/,/g)?.length ?? 0) ? ';' : ',';
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = '';
  let comillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      fila.push(campo); campo = '';
      if (fila.some((x) => x.trim())) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  fila.push(campo);
  if (fila.some((x) => x.trim())) filas.push(fila);
  return filas;
}

const num = (v: string | undefined) => {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
const MESES: Record<string, number> = { jan: 0, ene: 0, feb: 1, mar: 2, apr: 3, abr: 3, may: 4, jun: 5, jul: 6, aug: 7, ago: 7, sep: 8, oct: 9, nov: 10, dec: 11, dic: 11 };
/** Fechas de Hevy ("15 Mar 2024, 10:30") y Strong ("2024-03-15 10:30:00"). */
export function leerFecha(v: string): number {
  const s = (v ?? '').trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime();
  m = s.match(/^(\d{1,2}) ([A-Za-z]{3})[a-z]*\.? (\d{4}),? (\d{1,2}):(\d{2})/);
  if (m && MESES[m[2].toLowerCase()] != null) return new Date(+m[3], MESES[m[2].toLowerCase()], +m[1], +m[4], +m[5]).getTime();
  const d = Date.parse(s);
  return Number.isFinite(d) ? d : 0;
}

/** Rango de reps de una lista (8, 10, 12 → "8-12"). */
function rango(reps: number[]): string | undefined {
  const r = reps.filter((x) => x > 0);
  if (!r.length) return undefined;
  const a = Math.min(...r), b = Math.max(...r);
  return a === b ? String(a) : `${a}-${b}`;
}

/** Lo mismo para segundos: 45, 60 → "45-60 s"; 1200 → "20 min". */
function rangoTiempo(seg: number[]): string | undefined {
  const r = seg.filter((x) => x > 0);
  if (!r.length) return undefined;
  const a = Math.min(...r), b = Math.max(...r);
  if (b >= 120) { const ma = Math.round(a / 60), mb = Math.round(b / 60); return ma === mb ? `${ma} min` : `${ma}-${mb} min`; }
  return a === b ? `${a} s` : `${a}-${b} s`;
}

// ---------- Análisis ----------
export function analizarCsv(texto: string): Analisis {
  const filas = leerCsv(texto);
  if (filas.length < 2) throw new Error('El archivo está vacío o no tiene filas de datos.');
  const cab = filas[0].map((h) => normalizar(h).replace(/ /g, '_'));
  const col = (...nombres: string[]) => cab.findIndex((h) => nombres.includes(h));
  const datos = filas.slice(1);

  // Hevy y Strong: filas = series de entrenamientos.
  const iHevy = col('exercise_title');
  const iStrong = col('exercise_name');
  if (iHevy >= 0 || iStrong >= 0) {
    const hevy = iHevy >= 0;
    const c = hevy
      ? { titulo: col('title'), inicio: col('start_time'), fin: col('end_time'), ej: iHevy, tipo: col('set_type'),
          kg: col('weight_kg'), lb: col('weight_lbs'), reps: col('reps'), seg: col('duration_seconds'), rpe: col('rpe'), peso: -1, unidad: -1, dur: -1 }
      : { titulo: col('workout_name'), inicio: col('date'), fin: -1, ej: iStrong, tipo: col('set_order'),
          kg: -1, lb: -1, reps: col('reps'), seg: col('seconds'), rpe: col('rpe'), peso: col('weight'), unidad: col('weight_unit'), dur: col('duration') };
    type Entreno = { nombre: string; inicio: number; fin: number; ejercicios: EjSesion[] };
    const entrenos = new Map<string, Entreno>();
    for (const f of datos) {
      const nombreEj = (f[c.ej] ?? '').trim();
      if (!nombreEj) continue;
      const tipo = (f[c.tipo] ?? '').trim().toLowerCase();
      if (tipo === 'warmup' || tipo === 'w') continue; // las series de calentamiento no cuentan
      const titulo = (f[c.titulo] ?? '').trim() || 'Entrenamiento importado';
      const clave = `${titulo}|${f[c.inicio] ?? ''}`;
      let e = entrenos.get(clave);
      if (!e) {
        const inicio = leerFecha(f[c.inicio] ?? '');
        let fin = c.fin >= 0 ? leerFecha(f[c.fin] ?? '') : 0;
        if (!fin && c.dur >= 0) {
          const d = (f[c.dur] ?? '').match(/(\d+)h/), mi = (f[c.dur] ?? '').match(/(\d+)m/);
          fin = inicio + ((d ? +d[1] * 60 : 0) + (mi ? +mi[1] : 0)) * 60000;
        }
        e = { nombre: titulo, inicio, fin: fin > inicio ? fin : inicio + 3600000, ejercicios: [] };
        entrenos.set(clave, e);
      }
      let kg = 0;
      if (hevy) kg = c.kg >= 0 ? num(f[c.kg]) : c.lb >= 0 ? num(f[c.lb]) * 0.4536 : 0;
      else if (c.peso >= 0) {
        kg = num(f[c.peso]);
        if (c.unidad >= 0 && /lb/i.test(f[c.unidad] ?? '')) kg *= 0.4536;
      }
      kg = Math.round(kg * 10) / 10;
      let reps = Math.round(num(f[c.reps]));
      let tiempo = false;
      if (!reps && c.seg >= 0 && num(f[c.seg]) > 0) { reps = Math.round(num(f[c.seg])); tiempo = true; } // ejercicios de tiempo: segundos en reps
      const rpe = c.rpe >= 0 ? num(f[c.rpe]) : 0;
      const serie: Serie = { kg, reps, ...(rpe >= 1 && rpe <= 10 ? { rpe } : {}) };
      const ult = e.ejercicios[e.ejercicios.length - 1];
      if (ult && ult.nombre === nombreEj) { ult.series.push(serie); if (tiempo) ult.tiempo = true; }
      else e.ejercicios.push({ nombre: nombreEj, series: [serie], ...(tiempo ? { tiempo } : {}) });
    }
    const sesiones = [...entrenos.values()].filter((e) => e.ejercicios.length).sort((a, b) => a.inicio - b.inicio);
    if (!sesiones.length) throw new Error('No encontré series en el archivo.');
    // Una rutina por nombre de entrenamiento, según la última vez que se hizo.
    // "JUEVES" y "Jueves" cuentan como la misma rutina (Forja no distingue mayúsculas ni tildes).
    const ultimas = new Map<string, Entreno>();
    for (const s of sesiones) ultimas.set(normalizar(s.nombre), s);
    const rutinas = [...ultimas.values()].sort((a, b) => b.inicio - a.inicio).map((s) => ({
      nombre: s.nombre,
      ultima: s.inicio,
      ejercicios: s.ejercicios.map((x) => ({ nombre: x.nombre, series: x.series.length, reps: x.tiempo ? rangoTiempo(x.series.map((z) => z.reps)) : rango(x.series.map((z) => z.reps)) })),
    }));
    return { formato: hevy ? 'hevy' : 'strong', rutinas, sesiones };
  }

  // Plantilla de Forja (o una planilla simple en español o inglés).
  const iRut = col('rutina', 'routine', 'dia', 'day');
  const iEj = col('ejercicio', 'exercise');
  if (iEj < 0) {
    throw new Error('No reconocí el archivo. Sirven los CSV exportados desde Hevy o Strong, o la plantilla de Forja (columnas rutina, ejercicio, series, reps, nota).');
  }
  const iSer = col('series', 'sets');
  const iReps = col('reps', 'repeticiones');
  const iNota = col('nota', 'notas', 'notes', 'note');
  const mapa = new Map<string, { nombre: string; ejercicios: EjRutina[]; nota?: string }>();
  for (const f of datos) {
    const ej = (f[iEj] ?? '').trim();
    if (!ej) continue;
    const nombre = (iRut >= 0 ? (f[iRut] ?? '').trim() : '') || 'Rutina importada';
    let r = mapa.get(nombre);
    if (!r) { r = { nombre, ejercicios: [] }; mapa.set(nombre, r); }
    const reps = iReps >= 0 ? (f[iReps] ?? '').trim() : '';
    r.ejercicios.push({ nombre: ej, series: Math.max(1, Math.round(num(iSer >= 0 ? f[iSer] : '3')) || 3), ...(reps ? { reps } : {}) });
    const nota = iNota >= 0 ? (f[iNota] ?? '').trim() : '';
    if (nota && !r.nota) r.nota = nota;
  }
  if (!mapa.size) throw new Error('No encontré ejercicios en el archivo.');
  return { formato: 'forja', rutinas: [...mapa.values()], sesiones: [] };
}

// ---------- Guardar ----------
/** Busca el ejercicio de Forja que corresponde a un nombre (inglés de Hevy/Strong o español). */
export function buscarEjercicio(nombre: string, lista: Ejercicio[]): Ejercicio | undefined {
  const n = normalizar(nombre);
  const id = NOMBRES_INGLES[n];
  if (id) return lista.find((e) => e.id === id);
  return lista.find((e) => normalizar(e.nombre) === n);
}

export type Resultado = { rutinas: number; actualizadas: number; sesiones: number; reconocidos: number; nuevos: string[] };

export async function guardarImportacion(a: Analisis, conHistorial: boolean, elegidas?: Set<string>): Promise<Resultado> {
  const lista = await leerEjercicios();
  const ids = new Map<string, string>();
  const nuevos: string[] = [];
  let reconocidos = 0;
  async function idDe(nombre: string): Promise<string> {
    const clave = normalizar(nombre);
    const ya = ids.get(clave);
    if (ya) return ya;
    let ej = buscarEjercicio(nombre, lista);
    if (ej) reconocidos++;
    else {
      ej = await crearEjercicio({ nombre, grupo: 'Otro', equipo: 'Otro', primarios: [], secundarios: [], categorias: ['Gimnasio'], descanso: 90 });
      lista.push(ej);
      nuevos.push(nombre);
    }
    ids.set(clave, ej.id);
    return ej.id;
  }

  // Si ya hay una rutina con el mismo nombre (por ejemplo, la importaste antes y luego la cambiaste en Hevy),
  // se ACTUALIZA con lo que trae el archivo en vez de saltarla. Se mantiene su id para no romper el plan ni el historial.
  const existentes = new Map((await leerRutinas()).map((r) => [normalizar(r.nombre), r] as const));
  let rutinas = 0, actualizadas = 0;
  const hechas = new Set<string>(); // "JUEVES" y "Jueves" van a la misma rutina: vale la más reciente (vienen ordenadas así)
  for (const r of a.rutinas) {
    if (elegidas && !elegidas.has(r.nombre)) continue;
    if (hechas.has(normalizar(r.nombre))) continue;
    hechas.add(normalizar(r.nombre));
    const vieja = existentes.get(normalizar(r.nombre));
    const nota = r.nota ?? vieja?.nota;
    const nueva: Rutina = { ...(vieja ?? {}), id: vieja?.id ?? nuevoId(), nombre: vieja?.nombre ?? r.nombre, ejercicios: [], ...(nota ? { nota } : {}) };
    for (const e of r.ejercicios) nueva.ejercicios.push({ ejercicioId: await idDe(e.nombre), series: e.series, ...(e.reps ? { reps: e.reps } : {}) });
    await guardarRutina(nueva);
    if (vieja) actualizadas++;
    else rutinas++;
  }

  let sesiones = 0;
  if (conHistorial && a.sesiones.length) {
    const ya = new Set((await leerSesiones()).map((s) => `${s.nombre}|${s.inicio}`));
    for (const s of a.sesiones) {
      if (ya.has(`${s.nombre}|${s.inicio}`)) continue;
      const nueva: Sesion = { id: nuevoId(), nombre: s.nombre, inicio: s.inicio, fin: s.fin, ejercicios: [] };
      for (const e of s.ejercicios) {
        const id = await idDe(e.nombre);
        // Si el ejercicio de Forja se anota en minutos (trotadora, bicicleta…), pasa los segundos a minutos.
        const enMinutos = e.tiempo && /minutos/i.test(lista.find((x) => x.id === id)?.nombre ?? '');
        nueva.ejercicios.push({ ejercicioId: id, series: enMinutos ? e.series.map((z) => ({ ...z, reps: Math.max(1, Math.round(z.reps / 60)) })) : e.series });
      }
      await guardarSesion(nueva);
      sesiones++;
    }
  }
  return { rutinas, actualizadas, sesiones, reconocidos, nuevos };
}
