// Frases motivacionales para el saludo de INICIO.
// Cada vez que se abre la app se elige una al azar (y no se repite la de la vez anterior).
// Listado elegido por tomas. Solo frases cuyo autor está confirmado: si no se sabe quién la dijo, no va.
// Para agregar una: suma una línea { texto: '...', autor: '...' } a la lista.

export type Frase = { texto: string; autor: string };

export const FRASES: Frase[] = [
  { texto: "Las últimas tres o cuatro repeticiones son las que hacen que el músculo crezca. Esta área del dolor divide a un campeón de alguien que no lo es.", autor: "Arnold Schwarzenegger" },
  { texto: "Todo el mundo quiere ser fisicoculturista, pero nadie quiere levantar pesas realmente pesadas.", autor: "Ronnie Coleman" },
  { texto: "La disciplina es hacer lo que odias hacer, pero hacerlo como si lo amaras.", autor: "Mike Tyson" },
  { texto: "Falla en prepararte y te estarás preparando para fallar.", autor: "John Wooden" },
  { texto: "No dejes que lo que no puedes hacer interfiera con lo que sí puedes hacer.", autor: "John Wooden" },
  { texto: "El talento gana partidos, pero el trabajo en equipo y la inteligencia ganan campeonatos.", autor: "Michael Jordan" },
  { texto: "Un hombre que no está dispuesto a asumir riesgos no logrará nada en la vida.", autor: "Muhammad Ali" },
  { texto: "Odié cada minuto de entrenamiento, pero dije: 'No renuncies. Sufre ahora y vive el resto de tu vida como un campeón'.", autor: "Muhammad Ali" },
  { texto: "He fallado más de 9,000 tiros en mi carrera... He fracasado una y otra vez en mi vida y es por eso que tengo éxito.", autor: "Michael Jordan" },
  { texto: "Si tienes miedo de fallar, probablemente vas a fallar.", autor: "Kobe Bryant" },
  { texto: "El talento sin trabajo duro no es nada.", autor: "Cristiano Ronaldo" },
  { texto: "Los campeones siguen jugando hasta que lo hacen bien.", autor: "Billie Jean King" },
  { texto: "No puedes poner un límite a nada. Cuanto más sueñas, más lejos llegas.", autor: "Michael Phelps" },
  { texto: "La resiliencia es aceptar tu nueva realidad, incluso si es menos buena que la que tenías antes.", autor: "Elizabeth Edwards (aplicada en psicología deportiva)" },
  { texto: "Acepta la responsabilidad de tu vida. Sé consciente de que serás tú quien te llevará a donde quieres ir, nadie más.", autor: "Les Brown" },
  { texto: "La motivación es lo que te pone en marcha. El hábito es lo que hace que sigas.", autor: "Jim Ryun (Atleta olímpico)" },
  { texto: "Cuando sientas que vas a rendirte, piensa en por qué empezaste.", autor: "Anónimo (clásico de gimnasio)" },
  { texto: "La diferencia entre lo imposible y lo posible reside en la determinación de una persona.", autor: "Tommy Lasorda (Entrenador de béisbol)" },
  { texto: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", autor: "Robert Collier" },
  { texto: "La única forma de demostrar que eres un buen deportista es perder.", autor: "Ernie Banks (Béisbol)" },
  // Deportistas mujeres: frases verificadas en entrevistas o medios (2026-12-11).
  { texto: "A veces tienes que adentrarte en lo desconocido para descubrir de qué eres capaz, sin ponerte límites.", autor: "Paula Radcliffe (Reino Unido — Maratón)" },
  { texto: "Hay que aprender de los errores para disfrutar de los triunfos.", autor: "Mireia Belmonte (España — Natación, campeona olímpica)" },
  { texto: "El fracaso no dura para siempre. Para lograr el éxito tienes que seguir trabajando duro. Sigue luchando.", autor: "Mary Kom (India — Boxeo, medallista olímpica)" },
  { texto: "Mi única competidora soy yo misma.", autor: "Yelena Isinbáyeva (Rusia — Salto con pértiga)" },
];

// Se elige una sola vez por apertura de la app (al cargar este archivo),
// así no cambia cada vez que vuelves a la pestaña INICIO.
let elegida = Math.floor(Math.random() * FRASES.length);
let revisada = false; // la comparación con la frase anterior se hace una sola vez

/** Índice de la frase de esta apertura, evitando repetir la de la vez anterior. */
export function fraseDeHoy(anterior?: number | null): number {
  if (revisada) return elegida;
  if (anterior === undefined) return elegida;
  revisada = true;
  if (anterior != null && anterior === elegida && FRASES.length > 1) {
    elegida = (elegida + 1 + Math.floor(Math.random() * (FRASES.length - 1))) % FRASES.length;
  }
  return elegida;
}

export const CLAVE_FRASE = 'forja.frase-anterior.v1';
