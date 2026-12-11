// Glosario: explica en palabras simples los términos técnicos que aparecen en los nombres
// de ejercicios y métodos (HIIT, Tabata, Fartlek…), para quien no los conoce.
// Para agregar uno: suma un objeto con el término, cómo reconocerlo en el texto (patron) y la explicación.

export type Termino = { termino: string; patron: RegExp; simple: string };

export const GLOSARIO: Termino[] = [
  { termino: 'HIIT', patron: /\bHIIT\b/i,
    simple: 'Entrenamiento por intervalos de alta intensidad: ratos cortos de esfuerzo muy fuerte, alternados con ratos suaves para recuperar.' },
  { termino: 'Tabata', patron: /\bTabata\b/i,
    simple: 'Un tipo de HIIT muy exigente: 20 segundos a tope y 10 de descanso, 8 veces seguidas (4 minutos en total).' },
  { termino: 'SIT', patron: /\bSIT\b/,
    simple: 'Sprints a máxima velocidad: esfuerzos de unos 30 segundos al 100 %, con descansos largos entre cada uno.' },
  { termino: 'Sprint', patron: /\bsprints?\b/i,
    simple: 'Correr (o pedalear, remar…) lo más rápido que puedas durante poco tiempo.' },
  { termino: 'Intervalos', patron: /\bintervalos?\b/i,
    simple: 'Alternar tramos de esfuerzo fuerte con tramos suaves para recuperar.' },
  { termino: '4×4 (método noruego)', patron: /4×4/,
    simple: '4 tramos de 4 minutos a ritmo duro, con 3 minutos suaves entre cada uno.' },
  { termino: 'Fartlek', patron: /\bFartlek\b/i,
    simple: 'Palabra sueca que significa "juego de velocidad": cambiar de ritmo libremente (rápido, suave, rápido…) sin detenerse.' },
  { termino: 'Zona 2', patron: /\bzona 2\b/i,
    simple: 'Ritmo cómodo y constante en el que todavía puedes conversar. Construye resistencia sin cansarte demasiado.' },
  { termino: 'Tempo / umbral', patron: /\b(tempo|umbral)\b/i,
    simple: 'Ritmo "cómodamente duro": aguantas un buen rato, pero solo puedes decir frases cortas.' },
  { termino: 'Continuo', patron: /\bcontinuo\b/i,
    simple: 'Sin pausas: todo el tiempo moviéndote, a un ritmo parejo.' },
  { termino: 'Circuito', patron: /\bcircuito\b/i,
    simple: 'Varios ejercicios seguidos, uno tras otro, con poco descanso entre ellos. Al terminar todos se completa una ronda.' },
  { termino: 'Pirámide', patron: /\bpirámide\b/i,
    simple: 'Los tramos de esfuerzo se alargan y luego se acortan (ej.: 1, 2, 3, 2 y 1 minuto).' },
  { termino: 'Pliometría', patron: /\b(CMJ|drop jump|pliométric[oa])\b/i,
    simple: 'Saltos y lanzamientos explosivos: el músculo se estira y enseguida se contrae rápido para ganar potencia.' },
  { termino: '30/30, 20/10, 40/20', patron: /\b(?!90\/90)\d{2}\/\d{2}\b/,
    simple: 'Los números son segundos: el primero es el tiempo de esfuerzo y el segundo el de pausa. Ej.: 30/30 = 30 s fuerte y 30 s suave.' },
];

/** Términos del glosario que aparecen en un texto (por ejemplo, el nombre de un ejercicio). */
export function terminosEn(texto: string | undefined): Termino[] {
  if (!texto) return [];
  return GLOSARIO.filter((t) => t.patron.test(texto));
}
