import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Rutina, Serie, Sesion } from './tipos';

// ---------------------------------------------------------------------------
// Datos de prueba: un plan de 4 semanas (3 días por semana) con resultados
// ficticios, para ver el Historial, los gráficos y los récords funcionando.
// Todo lo que se crea aquí tiene un id que empieza con "demo-", así se puede
// borrar después sin tocar tus entrenamientos reales.
// ---------------------------------------------------------------------------

const PREFIJO = 'demo-';
const K_SESIONES = 'forja.sesiones.v1';
const K_RUTINAS = 'forja.rutinas.v1';

type Plan = { ejercicioId: string; series: number; reps: number; kg: number; sube: number };
type Dia = { nombre: string; ejercicios: Plan[] };

// Progresión lineal simple: cada semana sube "sube" kg si se lograron las reps,
// y el RPE va subiendo a medida que el peso se acerca a tu máximo.
const DIAS: Dia[] = [
  {
    nombre: 'Plan de prueba · Torso',
    ejercicios: [
      { ejercicioId: 'press-banca', series: 3, reps: 8, kg: 60, sube: 2.5 },
      { ejercicioId: 'remo-barra', series: 3, reps: 8, kg: 50, sube: 2.5 },
      { ejercicioId: 'press-hombro-mancuernas', series: 3, reps: 10, kg: 16, sube: 1 },
      { ejercicioId: 'jalon-pecho', series: 3, reps: 10, kg: 45, sube: 2.5 },
      { ejercicioId: 'curl-mancuernas', series: 2, reps: 12, kg: 10, sube: 1 },
    ],
  },
  {
    nombre: 'Plan de prueba · Pierna',
    ejercicios: [
      { ejercicioId: 'sentadilla', series: 3, reps: 6, kg: 80, sube: 5 },
      { ejercicioId: 'peso-muerto-rumano', series: 3, reps: 8, kg: 70, sube: 5 },
      { ejercicioId: 'prensa', series: 3, reps: 12, kg: 120, sube: 10 },
      { ejercicioId: 'curl-femoral', series: 3, reps: 12, kg: 30, sube: 2.5 },
      { ejercicioId: 'pantorrillas', series: 3, reps: 15, kg: 40, sube: 5 },
    ],
  },
  {
    nombre: 'Plan de prueba · Halterofilia y funcional',
    ejercicios: [
      { ejercicioId: 'cargada-potencia', series: 5, reps: 3, kg: 50, sube: 2.5 },
      { ejercicioId: 'arranque-potencia', series: 4, reps: 2, kg: 35, sube: 2.5 },
      { ejercicioId: 'sentadilla-goblet', series: 3, reps: 10, kg: 20, sube: 2 },
      { ejercicioId: 'swing-kettlebell', series: 3, reps: 15, kg: 16, sube: 2 },
      { ejercicioId: 'paseo-granjero', series: 3, reps: 1, kg: 24, sube: 2 },
    ],
  },
];

const DIAS_SEMANA = [0, 2, 4]; // lunes, miércoles, viernes
const SEMANAS = 4;

// Números "al azar" pero siempre iguales (para que la prueba sea repetible).
function azar(semilla: number) {
  const x = Math.sin(semilla * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function seriesDe(p: Plan, semana: number, semilla: number): Serie[] {
  const kg = p.kg + p.sube * semana;
  const n = p.series;
  return Array.from({ length: n }, (_, i) => {
    // El RPE sube serie a serie por la fatiga y semana a semana por la carga (7 → 9,5).
    const rpe = Math.min(10, 7 + i * 0.5 + semana * 0.5);
    // A veces se pierde una repetición en la última serie.
    const falla = i === n - 1 && azar(semilla + i) < 0.35 ? 1 : 0;
    return { kg, reps: p.reps - falla, rpe: Math.round(rpe * 2) / 2 };
  });
}

function crearDemo(): { rutinas: Rutina[]; sesiones: Sesion[] } {
  const rutinas: Rutina[] = DIAS.map((d, i) => ({
    id: `${PREFIJO}rutina-${i}`,
    nombre: d.nombre,
    ejercicios: d.ejercicios.map((e) => ({ ejercicioId: e.ejercicioId, series: e.series })),
  }));

  // La semana 4 es la actual (solo se crean los días que ya pasaron, hasta ayer).
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7) - 7 * (SEMANAS - 1));

  const sesiones: Sesion[] = [];
  for (let semana = 0; semana < SEMANAS; semana++) {
    DIAS.forEach((dia, d) => {
      const fecha = new Date(lunes);
      fecha.setDate(lunes.getDate() + semana * 7 + DIAS_SEMANA[d]);
      if (fecha >= hoy) return;
      const semilla = semana * 10 + d;
      fecha.setHours(18 + Math.floor(azar(semilla) * 3), Math.floor(azar(semilla + 1) * 60));
      const duracionMin = 50 + Math.floor(azar(semilla + 2) * 25);
      sesiones.push({
        id: `${PREFIJO}${semana}-${d}`,
        nombre: dia.nombre,
        rutinaId: rutinas[d].id,
        inicio: fecha.getTime(),
        fin: fecha.getTime() + duracionMin * 60_000,
        ejercicios: dia.ejercicios.map((p, j) => ({ ejercicioId: p.ejercicioId, series: seriesDe(p, semana, semilla * 7 + j) })),
      });
    });
  }
  return { rutinas, sesiones };
}

async function leerLista<T>(clave: string): Promise<T[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(clave)) ?? '[]') as T[];
  } catch {
    return [];
  }
}

const esDemo = (x: { id: string }) => x.id.startsWith(PREFIJO);

export async function hayDemo() {
  return (await leerLista<Sesion>(K_SESIONES)).some(esDemo);
}

/** Agrega el plan de prueba sin borrar tus datos reales. Devuelve cuántas sesiones creó. */
export async function cargarDemo() {
  const { rutinas, sesiones } = crearDemo();
  const s = (await leerLista<Sesion>(K_SESIONES)).filter((x) => !esDemo(x));
  const r = (await leerLista<Rutina>(K_RUTINAS)).filter((x) => !esDemo(x));
  await AsyncStorage.setItem(K_SESIONES, JSON.stringify([...s, ...sesiones]));
  await AsyncStorage.setItem(K_RUTINAS, JSON.stringify([...r, ...rutinas]));
  return sesiones.length;
}

/** Borra solo lo que creó cargarDemo(). */
export async function borrarDemo() {
  const s = (await leerLista<Sesion>(K_SESIONES)).filter((x) => !esDemo(x));
  const r = (await leerLista<Rutina>(K_RUTINAS)).filter((x) => !esDemo(x));
  await AsyncStorage.setItem(K_SESIONES, JSON.stringify(s));
  await AsyncStorage.setItem(K_RUTINAS, JSON.stringify(r));
}
