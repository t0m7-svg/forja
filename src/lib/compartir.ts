import { Platform, Share } from 'react-native';

import { crearEjercicio, guardarRutina, leerEjercicios, nuevoId, planes } from './almacen';
import { avisar } from './confirmar';
import { semanas } from './periodizacion';
import type { Ejercicio, Macrociclo, Rutina } from './tipos';

// ---------------------------------------------------------------------------
// Compartir rutinas y planes SIN servidor: se arma un mensaje de texto con un resumen legible
// (para que el alumno lo lea en WhatsApp o correo) y al final un "código" con los datos.
// El alumno copia el mensaje completo y lo pega en Plan → Importar. Todo queda en su teléfono.
// ---------------------------------------------------------------------------

const MARCA = 'FORJA1:';
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

type Paquete = { v: 1; tipo: 'rutina' | 'plan'; rutinas: Rutina[]; plan?: Macrociclo; propios: Ejercicio[] };

const nombre = (ej: Ejercicio[], id: string) => ej.find((e) => e.id === id)?.nombre ?? id;

function textoRutina(r: Rutina, ej: Ejercicio[]) {
  return `🏋 ${r.nombre}\n` + r.ejercicios.map((e, i) => `  ${i + 1}. ${nombre(ej, e.ejercicioId)} · ${e.series} series`).join('\n');
}

function paquete(tipo: Paquete['tipo'], rutinas: Rutina[], ej: Ejercicio[], plan?: Macrociclo): Paquete {
  const ids = new Set(rutinas.flatMap((r) => r.ejercicios.map((e) => e.ejercicioId)));
  return { v: 1, tipo, rutinas, plan: plan && { ...plan, para: undefined }, propios: ej.filter((e) => e.propio && ids.has(e.id)) };
}

async function enviar(titulo: string, texto: string) {
  if (Platform.OS === 'web') {
    // En el navegador: menú de compartir si existe; si no, se copia al portapapeles.
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.share) { await nav.share({ title: titulo, text: texto }).catch(() => {}); return; }
    await nav?.clipboard?.writeText(texto);
    avisar('Copiado', 'El mensaje quedó copiado. Pégalo en WhatsApp, correo o donde quieras.');
    return;
  }
  await Share.share({ title: titulo, message: texto });
}

export async function compartirRutina(r: Rutina) {
  const ej = await leerEjercicios();
  const datos = paquete('rutina', [r], ej);
  const texto = `Rutina de Forja\n\n${textoRutina(r, ej)}\n\nPara cargarla en la app: copia TODO este mensaje y pégalo en Forja → Plan → Importar.\n${MARCA}${JSON.stringify(datos)}`;
  await enviar(r.nombre, texto);
}

export async function compartirPlan(m: Macrociclo, todas: Rutina[]) {
  const ej = await leerEjercicios();
  const usadas = new Set(m.mesociclos.flatMap((x) => x.microciclos.flatMap((u) => u.dias.filter(Boolean) as string[])));
  const rutinas = todas.filter((r) => usadas.has(r.id));
  const nomR = (id: string | null) => (id ? rutinas.find((r) => r.id === id)?.nombre ?? '?' : null);
  const lineas: string[] = [`📅 ${m.nombre}`, m.objetivo ? `Objetivo: ${m.objetivo}` : '', `Empieza: ${new Date(m.inicio).toLocaleDateString('es-CL')}`, ''];
  let meso = '';
  for (const w of semanas(m)) {
    if (w.meso.id !== meso) {
      meso = w.meso.id;
      lineas.push(`▶ ${w.meso.nombre} (${w.meso.tipo})${w.meso.objetivo ? ` · ${w.meso.objetivo}` : ''}`);
    }
    const dias = w.micro.dias.map((d, i) => (d ? `${DIAS[i]}: ${nomR(d)}` : null)).filter(Boolean).join('  |  ');
    lineas.push(`  S${w.n + 1} ${w.micro.tipo} · vol ${w.micro.volumen}% · RPE ${String(w.micro.rpe).replace('.', ',')}${dias ? `\n     ${dias}` : ''}`);
  }
  lineas.push('', ...rutinas.map((r) => textoRutina(r, ej)));
  const datos = paquete('plan', rutinas, ej, m);
  const texto = `Plan de entrenamiento de Forja\n\n${lineas.filter((l, i) => l || lineas[i - 1]).join('\n')}\n\nPara cargarlo en la app: copia TODO este mensaje y pégalo en Forja → Plan → Importar.\n${MARCA}${JSON.stringify(datos)}`;
  await enviar(m.nombre, texto);
}

/** Lee un mensaje compartido y guarda sus rutinas (y el plan, si trae). Devuelve un resumen. */
export async function importar(texto: string): Promise<string> {
  const i = texto.indexOf(MARCA);
  if (i < 0) throw new Error('No encontré el código. Copia el mensaje completo, incluida la última línea que empieza con FORJA1:');
  let datos: Paquete;
  try {
    const crudo = texto.slice(i + MARCA.length).trim();
    datos = JSON.parse(crudo.slice(0, crudo.lastIndexOf('}') + 1));
  } catch {
    throw new Error('El código está incompleto o dañado. Pide que te lo envíen de nuevo y copia todo el mensaje.');
  }
  if (datos?.v !== 1 || !Array.isArray(datos.rutinas)) throw new Error('El código no es de Forja o es de otra versión.');

  // Ejercicios propios del entrenador: se crean si el alumno no tiene uno con el mismo nombre.
  const mios = await leerEjercicios();
  const mapaEj: Record<string, string> = {};
  for (const e of datos.propios ?? []) {
    const igual = mios.find((x) => x.nombre.toLowerCase() === e.nombre.toLowerCase());
    if (igual) mapaEj[e.id] = igual.id;
    else {
      const { id: _id, propio: _p, ...resto } = e;
      mapaEj[e.id] = (await crearEjercicio(resto)).id;
    }
  }
  // Rutinas con ids nuevos (así no pisan las tuyas).
  const mapaR: Record<string, string> = {};
  for (const r of datos.rutinas) {
    const nueva: Rutina = { id: nuevoId(), nombre: r.nombre, ejercicios: r.ejercicios.map((e) => ({ ...e, ejercicioId: mapaEj[e.ejercicioId] ?? e.ejercicioId })) };
    mapaR[r.id] = nueva.id;
    await guardarRutina(nueva);
  }
  if (datos.plan) {
    const p = datos.plan;
    await planes.guardar({
      ...p,
      id: nuevoId(),
      para: undefined,
      mesociclos: p.mesociclos.map((m) => ({
        ...m,
        id: nuevoId(),
        microciclos: m.microciclos.map((u) => ({ ...u, id: nuevoId(), dias: u.dias.map((d) => (d ? mapaR[d] ?? null : null)) })),
      })),
    });
    return `Se importó el plan "${p.nombre}" con ${datos.rutinas.length} rutinas.`;
  }
  return `Se importó la rutina "${datos.rutinas[0]?.nombre ?? ''}".`;
}
