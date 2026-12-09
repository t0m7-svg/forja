import type { Anamnesis } from './anamnesis';

// Tipos de datos de la app. Todo se guarda en el teléfono como JSON.

export type Grupo =
  | 'Pecho' | 'Espalda' | 'Hombros' | 'Bíceps' | 'Tríceps'
  | 'Piernas' | 'Glúteos' | 'Abdomen' | 'Cuerpo completo' | 'Halterofilia' | 'Cardio' | 'Calentamiento' | 'Otro';

export const GRUPOS: Grupo[] = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Piernas', 'Glúteos', 'Abdomen', 'Cuerpo completo', 'Halterofilia', 'Cardio', 'Calentamiento', 'Otro'];

// Dónde o cómo se entrena. Un ejercicio puede estar en varias categorías.
export type Categoria = 'Gimnasio' | 'Casa' | 'Funcional' | 'Halterofilia' | 'Calentamiento' | 'Pliometría' | 'Resistencia';
export const CATEGORIAS: { id: Categoria; nombre: string; icono: 'barbell' | 'home' | 'flash' | 'trophy' | 'flame' | 'rocket' | 'heart' }[] = [
  { id: 'Calentamiento', nombre: 'Calentamiento', icono: 'flame' },
  { id: 'Gimnasio', nombre: 'Gimnasio', icono: 'barbell' },
  { id: 'Casa', nombre: 'Casa', icono: 'home' },
  { id: 'Funcional', nombre: 'Entrenamiento funcional', icono: 'flash' },
  { id: 'Halterofilia', nombre: 'Halterofilia', icono: 'trophy' },
  { id: 'Pliometría', nombre: 'Pliometría', icono: 'rocket' },
  { id: 'Resistencia', nombre: 'Resistencia aeróbica', icono: 'heart' },
];

export type Musculo =
  | 'Pectoral' | 'Deltoide anterior' | 'Deltoide lateral' | 'Deltoide posterior'
  | 'Dorsal ancho' | 'Trapecio' | 'Romboides' | 'Erectores espinales'
  | 'Bíceps' | 'Braquial' | 'Braquiorradial' | 'Tríceps' | 'Antebrazos'
  | 'Cuádriceps' | 'Isquiotibiales' | 'Glúteo mayor' | 'Glúteo medio' | 'Aductores' | 'Gemelos'
  | 'Recto abdominal' | 'Oblicuos' | 'Flexores de cadera' | 'Core';

export const MUSCULOS: Musculo[] = [
  'Pectoral', 'Deltoide anterior', 'Deltoide lateral', 'Deltoide posterior',
  'Dorsal ancho', 'Trapecio', 'Romboides', 'Erectores espinales',
  'Bíceps', 'Braquial', 'Braquiorradial', 'Tríceps', 'Antebrazos',
  'Cuádriceps', 'Isquiotibiales', 'Glúteo mayor', 'Glúteo medio', 'Aductores', 'Gemelos',
  'Recto abdominal', 'Oblicuos', 'Flexores de cadera', 'Core',
];

export type Ejercicio = {
  id: string;
  nombre: string;
  grupo: Grupo;
  equipo: string; // Barra, Mancuernas, Máquina, Polea, Peso corporal...
  primarios: Musculo[]; // músculos que hacen el trabajo principal
  secundarios: Musculo[]; // músculos que ayudan o estabilizan
  tecnica?: string[]; // claves de técnica
  video?: string; // código del video de técnica en YouTube (lo que va después de watch?v=)
  categorias: Categoria[]; // Gimnasio, Casa y/o Funcional
  descanso: number; // descanso sugerido entre series, en segundos
  propio?: boolean; // creado por la persona
  fase?: FaseRamp; // solo ejercicios de calentamiento
};

// Fases del calentamiento RAMP (Ian Jeffreys): Raise, Activar y Movilizar, Potenciar.
export type FaseRamp = 'Raise' | 'Activación' | 'Movilización' | 'Potenciación';
export const FASES_RAMP: FaseRamp[] = ['Raise', 'Activación', 'Movilización', 'Potenciación'];

// Una rutina es una plantilla: qué ejercicios y cuántas series.
export type Rutina = {
  id: string;
  nombre: string;
  // reps = indicación opcional (ej. "8-12", "30 s", "20 min").
  ejercicios: { ejercicioId: string; series: number; reps?: string }[];
  nota?: string; // indicaciones generales de la rutina
};

// Serie mientras entrenas (textos, porque vienen de los campos de texto).
// rpe: esfuerzo percibido 1 a 10 (vacío = sin anotar). Las RIR se calculan desde el RPE.
export type SerieEnCurso = { kg: string; reps: string; hecha: boolean; rpe?: number };

export type EjercicioEnCurso = { ejercicioId: string; series: SerieEnCurso[]; meta?: string }; // meta = lo que pide la rutina, ej. "3 × 8-12"

export type EntrenamientoEnCurso = {
  nombre: string;
  rutinaId?: string;
  inicio: number; // milisegundos
  // Atleta que se está mostrando ahora (vacío = tú, el dueño del teléfono).
  atletaId?: string;
  ejercicios: EjercicioEnCurso[];
  // Entrenamiento en grupo: lo que anotan los demás atletas (se intercambia con "ejercicios" al cambiar de atleta).
  otros?: { atletaId?: string; ejercicios: EjercicioEnCurso[] }[];
};

// Serie ya guardada en el historial.
export type Serie = { kg: number; reps: number; rpe?: number };

export type Sesion = {
  id: string;
  nombre: string;
  rutinaId?: string;
  atletaId?: string; // vacío = tú
  inicio: number;
  fin: number;
  ejercicios: { ejercicioId: string; series: Serie[] }[];
};

// ---------- Atletas y grupos (modo entrenador) ----------
export type Atleta = { id: string; nombre: string; notas?: string; anamnesis?: Anamnesis };
export type GrupoAtletas = { id: string; nombre: string; atletaIds: string[] };

// ---------- Periodización ----------
// Macrociclo (temporada, meses) → mesociclos (bloques de 2 a 6 semanas) → microciclos (1 semana).
export type TipoMeso = 'Acumulación' | 'Transformación' | 'Realización' | 'Transición';
export type TipoMicro = 'Introductorio' | 'Carga' | 'Choque' | 'Descarga' | 'Competencia' | 'Recuperación';

export type Microciclo = {
  id: string;
  tipo: TipoMicro;
  volumen: number; // % del volumen habitual (100 = normal)
  rpe: number; // intensidad objetivo (RPE de las series principales)
  dias: (string | null)[]; // 7 días (lunes a domingo): id de rutina o null = descanso
  notas?: string;
};
export type Mesociclo = { id: string; nombre: string; tipo: TipoMeso; objetivo?: string; microciclos: Microciclo[] };
export type Macrociclo = {
  id: string;
  nombre: string;
  objetivo: string;
  inicio: number; // lunes de la primera semana (ms)
  para?: { tipo: 'atleta' | 'grupo'; id: string }; // vacío = para ti
  mesociclos: Mesociclo[];
};

// ---------- Perfil de quien usa la app ----------
export type Objetivo = 'Perder grasa' | 'Ganar masa muscular' | 'Aumentar fuerza' | 'Rendimiento deportivo' | 'Salud general';
export const OBJETIVOS: Objetivo[] = ['Perder grasa', 'Ganar masa muscular', 'Aumentar fuerza', 'Rendimiento deportivo', 'Salud general'];
export type RegistroCorporal = { fecha: number; peso: number; cintura?: number; grasa?: number; demo?: boolean };
export type Perfil = {
  nombre: string;
  sexo?: 'Hombre' | 'Mujer';
  edad?: number;
  estatura?: number; // cm
  objetivo: Objetivo;
  pesoMeta?: number;
  registros: RegistroCorporal[]; // peso (kg), cintura (cm) y % de grasa en el tiempo
  anamnesis?: Anamnesis; // respuestas de la guía de inicio
};
