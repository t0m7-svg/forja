// Frases motivacionales para el saludo de INICIO.
// Cada vez que se abre la app se elige una al azar (y no se repite la de la vez anterior).
// Son citas breves y conocidas, traducidas al español, con su autor.
// Para agregar una: suma una línea { texto: '...', autor: '...' } a la lista.

export type Frase = { texto: string; autor: string };

export const FRASES: Frase[] = [
  { texto: 'Mente sana en cuerpo sano.', autor: 'Juvenal' },
  { texto: 'La gota horada la piedra, no por su fuerza, sino por su constancia.', autor: 'Ovidio' },
  { texto: 'El viaje de mil millas comienza con un solo paso.', autor: 'Lao Tse' },
  { texto: 'No importa lo lento que vayas, mientras no te detengas.', autor: 'Confucio' },
  { texto: 'Es una pena envejecer sin ver la belleza y la fuerza de las que tu cuerpo es capaz.', autor: 'Sócrates' },
  { texto: 'Dame un punto de apoyo y moveré el mundo.', autor: 'Arquímedes' },
  { texto: 'Somos lo que hacemos repetidamente. La excelencia, entonces, no es un acto, sino un hábito.', autor: 'Will Durant' },
  { texto: 'Lo que no me mata me hace más fuerte.', autor: 'Friedrich Nietzsche' },
  { texto: 'La fuerza no viene de la capacidad física, sino de una voluntad indomable.', autor: 'Mahatma Gandhi' },
  { texto: 'Sé paciente con todos, pero sobre todo contigo mismo.', autor: 'San Francisco de Sales' },
  { texto: 'Haz lo que puedas, con lo que tengas, donde estés.', autor: 'Theodore Roosevelt' },
  { texto: 'Si oyes una voz dentro de ti que dice "no puedes pintar", pinta, y esa voz se callará.', autor: 'Vincent van Gogh' },
  { texto: 'Odié cada minuto de entrenamiento, pero me dije: no abandones. Sufre ahora y vive el resto de tu vida como un campeón.', autor: 'Muhammad Ali' },
  { texto: 'Los campeones no se hacen en los gimnasios. Se hacen de algo que llevan dentro: un deseo, un sueño, una visión.', autor: 'Muhammad Ali' },
  { texto: 'Fallas el 100 % de los tiros que no intentas.', autor: 'Wayne Gretzky' },
  { texto: 'He fallado una y otra vez en mi vida. Por eso tengo éxito.', autor: 'Michael Jordan' },
  { texto: 'Un campeón es alguien que se levanta cuando no puede.', autor: 'Jack Dempsey' },
  { texto: 'El ejercicio es el rey y la nutrición es la reina. Júntalos y tendrás un reino.', autor: 'Jack LaLanne' },
  { texto: 'La motivación es lo que te pone en marcha. El hábito es lo que te mantiene.', autor: 'Jim Ryun' },
  { texto: 'La disciplina es el puente entre las metas y los logros.', autor: 'Jim Rohn' },
  { texto: 'El éxito es la suma de pequeños esfuerzos repetidos día tras día.', autor: 'Robert Collier' },
  { texto: 'La perseverancia no es una carrera larga; son muchas carreras cortas, una tras otra.', autor: 'Walter Elliot' },
  { texto: 'No es la montaña lo que conquistamos, sino a nosotros mismos.', autor: 'Edmund Hillary' },
  { texto: 'Todo lo que siempre has querido está al otro lado del miedo.', autor: 'George Addair' },
  { texto: 'Nadie puede volver atrás y empezar de nuevo, pero cualquiera puede empezar hoy y crear un nuevo final.', autor: 'Maria Robinson' },
  { texto: 'Correr es la mayor metáfora de la vida: sacas de ella lo que pones en ella.', autor: 'Oprah Winfrey' },
  { texto: 'No he fracasado. He encontrado 10.000 formas que no funcionan.', autor: 'Thomas Edison' },
  { texto: 'Cae siete veces, levántate ocho.', autor: 'Proverbio japonés' },
  { texto: 'Caer está permitido. Levantarse es obligatorio.', autor: 'Proverbio ruso' },
  { texto: 'Cuanto más sudas en el entrenamiento, menos sangras en la batalla.', autor: 'Proverbio militar' },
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
