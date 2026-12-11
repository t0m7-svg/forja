// Frases motivacionales para el saludo de INICIO.
// Cada vez que se abre la app se elige una al azar (y no se repite la de la vez anterior).
// Listado elegido por tomas (frases de deportistas y entrenadores, con su autor).
// Para agregar una: suma una línea { texto: '...', autor: '...' } a la lista.

export type Frase = { texto: string; autor: string };

export const FRASES: Frase[] = [
  { texto: "Las últimas tres o cuatro repeticiones son las que hacen que el músculo crezca. Esta área del dolor divide a un campeón de alguien que no lo es.", autor: "Arnold Schwarzenegger" },
  { texto: "La fuerza no viene de ganar. Tus luchas desarrollan tus fortalezas. Cuando pasas por dificultades y decides no rendirte, eso es fuerza.", autor: "Arnold Schwarzenegger" },
  { texto: "Todo el mundo quiere ser fisicoculturista, pero nadie quiere levantar pesas realmente pesadas.", autor: "Ronnie Coleman" },
  { texto: "La disciplina es hacer lo que odias hacer, pero hacerlo como si lo amaras.", autor: "Mike Mentzer" },
  { texto: "No se trata de cuántas veces te derriban, sino de cuántas veces te levantas y sigues empujando.", autor: "Jay Cutler" },
  { texto: "El cuerpo logra lo que la mente cree.", autor: "Napoleon Hill (lema clásico del fisicoculturismo)" },
  { texto: "El dolor que sientes hoy será la fuerza que sentirás mañana.", autor: "Arnold Schwarzenegger" },
  { texto: "Los ganadores nunca se rinden y los que se rinden nunca ganan.", autor: "Vince Lombardi" },
  { texto: "Falla en prepararte y te estarás preparando para fallar.", autor: "John Wooden" },
  { texto: "No dejes que lo que no puedes hacer interfiera con lo que sí puedes hacer.", autor: "John Wooden" },
  { texto: "El talento gana partidos, pero el trabajo en equipo y la inteligencia ganan campeonatos.", autor: "Phil Jackson" },
  { texto: "Un hombre que no está dispuesto a asumir riesgos no logrará nada en la vida.", autor: "Muhammad Ali" },
  { texto: "Odié cada minuto de entrenamiento, pero dije: 'No renuncies. Sufre ahora y vive el resto de tu vida como un campeón'.", autor: "Muhammad Ali" },
  { texto: "No cuentes los días, haz que los días cuenten.", autor: "Muhammad Ali" },
  { texto: "He fallado más de 9,000 tiros en mi carrera... He fracasado una y otra vez en mi vida y es por eso que tengo éxito.", autor: "Michael Jordan" },
  { texto: "Algunas personas quieren que algo ocurra, otras sueñan con que pasará, otras hacen que suceda.", autor: "Michael Jordan" },
  { texto: "Los momentos más importantes son aquellos que te hacen pensar que no puedes seguir, pero aun así das un paso más.", autor: "Kobe Bryant" },
  { texto: "Si tienes miedo de fallar, probablemente vas a fallar.", autor: "Kobe Bryant" },
  { texto: "El talento sin trabajo duro no es nada.", autor: "Cristiano Ronaldo" },
  { texto: "Tienes que luchar para alcanzar tu sueño. Tienes que sacrificarte y trabajar duro para ello.", autor: "Lionel Messi" },
  { texto: "Los campeones siguen jugando hasta que lo hacen bien.", autor: "Billie Jean King" },
  { texto: "No puedes poner un límite a nada. Cuanto más sueñas, más lejos llegas.", autor: "Michael Phelps" },
  { texto: "La resiliencia es aceptar tu nueva realidad, incluso si es menos buena que la que tenías antes.", autor: "Elizabeth Edwards (aplicada en psicología deportiva)" },
  { texto: "Acepta la responsabilidad de tu vida. Sé consciente de que serás tú quien te llevará a donde quieres ir, nadie más.", autor: "Les Brown" },
  { texto: "No importa lo despacio que vayas, siempre y cuando no te detengas.", autor: "Confucio" },
  { texto: "La motivación es lo que te pone en marcha. El hábito es lo que hace que sigas.", autor: "Jim Ryun (Atleta olímpico)" },
  { texto: "El éxito no es definitivo, el fracaso no es fatal: lo que cuenta es el valor para continuar.", autor: "Winston Churchill" },
  { texto: "Cuando sientas que vas a rendirte, piensa en por qué empezaste.", autor: "Anónimo (clásico de gimnasio)" },
  { texto: "No se puede poner un límite a la cantidad de mejora que puedes lograr.", autor: "Usain Bolt" },
  { texto: "Trabaja en silencio, deja que tu éxito haga todo el ruido.", autor: "Frank Ocean (popularizado en el deporte)" },
  { texto: "La diferencia entre lo imposible y lo posible reside en la determinación de una persona.", autor: "Tommy Lasorda (Entrenador de béisbol)" },
  { texto: "No le pidas a tus jugadores que hagan algo que tú no estás dispuesto a hacer o enseñarles cómo hacerlo.", autor: "Marcelo Bielsa" },
  { texto: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", autor: "Robert Collier" },
  { texto: "El carácter se revela en la adversidad, no en la comodidad.", autor: "Greg Popovich (Entrenador de baloncesto)" },
  { texto: "La única forma de demostrar que eres un buen deportista es perder.", autor: "Ernie Banks (Béisbol)" },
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
