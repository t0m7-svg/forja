import type { Ejercicio } from './tipos';

// ---------------------------------------------------------------------------
// Resistencia aeróbica: cada "ejercicio" es un MÉTODO de entrenamiento. Sirve con cualquier medio
// (trote, bicicleta, remo, elíptica, natación, cuerda…). Anota en REPS los minutos (o las repeticiones
// del intervalo) y en RPE el esfuerzo. Intensidad orientativa:
//   Zona 1-2 (RPE 2-4, 60-70% FCmáx): puedes conversar.  Umbral (RPE 6-7, ~80-88%): frases cortas.
//   Intervalos altos (RPE 8-9, 90-95%): pocas palabras.  Sprint (RPE 10): máximo.
// Referencias: Seiler (distribución polarizada), Helgerud 2007 (4×4), Tabata 1996, Gibala (SIT).
// ---------------------------------------------------------------------------

type Base = Omit<Ejercicio, 'grupo' | 'categorias' | 'descanso' | 'primarios' | 'secundarios'> & Partial<Pick<Ejercicio, 'primarios' | 'secundarios'>>;
const aer = (l: Base[]): Ejercicio[] => l.map((e) => ({
  primarios: ['Cuádriceps', 'Gemelos'], secundarios: ['Glúteo mayor', 'Isquiotibiales', 'Core'],
  ...e, grupo: 'Cardio', categorias: ['Resistencia'], descanso: 0,
}));

export const EJERCICIOS_AEROBICOS: Ejercicio[] = aer([
  // ---------- Métodos continuos ----------
  { id: 'aer-caminata', nombre: 'Caminata rápida (minutos)', equipo: 'Peso corporal',
    tecnica: ['Ideal para empezar: 20-45 min a paso vivo (RPE 3-4).', 'Debes poder conversar, pero no cantar.', 'Progresión: +5 min por semana, luego agrega cuestas.'] },
  { id: 'aer-continuo-z2', nombre: 'Continuo extensivo · zona 2 (minutos)', equipo: 'Cualquiera',
    tecnica: ['30-60 min a ritmo cómodo y constante (RPE 3-4, 60-70% FCmáx).', 'Construye la base aeróbica y ayuda a recuperar.', 'Debería ser la mayor parte (~80%) de tu trabajo aeróbico.'] },
  { id: 'aer-tempo', nombre: 'Continuo intensivo · tempo/umbral (minutos)', equipo: 'Cualquiera',
    tecnica: ['15-30 min a un ritmo "cómodamente duro" (RPE 6-7, 80-88% FCmáx).', 'Solo puedes decir frases cortas.', 'Calienta 10 min antes y suelta 5-10 min después.'] },
  { id: 'aer-progresivo', nombre: 'Continuo progresivo (minutos)', equipo: 'Cualquiera',
    tecnica: ['20-40 min que empiezan muy suaves y terminan rápido.', 'Divide en tercios: RPE 3 → 5 → 7.'] },
  // ---------- Métodos variables ----------
  { id: 'aer-fartlek', nombre: 'Fartlek · juego de ritmos (minutos)', equipo: 'Cualquiera',
    tecnica: ['20-40 min alternando ritmos de forma libre (ej.: 1 min rápido, 2 min suave; un poste rápido, dos suaves).', 'Sin pausas: lo suave es tu recuperación.', 'Bueno para deportes con cambios de ritmo.'] },
  { id: 'aer-cuestas', nombre: 'Repeticiones en cuesta (repeticiones)', equipo: 'Peso corporal',
    tecnica: ['6-10 subidas de 30-60 s fuerte (RPE 8).', 'Bajada caminando o trotando suave como pausa.', 'Mejora potencia aeróbica y fuerza de piernas con poco impacto.'] },
  // ---------- Métodos interválicos ----------
  { id: 'aer-intervalos-ext', nombre: 'Intervalos extensivos 5×3 min (repeticiones)', equipo: 'Cualquiera',
    tecnica: ['4-6 repeticiones de 3-5 min a RPE 7.', 'Pausa activa de 1-2 min suave.', 'Mucho volumen a buena intensidad sin llegar al agotamiento.'] },
  { id: 'aer-4x4', nombre: 'Intervalos 4×4 (método noruego)', equipo: 'Cualquiera',
    tecnica: ['4 repeticiones de 4 min a 85-95% FCmáx (RPE 8-9).', '3 min de recuperación activa suave entre cada una.', 'Uno de los métodos más estudiados para subir el VO₂máx.'] },
  { id: 'aer-piramide', nombre: 'Intervalos en pirámide 1-2-3-2-1 (minutos)', equipo: 'Cualquiera',
    tecnica: ['Trabajo fuerte de 1, 2, 3, 2 y 1 min (RPE 8).', 'Pausa igual a la mitad del trabajo anterior.', 'Variedad para no aburrirse.'] },
  { id: 'aer-hiit-30-30', nombre: 'HIIT 30/30 (repeticiones)', equipo: 'Cualquiera',
    tecnica: ['30 s rápido (RPE 8-9) + 30 s suave.', '10-20 repeticiones, en 1-2 bloques.', 'Mucho tiempo a alta intensidad con poca fatiga acumulada.'] },
  { id: 'aer-tabata', nombre: 'Tabata 20/10 ×8 (bloques)', equipo: 'Cualquiera',
    tecnica: ['8 rondas de 20 s a máxima intensidad + 10 s de descanso (4 min).', 'Original en bicicleta; también con burpees, saltos o remo.', 'Muy exigente: 1-3 bloques con 2-3 min entre ellos. No para principiantes.'] },
  { id: 'aer-sprints', nombre: 'Sprints repetidos · SIT 30 s (repeticiones)', equipo: 'Cualquiera',
    tecnica: ['4-8 esfuerzos de 30 s al máximo (RPE 10).', '3-4 min de recuperación muy suave entre cada uno.', 'Poco tiempo total, gran estímulo. Calentamiento completo antes.'] },
  { id: 'aer-circuito', nombre: 'Circuito aeróbico 40/20 (rondas)', equipo: 'Peso corporal',
    primarios: ['Cuádriceps', 'Core'], secundarios: ['Pectoral', 'Glúteo mayor', 'Deltoide anterior'],
    tecnica: ['5-8 ejercicios seguidos (ej.: jumping jacks, sentadilla, escaladores, flexiones, skipping).', '40 s de trabajo + 20 s para cambiar de estación.', '3-4 rondas con 1-2 min entre rondas. Ideal en casa.'] },
]);
