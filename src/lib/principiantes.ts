import type { Equipo, Lugar, Nivel } from './anamnesis';
import { nuevoId } from './almacen';
import { nuevoMicro } from './periodizacion';
import type { Macrociclo, Objetivo, Rutina } from './tipos';

// ---------------------------------------------------------------------------
// Rutinas predeterminadas para principiantes. Se arman por "patrones de movimiento"
// (rodilla, cadera, empuje, tirón, core) eligiendo el ejercicio que se pueda hacer con
// el equipamiento disponible. Luego el objetivo define series, repeticiones y extras.
// Pautas para principiantes (ACSM 2009/2026; NSCA): 2-3 días de cuerpo completo,
// 1-3 series de 8-15 reps al inicio, RPE 6-7 (te quedan 3-4 reps), progresión semanal.
// ---------------------------------------------------------------------------

type Opcion = [string, Equipo | 'Gimnasio' | null]; // ejercicio, equipo que necesita (null = nada)

// Orden = preferencia. 'Gimnasio' = solo si entrena en gimnasio.
const PATRONES: Record<string, Opcion[]> = {
  rodilla: [['sentadilla-goblet', 'Mancuernas'], ['sentadilla-goblet', 'Kettlebell'], ['prensa', 'Gimnasio'], ['sentadilla', 'Barra y discos'], ['sentadilla-libre', null]],
  rodillaFuerza: [['sentadilla', 'Barra y discos'], ['sentadilla-goblet', 'Mancuernas'], ['sentadilla-goblet', 'Kettlebell'], ['sentadilla-libre', null]],
  cadera: [['peso-muerto-rumano', 'Barra y discos'], ['hip-thrust', 'Gimnasio'], ['swing-kettlebell', 'Kettlebell'], ['puente-gluteo', null]],
  unilateral: [['bulgaras', 'Mancuernas'], ['step-up', 'Mancuernas'], ['zancada-atras', null]],
  empujeH: [['press-mancuernas', 'Mancuernas'], ['press-banca', 'Barra y discos'], ['flexiones-inclinadas', null]],
  empujeV: [['press-hombro-mancuernas', 'Mancuernas'], ['press-militar', 'Barra y discos'], ['flexiones', null]],
  tiron: [['jalon-pecho', 'Gimnasio'], ['jalon-pecho', 'Máquina multifuncional'], ['remo-mancuerna', 'Mancuernas'], ['remo-trx', 'TRX o anillas'], ['remo-invertido', 'Barra de dominadas'], ['separacion-banda', 'Bandas elásticas'], ['superman', null]],
  tiron2: [['remo-polea', 'Gimnasio'], ['remo-polea', 'Máquina multifuncional'], ['remo-mancuerna', 'Mancuernas'], ['remo-trx', 'TRX o anillas'], ['remo-invertido', null]],
  // Máquina multifuncional de casa (polea alta/baja, extensión y curl de piernas).
  cuadMaquina: [['extension-cuadriceps', 'Máquina multifuncional']],
  femoralMaquina: [['curl-femoral', 'Máquina multifuncional']],
  core: [['plancha', null]],
  core2: [['bicho-muerto', null]],
  brazos: [['curl-mancuernas', 'Mancuernas'], ['curl-polea', 'Máquina multifuncional'], ['fondos-silla', 'Banco o silla firme'], ['fondos-silla', null]],
  potencia: [['plio-cmj', null]],
  potencia2: [['swing-kettlebell', 'Kettlebell'], ['plio-salto-largo', null]],
};

const elegir = (patron: string, lugar: Lugar, equipo: Equipo[]) => {
  const tiene = (e: Opcion[1]) => e === null || lugar === 'Gimnasio' || (e !== 'Gimnasio' && equipo.includes(e));
  return PATRONES[patron].find(([, e]) => tiene(e))?.[0];
};

type Config = { series: number; reps: string; nota: string; extrasA: string[]; extrasB: string[]; previos: string[]; cardio?: [string, string] };
const CONFIG: Record<Objetivo, Config> = {
  'Perder grasa': { series: 3, reps: '12-15', previos: [], extrasA: [], extrasB: [],
    nota: 'Descansos cortos (45-60 s); puedes hacerlo en circuito. Termina con el trabajo aeróbico. Lo más importante para perder grasa es la alimentación: el entrenamiento ayuda a conservar el músculo.',
    cardio: ['aer-hiit-30-30', '10 rep'] },
  'Ganar masa muscular': { series: 3, reps: '8-12', previos: [], extrasA: ['brazos'], extrasB: ['unilateral'],
    nota: 'Descanso 90-120 s. Cuando completes 12 reps en todas las series con buena técnica, sube el peso. Come suficiente proteína (1,6-2,2 g/kg) y duerme 7-9 h.' },
  'Aumentar fuerza': { series: 3, reps: '6-8', previos: [], extrasA: [], extrasB: [],
    nota: 'Descanso 2-3 min en los ejercicios principales. Primero la técnica; sube 2,5-5 kg cuando completes todas las reps a RPE 8 o menos.' },
  'Rendimiento deportivo': { series: 3, reps: '6-10', previos: ['potencia'], extrasA: [], extrasB: [],
    nota: 'Haz los saltos al inicio, frescos y con descanso completo (60-90 s). Luego la fuerza. Termina con el trabajo aeróbico por intervalos.',
    cardio: ['aer-intervalos-ext', '4 rep'] },
  'Salud general': { series: 2, reps: '10-15', previos: [], extrasA: [], extrasB: [],
    nota: 'Muévete sin dolor y a RPE 6-7. Suma 150 min de actividad moderada a la semana (la caminata cuenta).',
    cardio: ['aer-caminata', '20 min'] },
};

export const SOMATOTIPOS = ['Endomorfo', 'Mesomorfo', 'Ectomorfo'] as const;
export type Somatotipo = (typeof SOMATOTIPOS)[number];
export const TEXTO_SOMATOTIPO: Record<Somatotipo, string> = {
  Endomorfo: 'Contextura más ancha, ganas peso y grasa con facilidad.',
  Mesomorfo: 'Contextura atlética, ganas músculo con relativa facilidad.',
  Ectomorfo: 'Contextura delgada, huesos finos, te cuesta subir de peso.',
};

// Ajustes por tipo de cuerpo. Ojo: el somatotipo es solo una guía orientativa (la evidencia de que cambie
// la respuesta al entrenamiento es débil); lo que más manda es el objetivo, el nivel y la constancia.
const AJUSTE_CUERPO: Record<Somatotipo, { nota: string; cardioExtra?: [string, string]; sinCardio?: boolean }> = {
  Endomorfo: { cardioExtra: ['aer-continuo-z2', '15-20 min'],
    nota: 'Tipo de cuerpo endomorfo: descansos más cortos (45-75 s) y un bloque aeróbico al final para sumar gasto energético.' },
  Mesomorfo: { nota: 'Tipo de cuerpo mesomorfo: sueles progresar rápido; aun así sube el peso de a poco y cuida la técnica.' },
  Ectomorfo: { sinCardio: true,
    nota: 'Tipo de cuerpo ectomorfo: prioriza los ejercicios grandes, descansa 2 min, evita el exceso de cardio y come lo suficiente (superávit si quieres subir de peso).' },
};
const AJUSTE_NIVEL: Record<Nivel, { series: number; nota: string }> = {
  Sedentario: { series: -1, nota: 'Partes desde cero: las primeras 2 semanas termina cada serie muy lejos del fallo (RPE 5-6).' },
  Bajo: { series: 0, nota: '' },
  Medio: { series: 0, nota: '' },
  Avanzado: { series: 1, nota: 'Como ya tienes buena base física, los ejercicios principales llevan una serie extra.' },
};

export function generarRutinas(o: { lugar: Lugar; equipo: Equipo[]; objetivo: Objetivo; dias: number; minutos: number; nivel?: Nivel; cuerpo?: Somatotipo }): Rutina[] {
  const c = CONFIG[o.objetivo];
  const corto = o.minutos <= 30;
  const extraNivel = o.nivel ? AJUSTE_NIVEL[o.nivel].series : 0;
  const ej = (patron: string, series = c.series, reps = c.reps, principal = true) => {
    const id = elegir(patron, o.lugar, o.equipo);
    const n = (corto ? Math.max(2, series - 1) : series) + (principal ? extraNivel : 0);
    return id ? { ejercicioId: id, series: Math.max(1, Math.min(4, n)), reps } : null;
  };
  const tiempo = (id: string) => (id === 'plancha' || id === 'superman' ? '20-40 s' : undefined);
  const limpiar = (l: (ReturnType<typeof ej>)[]) => {
    const vistos = new Set<string>();
    return l.filter((x): x is NonNullable<typeof x> => !!x && !vistos.has(x.ejercicioId) && !!vistos.add(x.ejercicioId))
      .map((x) => ({ ...x, reps: tiempo(x.ejercicioId) ?? x.reps }));
  };
  // En casa con máquina multifuncional se suma un ejercicio de pierna en la máquina (en el gimnasio ya hay prensa).
  const maquina = o.lugar !== 'Gimnasio' && o.equipo.includes('Máquina multifuncional');
  const lugar = o.lugar === 'Gimnasio' ? 'gimnasio' : o.lugar === 'Casa' ? 'casa' : 'aire libre';
  const pre = c.previos.map((p) => ej(p, 3, '5', false));
  const ajusteC = o.cuerpo ? AJUSTE_CUERPO[o.cuerpo] : undefined;
  // Sedentario: el aeróbico intenso se cambia por caminata. Ectomorfo: solo se deja el aeróbico si el objetivo es salud.
  const sedentario = o.nivel === 'Sedentario';
  let cardioDef = c.cardio ?? ajusteC?.cardioExtra;
  if (ajusteC?.sinCardio && o.objetivo !== 'Salud general') cardioDef = undefined;
  // Sedentario: primero adaptar el cuerpo. Sin trabajo aeróbico exigente las primeras semanas
  // (ni HIIT, ni intervalos, ni el bloque extra de endomorfo): solo fuerza básica y movilidad.
  if (sedentario) cardioDef = undefined;
  const cardio = cardioDef ? [{ ejercicioId: cardioDef[0], series: 1, reps: cardioDef[1] }] : [];
  const rodilla = o.objetivo === 'Aumentar fuerza' ? 'rodillaFuerza' : 'rodilla';
  const notaCuerpo = sedentario && o.cuerpo === 'Endomorfo'
    ? 'Tipo de cuerpo endomorfo: el aeróbico extra se suma cuando tu cuerpo se adapte (desde la semana 5); por ahora la prioridad es la fuerza y el hábito.'
    : ajusteC?.nota;
  const extras = [o.nivel && AJUSTE_NIVEL[o.nivel].nota, notaCuerpo, sedentario ? 'Desde la semana 5, si te sientes bien, suma 10-15 min de caminata rápida al final.' : ''].filter(Boolean).join(' ');
  const nota = `Principiante · ${o.objetivo} · ${lugar}${o.nivel ? ` · nivel ${o.nivel.toLowerCase()}` : ''}${o.cuerpo ? ` · ${o.cuerpo.toLowerCase()}` : ''}. ${sedentario ? c.nota.replace(/ ?Termina con el trabajo aeróbico[^.]*\./, '') : c.nota}${extras ? ` ${extras}` : ''} Antes de empezar haz 5-10 min de calentamiento y movilidad articular.`;

  // Una rutina por cada día elegido (pauta NSCA/ACSM para principiantes):
  //  · 2-3 días: cuerpo completo (A, B y C) con al menos 1 día de descanso entre sesiones.
  //  · 4 días: torso / pierna dos veces (cada músculo se entrena 2 veces por semana y descansa 48-72 h).
  //  · 5 días: torso / pierna dos veces + 1 día de resistencia aeróbica suave.
  const rutina = (nombre: string, l: (ReturnType<typeof ej>)[], conCardio = true): Rutina =>
    ({ id: nuevoId(), nombre: `${nombre} (${lugar})`, nota, ejercicios: [...limpiar(l), ...(conCardio ? cardio : [])] });
  const potencia = c.previos.length ? [ej('potencia2', 3, '5', false)] : [];

  const A = rutina('Inicio A · cuerpo completo',
    [...pre, ej(rodilla), ej('empujeH'), ej('tiron'), ...c.extrasA.map((x) => ej(x, 2, c.reps, false)), ...(maquina ? [ej('cuadMaquina', 2, c.reps, false)] : []), ej('core', 2, c.reps, false)]);
  const B = rutina('Inicio B · cuerpo completo',
    [...potencia, ej('cadera'), ej('empujeV'), ej('tiron2'), ...c.extrasB.map((x) => ej(x, 2, c.reps, false)), ...(maquina ? [ej('femoralMaquina', 2, c.reps, false)] : []), ej('core2', 2, c.reps, false)]);
  const C = rutina('Inicio C · cuerpo completo',
    [...pre, ej('unilateral'), ej('empujeH'), ej('tiron2'), ej('cadera', c.series - (sedentario ? 1 : 0), c.reps, false), ej('brazos', 2, c.reps, false), ej('core', 2, c.reps, false)]);

  const torsoA = rutina('Inicio · Torso A', [ej('empujeH'), ej('tiron'), ej('empujeV'), ej('tiron2', 2, c.reps, false), ej('brazos', 2, c.reps, false), ej('core', 2, c.reps, false)]);
  const piernaA = rutina('Inicio · Pierna A', [...pre, ej(rodilla), ej('cadera'), ej('unilateral', 2, c.reps, false), ...(maquina ? [ej('cuadMaquina', 2, c.reps, false)] : []), ej('core2', 2, c.reps, false)]);
  const torsoB = rutina('Inicio · Torso B', [ej('empujeV'), ej('tiron2'), ej('empujeH'), ej('tiron', 2, c.reps, false), ej('brazos', 2, c.reps, false), ej('core2', 2, c.reps, false)]);
  const piernaB = rutina('Inicio · Pierna B', [...potencia, ej('cadera'), ej(rodilla), ej('unilateral', 2, c.reps, false), ...(maquina ? [ej('femoralMaquina', 2, c.reps, false)] : []), ej('core', 2, c.reps, false)]);

  // Día aeróbico: en la trotadora o la bicicleta si las tiene (o en el gimnasio); si no, circuito en casa o continuo al aire libre.
  const aerobico = () => {
    const conTrotadora = o.equipo.includes('Trotadora');
    const conBici = o.equipo.includes('Bicicleta estática');
    const cardioC = o.lugar === 'Gimnasio' || conTrotadora ? 'cinta' : conBici ? 'bicicleta' : o.lugar === 'Casa' ? 'aer-circuito' : 'aer-continuo-z2';
    const min = `${Math.min(45, Math.max(20, o.minutos - 10))} min`;
    const otraMaquina = conTrotadora && conBici ? ' Puedes alternar: un día trotadora y otro bicicleta.' : '';
    return { id: nuevoId(), nombre: `Inicio · resistencia aeróbica (${lugar})`, nota: `Día de resistencia aeróbica suave (zona 2): debes poder conversar.${otraMaquina}`,
      ejercicios: [{ ejercicioId: cardioC, series: 1, reps: cardioC === 'aer-circuito' ? '3 rondas' : min }, { ejercicioId: 'plancha-lateral', series: 2, reps: '20-30 s' }] } as Rutina;
  };

  // Día de recuperación activa (para sedentarios que eligen 4-5 días): movilidad y caminata suave, sin exigencia.
  const recuperacion = (n: number): Rutina => ({
    id: nuevoId(), nombre: `Inicio · movilidad y recuperación${n > 1 ? ` ${n}` : ''} (${lugar})`,
    nota: 'Día suave para que el cuerpo se adapte: movilidad articular y, si quieres, una caminata a paso cómodo (puedes conversar sin esfuerzo). Nada de cansarse.',
    ejercicios: [
      ...['mov-cuello', 'mov-hombros-circulos', 'mov-gato-camello', 'mov-cadera-circulos', 'mov-rodillas-circulos', 'mov-tobillos-circulos'].map((id) => ({ ejercicioId: id, series: 1, reps: '8-10' })),
      { ejercicioId: 'aer-caminata', series: 1, reps: '10-15 min suave' },
    ],
  });

  // El orden de la lista es el orden de los días de la semana.
  // Sedentario: máximo 3 días de fuerza (cuerpo completo, con descanso entre medio); los otros días son de recuperación activa.
  if (sedentario && o.dias === 4) return [A, B, C, recuperacion(1)];
  if (sedentario && o.dias >= 5) return [A, recuperacion(1), B, recuperacion(2), C];
  if (o.dias <= 2) return [A, B];
  if (o.dias === 3) return [A, B, C];
  if (o.dias === 4) return [torsoA, piernaA, torsoB, piernaB];
  return [torsoA, piernaA, aerobico(), torsoB, piernaB];
}

/** Días de la semana (0 = lunes) para cada cantidad de días. */
const REPARTO: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 2, 4, 5], 5: [0, 1, 2, 3, 4] };

/** Macrociclo de inicio de 8 semanas: 2 mesociclos de acumulación con descarga, volumen e RPE que suben de a poco. */
export function planInicio(rutinas: Rutina[], dias: number, objetivo: Objetivo): Macrociclo {
  const reparto = REPARTO[dias] ?? REPARTO[3];
  // Hay una rutina por cada día de entrenamiento: el día k de la semana lleva la rutina k.
  const semana = (_i: number) => {
    const d: (string | null)[] = [null, null, null, null, null, null, null];
    reparto.forEach((dia, k) => { d[dia] = rutinas[k % rutinas.length].id; });
    return d;
  };
  const lunes = new Date(); lunes.setHours(0, 0, 0, 0); lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7) + 7);
  const m = (nombre: string, objetivoM: string, sem: [Parameters<typeof nuevoMicro>[0], number, number][], desde: number) => ({
    id: nuevoId(), nombre, tipo: 'Acumulación' as const, objetivo: objetivoM,
    microciclos: sem.map(([t, v, r], i) => nuevoMicro(t, v, r, semana(desde + i))),
  });
  return {
    id: nuevoId(), nombre: 'Inicio · 8 semanas', objetivo: `${objetivo}: crear el hábito y aprender la técnica`, inicio: lunes.getTime(),
    mesociclos: [
      m('Adaptación', 'Aprender los ejercicios, RPE 6-7', [['Introductorio', 70, 6], ['Carga', 80, 6.5], ['Carga', 90, 7], ['Descarga', 60, 6]], 0),
      m('Progresión', 'Subir cargas de a poco, RPE 7-8', [['Carga', 90, 7], ['Carga', 100, 7.5], ['Choque', 105, 8], ['Descarga', 60, 6]], 4),
    ],
  };
}

/** Lista en palabras simples de cómo se adaptó la propuesta a la persona. */
export function explicarAdaptacion(o: { lugar: Lugar; equipo: Equipo[]; objetivo: Objetivo; dias: number; minutos: number; nivel?: Nivel; cuerpo?: Somatotipo }): string[] {
  const l: string[] = [];
  const sedentario = o.nivel === 'Sedentario';
  if (o.lugar !== 'Gimnasio') {
    const eq = o.equipo.filter((e) => e !== 'Nada');
    l.push(eq.length ? `Ejercicios elegidos según lo que tienes: ${eq.join(', ').toLowerCase()}.` : 'Solo con tu peso corporal (no tienes equipo).');
  }
  if (o.equipo.includes('Máquina multifuncional') && o.lugar !== 'Gimnasio') l.push('Con la máquina multifuncional se suman jalón y remo en polea, y extensión y curl de piernas.');
  if (sedentario) {
    l.push('Nivel sedentario: una serie menos en los ejercicios principales y esfuerzo suave (RPE 5-6) las primeras semanas.');
    l.push('Sin exigencias aeróbicas (nada de HIIT ni intervalos) hasta que el cuerpo se adapte; desde la semana 5 se puede sumar caminata rápida.');
    if (o.dias >= 4) l.push(`Eliges ${o.dias} días: 3 son de fuerza (cuerpo completo, con un día de por medio) y ${o.dias - 3} de movilidad y recuperación activa.`);
  } else if (o.nivel === 'Avanzado') l.push('Ya tienes buena base física: una serie extra en los ejercicios principales.');
  if (!sedentario && o.dias === 4) l.push('4 días: torso y pierna por separado, cada músculo 2 veces por semana.');
  if (!sedentario && o.dias === 5) l.push('5 días: torso y pierna 2 veces + 1 día de resistencia aeróbica suave.');
  if (o.dias <= 3 && !(sedentario && o.dias >= 4)) l.push(`${o.dias} días: rutinas de cuerpo completo, con al menos un día de descanso entre ellas.`);
  if (o.cuerpo === 'Endomorfo') l.push(sedentario ? 'Endomorfo: el aeróbico extra queda para después de la adaptación.' : 'Endomorfo: descansos más cortos y un bloque aeróbico al final.');
  if (o.cuerpo === 'Ectomorfo') l.push('Ectomorfo: menos cardio y descansos más largos para no gastar de más.');
  if (o.minutos <= 30) l.push(`Sesiones de ${o.minutos} min: una serie menos para que te alcance el tiempo.`);
  return l;
}
