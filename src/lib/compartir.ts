import { Platform, Share } from 'react-native';

import { crearEjercicio, guardarRutina, leerEjercicios, nuevoId, planes } from './almacen';
import { avisar } from './confirmar';
import { semanas, TIPOS_MESO, TIPOS_MICRO } from './periodizacion';
import type { Ejercicio, Macrociclo, Mesociclo, Rutina } from './tipos';

// ---------------------------------------------------------------------------
// Compartir rutinas y planes SIN servidor. El "código" es un texto corto (FORJA2:...) que viaja:
//  · como código QR (el alumno lo escanea con Forja → Importar → Escanear QR), o
//  · dentro de un mensaje de WhatsApp/correo: el alumno solo copia el mensaje y abre Forja;
//    la app detecta lo copiado y pregunta si importarlo.
// FORJA1 (versión anterior, JSON completo) se sigue aceptando.
// ---------------------------------------------------------------------------

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
/** Un QR "normal" que se lee bien con la cámara del celular aguanta ~1.200 caracteres; hasta ~2.900 con más detalle. */
export const MAX_QR = 2300;

// Formato compacto: listas en vez de objetos para que quepa en un QR.
type RutinaC = [string, [string, number, string?][], string?]; // nombre, [ejercicio, series, reps], nota
type MicroC = [number, number, number, number[]]; // tipo, volumen, rpe, días (índice de rutina o -1)
type MesoC = [string, number, string, MicroC[]]; // nombre, tipo, objetivo, microciclos
type PlanC = [string, string, number, MesoC[]]; // nombre, objetivo, inicio, mesociclos
type Paquete2 = { r: RutinaC[]; p?: PlanC; e?: Ejercicio[] };

const nombre = (ej: Ejercicio[], id: string) => ej.find((e) => e.id === id)?.nombre ?? id;
const textoRutina = (r: Rutina, ej: Ejercicio[]) =>
  `🏋 ${r.nombre}\n` + r.ejercicios.map((e, i) => `  ${i + 1}. ${nombre(ej, e.ejercicioId)} · ${e.series}${e.reps ? ` × ${e.reps}` : ' series'}`).join('\n');

function propiosDe(rutinas: Rutina[], ej: Ejercicio[]) {
  const ids = new Set(rutinas.flatMap((r) => r.ejercicios.map((e) => e.ejercicioId)));
  return ej.filter((e) => e.propio && ids.has(e.id));
}
const rutinaC = (r: Rutina): RutinaC => {
  const c: RutinaC = [r.nombre, r.ejercicios.map((e) => (e.reps ? [e.ejercicioId, e.series, e.reps] : [e.ejercicioId, e.series]))];
  if (r.nota) c.push(r.nota);
  return c;
};
const codigo = (p: Paquete2) => 'FORJA2:' + JSON.stringify(p);

export type Compartible = { titulo: string; mensaje: string; codigo: string };

export async function prepararRutina(r: Rutina): Promise<Compartible> {
  const ej = await leerEjercicios();
  const propios = propiosDe([r], ej);
  const c = codigo({ r: [rutinaC(r)], ...(propios.length ? { e: propios } : {}) });
  return { titulo: r.nombre, codigo: c, mensaje: `${textoRutina(r, ej)}\n\n📲 Copia este mensaje y abre Forja para cargarlo:\n${c}` };
}

export async function prepararPlan(m: Macrociclo, todas: Rutina[]): Promise<Compartible> {
  const ej = await leerEjercicios();
  const usadas = new Set(m.mesociclos.flatMap((x) => x.microciclos.flatMap((u) => u.dias.filter(Boolean) as string[])));
  const rutinas = todas.filter((r) => usadas.has(r.id));
  const idx = (id: string | null) => (id ? rutinas.findIndex((r) => r.id === id) : -1);
  const plan: PlanC = [m.nombre, m.objetivo, m.inicio, m.mesociclos.map((x): MesoC => [
    x.nombre, TIPOS_MESO.findIndex((t) => t.id === x.tipo), x.objetivo ?? '',
    x.microciclos.map((u): MicroC => [TIPOS_MICRO.findIndex((t) => t.id === u.tipo), u.volumen, u.rpe, u.dias.map(idx)]),
  ])];
  const propios = propiosDe(rutinas, ej);
  const c = codigo({ r: rutinas.map(rutinaC), p: plan, ...(propios.length ? { e: propios } : {}) });

  const nomR = (id: string | null) => (id ? rutinas.find((r) => r.id === id)?.nombre ?? '?' : null);
  const l: string[] = [`📅 ${m.nombre}`, m.objetivo ? `Objetivo: ${m.objetivo}` : '', `Empieza: ${new Date(m.inicio).toLocaleDateString('es-CL')}`];
  let meso = '';
  for (const w of semanas(m)) {
    if (w.meso.id !== meso) { meso = w.meso.id; l.push(`▶ ${w.meso.nombre} (${w.meso.tipo})`); }
    const dias = w.micro.dias.map((d, i) => (d ? `${DIAS[i]} ${nomR(d)}` : null)).filter(Boolean).join('  |  ');
    l.push(`  S${w.n + 1} ${w.micro.tipo} · RPE ${String(w.micro.rpe).replace('.', ',')}${dias ? ` · ${dias}` : ''}`);
  }
  return { titulo: m.nombre, codigo: c, mensaje: `${l.filter(Boolean).join('\n')}\n\n${rutinas.map((r) => textoRutina(r, ej)).join('\n')}\n\n📲 Copia este mensaje y abre Forja para cargarlo:\n${c}` };
}

/** Abre el menú de compartir del teléfono (WhatsApp, correo…). */
export async function enviar(x: Compartible) {
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.share) { await nav.share({ title: x.titulo, text: x.mensaje }).catch(() => {}); return; }
    await nav?.clipboard?.writeText(x.mensaje);
    avisar('Copiado', 'El mensaje quedó copiado. Pégalo en WhatsApp, correo o donde quieras.');
    return;
  }
  await Share.share({ title: x.titulo, message: x.mensaje });
}

export const tieneCodigo = (t: string | null | undefined) => !!t && /FORJA[12]:/.test(t);

/** Lee un mensaje o QR y guarda sus rutinas (y el plan, si trae). Devuelve un resumen. */
export async function importar(texto: string): Promise<string> {
  const m = texto.match(/FORJA([12]):/);
  if (!m || m.index == null) throw new Error('No encontré un código de Forja. Copia el mensaje completo o escanea el QR.');
  let datos: unknown;
  try {
    const crudo = texto.slice(m.index + m[0].length).trim();
    datos = JSON.parse(crudo.slice(0, crudo.lastIndexOf('}') + 1));
  } catch {
    throw new Error('El código está incompleto o dañado. Pide que te lo envíen de nuevo.');
  }
  return m[1] === '2' ? importar2(datos as Paquete2) : importar1(datos as Paquete1);
}

async function mapaPropios(propios: Ejercicio[] = []) {
  const mios = await leerEjercicios();
  const mapa: Record<string, string> = {};
  for (const e of propios) {
    const igual = mios.find((x) => x.nombre.toLowerCase() === e.nombre.toLowerCase());
    if (igual) mapa[e.id] = igual.id;
    else {
      const { id: _id, propio: _p, ...resto } = e;
      mapa[e.id] = (await crearEjercicio(resto)).id;
    }
  }
  return mapa;
}

async function importar2(d: Paquete2) {
  if (!Array.isArray(d?.r)) throw new Error('El código no es válido.');
  const mapa = await mapaPropios(d.e);
  const ids: string[] = [];
  for (const [n, ejs, nota] of d.r) {
    const r: Rutina = { id: nuevoId(), nombre: n, ejercicios: ejs.map(([e, s, reps]) => ({ ejercicioId: mapa[e] ?? e, series: s, ...(reps ? { reps } : {}) })), ...(nota ? { nota } : {}) };
    ids.push(r.id);
    await guardarRutina(r);
  }
  if (d.p) {
    const [n, objetivo, inicio, mesos] = d.p;
    await planes.guardar({
      id: nuevoId(), nombre: n, objetivo, inicio,
      mesociclos: mesos.map(([mn, tipo, obj, micros]): Mesociclo => ({
        id: nuevoId(), nombre: mn, tipo: TIPOS_MESO[tipo]?.id ?? 'Acumulación', objetivo: obj,
        microciclos: micros.map(([t, vol, rpe, dias]) => ({ id: nuevoId(), tipo: TIPOS_MICRO[t]?.id ?? 'Carga', volumen: vol, rpe, dias: dias.map((i) => (i >= 0 ? ids[i] ?? null : null)) })),
      })),
    });
    return `Se importó el plan "${n}" con ${d.r.length} rutinas. Lo verás en Inicio.`;
  }
  return `Se importó la rutina "${d.r[0]?.[0] ?? ''}".`;
}

// ---------- Formato anterior (FORJA1) ----------
type Paquete1 = { v: 1; rutinas: Rutina[]; plan?: Macrociclo; propios: Ejercicio[] };
async function importar1(d: Paquete1) {
  if (d?.v !== 1 || !Array.isArray(d.rutinas)) throw new Error('El código no es de Forja o es de otra versión.');
  const mapaEj = await mapaPropios(d.propios);
  const mapaR: Record<string, string> = {};
  for (const r of d.rutinas) {
    const nueva: Rutina = { id: nuevoId(), nombre: r.nombre, ejercicios: r.ejercicios.map((e) => ({ ...e, ejercicioId: mapaEj[e.ejercicioId] ?? e.ejercicioId })) };
    mapaR[r.id] = nueva.id;
    await guardarRutina(nueva);
  }
  if (d.plan) {
    const p = d.plan;
    await planes.guardar({
      ...p, id: nuevoId(), para: undefined,
      mesociclos: p.mesociclos.map((m) => ({ ...m, id: nuevoId(), microciclos: m.microciclos.map((u) => ({ ...u, id: nuevoId(), dias: u.dias.map((x) => (x ? mapaR[x] ?? null : null)) })) })),
    });
    return `Se importó el plan "${p.nombre}" con ${d.rutinas.length} rutinas.`;
  }
  return `Se importó la rutina "${d.rutinas[0]?.nombre ?? ''}".`;
}
