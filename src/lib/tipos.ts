// Tipos de datos de la app. Todo se guarda en el teléfono como JSON.

export type Grupo =
  | 'Pecho' | 'Espalda' | 'Hombros' | 'Bíceps' | 'Tríceps'
  | 'Piernas' | 'Glúteos' | 'Abdomen' | 'Cardio' | 'Otro';

export const GRUPOS: Grupo[] = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Piernas', 'Glúteos', 'Abdomen', 'Cardio', 'Otro'];

export type Musculo =
  | 'Pectoral' | 'Deltoide anterior' | 'Deltoide lateral' | 'Deltoide posterior'
  | 'Dorsal ancho' | 'Trapecio' | 'Romboides' | 'Erectores espinales'
  | 'Bíceps' | 'Braquial' | 'Braquiorradial' | 'Tríceps'
  | 'Cuádriceps' | 'Isquiotibiales' | 'Glúteo mayor' | 'Glúteo medio' | 'Aductores' | 'Gemelos'
  | 'Recto abdominal' | 'Oblicuos' | 'Flexores de cadera' | 'Core';

export const MUSCULOS: Musculo[] = [
  'Pectoral', 'Deltoide anterior', 'Deltoide lateral', 'Deltoide posterior',
  'Dorsal ancho', 'Trapecio', 'Romboides', 'Erectores espinales',
  'Bíceps', 'Braquial', 'Braquiorradial', 'Tríceps',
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
  propio?: boolean; // creado por la persona
};

// Una rutina es una plantilla: qué ejercicios y cuántas series.
export type Rutina = {
  id: string;
  nombre: string;
  ejercicios: { ejercicioId: string; series: number }[];
};

// Serie mientras entrenas (textos, porque vienen de los campos de texto).
// rpe: esfuerzo percibido 1 a 10 (vacío = sin anotar). Las RIR se calculan desde el RPE.
export type SerieEnCurso = { kg: string; reps: string; hecha: boolean; rpe?: number };

export type EntrenamientoEnCurso = {
  nombre: string;
  rutinaId?: string;
  inicio: number; // milisegundos
  ejercicios: { ejercicioId: string; series: SerieEnCurso[] }[];
};

// Serie ya guardada en el historial.
export type Serie = { kg: number; reps: number; rpe?: number };

export type Sesion = {
  id: string;
  nombre: string;
  rutinaId?: string;
  inicio: number;
  fin: number;
  ejercicios: { ejercicioId: string; series: Serie[] }[];
};
