import AsyncStorage from '@react-native-async-storage/async-storage';

import { EJERCICIOS_BASE } from './ejercicios';
import type { Perfil, Atleta, EntrenamientoEnCurso, Ejercicio, GrupoAtletas, Macrociclo, Rutina, Sesion } from './tipos';

// Por ahora todo se guarda en el teléfono (AsyncStorage).
// Más adelante se puede pasar a una base de datos en la nube (por ejemplo Supabase).
const K = {
  rutinas: 'forja.rutinas.v1',
  sesiones: 'forja.sesiones.v1',
  propios: 'forja.ejercicios-propios.v1',
  enCurso: 'forja.en-curso.v1',
  descanso: 'forja.descanso.v1',
  preguntarRpe: 'forja.preguntar-rpe.v1',
  atletas: 'forja.atletas.v1',
  grupos: 'forja.grupos.v1',
  planes: 'forja.planes.v1',
  perfil: 'forja.perfil.v1',
  descansos: 'forja.descansos-ejercicio.v1',
};

async function leer<T>(clave: string, porDefecto: T): Promise<T> {
  try {
    const txt = await AsyncStorage.getItem(clave);
    return txt ? (JSON.parse(txt) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}
async function escribir(clave: string, valor: unknown) {
  await AsyncStorage.setItem(clave, JSON.stringify(valor));
}

export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- Ejercicios ----------
// Ordenar ~230 ejercicios con localeCompare(…, 'es') en cada lectura era lento en Android (Hermes crea un
// "collator" por comparación). Se usa un solo Intl.Collator y la lista ordenada queda guardada en memoria.
const collator = new Intl.Collator('es');
let cacheEjercicios: { clave: string; lista: Ejercicio[] } | null = null;
export async function leerEjercicios(): Promise<Ejercicio[]> {
  const txt = (await AsyncStorage.getItem(K.propios)) ?? '[]';
  if (cacheEjercicios?.clave === txt) return cacheEjercicios.lista;
  let crudos: Ejercicio[] = [];
  try { crudos = JSON.parse(txt); } catch { crudos = []; }
  const propios = crudos.map((e) => ({ ...e, primarios: e.primarios ?? [], secundarios: e.secundarios ?? [], categorias: e.categorias ?? ['Gimnasio'], descanso: e.descanso ?? 90 }));
  const lista = [...EJERCICIOS_BASE, ...propios].sort((a, b) => collator.compare(a.nombre, b.nombre));
  cacheEjercicios = { clave: txt, lista };
  return lista;
}
export async function crearEjercicio(e: Omit<Ejercicio, 'id' | 'propio'>): Promise<Ejercicio> {
  const propios = await leer<Ejercicio[]>(K.propios, []);
  const nuevo: Ejercicio = { ...e, id: 'p-' + nuevoId(), propio: true };
  await escribir(K.propios, [...propios, nuevo]);
  return nuevo;
}

// ---------- Rutinas ----------
export const leerRutinas = () => leer<Rutina[]>(K.rutinas, []);
export async function guardarRutina(r: Rutina) {
  const lista = await leerRutinas();
  const i = lista.findIndex((x) => x.id === r.id);
  if (i >= 0) lista[i] = r;
  else lista.push(r);
  await escribir(K.rutinas, lista);
}
export async function borrarRutina(id: string) {
  await escribir(K.rutinas, (await leerRutinas()).filter((r) => r.id !== id));
}

// ---------- Historial ----------
export async function leerSesiones(): Promise<Sesion[]> {
  const lista = await leer<Sesion[]>(K.sesiones, []);
  return lista.sort((a, b) => b.inicio - a.inicio); // más reciente primero
}
export async function guardarSesion(s: Sesion) {
  const lista = await leer<Sesion[]>(K.sesiones, []);
  lista.push(s);
  await escribir(K.sesiones, lista);
}
export async function borrarSesion(id: string) {
  await escribir(K.sesiones, (await leer<Sesion[]>(K.sesiones, [])).filter((s) => s.id !== id));
}

// ---------- Entrenamiento en curso (sobrevive si cierras la app) ----------
export const leerEnCurso = () => leer<EntrenamientoEnCurso | null>(K.enCurso, null);
export const guardarEnCurso = (e: EntrenamientoEnCurso) => escribir(K.enCurso, e);
export const borrarEnCurso = () => AsyncStorage.removeItem(K.enCurso);

// ---------- Preferencias ----------
export const leerDescanso = () => leer<number>(K.descanso, 90);
export const guardarDescanso = (seg: number) => escribir(K.descanso, seg);
export const leerPreguntarRpe = () => leer<boolean>(K.preguntarRpe, true);
export const guardarPreguntarRpe = (v: boolean) => escribir(K.preguntarRpe, v);
/** Descanso elegido por ejercicio (segundos): entre series y al cambiar al siguiente ejercicio. */
export type DescansoEjercicio = { serie?: number; cambio?: number };
export const leerDescansos = () => leer<Record<string, DescansoEjercicio>>(K.descansos, {});
export async function guardarDescansoEjercicio(id: string, d: DescansoEjercicio) {
  const m = await leerDescansos();
  m[id] = { ...m[id], ...d };
  await escribir(K.descansos, m);
}

// ---------- Lista genérica con id (atletas, grupos, planes) ----------
function lista<T extends { id: string }>(clave: string) {
  const leerL = () => leer<T[]>(clave, []);
  return {
    leer: leerL,
    async guardar(x: T) {
      const l = await leerL();
      const i = l.findIndex((y) => y.id === x.id);
      if (i >= 0) l[i] = x;
      else l.push(x);
      await escribir(clave, l);
    },
    async borrar(id: string) {
      await escribir(clave, (await leerL()).filter((y) => y.id !== id));
    },
  };
}
export const atletas = lista<Atleta>(K.atletas);
export const grupos = lista<GrupoAtletas>(K.grupos);
export const planes = lista<Macrociclo>(K.planes);

// ---------- Perfil ----------
export const PERFIL_VACIO: Perfil = { nombre: '', objetivo: 'Aumentar fuerza', registros: [] };
export const leerPerfil = async () => ({ ...PERFIL_VACIO, ...(await leer<Perfil>(K.perfil, PERFIL_VACIO)) });
export const guardarPerfil = (p: Perfil) => escribir(K.perfil, p);
