import type { Categoria, Ejercicio, Grupo, Musculo } from './tipos';

// ---------------------------------------------------------------------------
// Ejercicios elegidos de "1000 ejercicios de musculación" (A. Blanco, Paidotribo) que subió tomas (dic 2026).
// El libro no les pone nombre (solo dibujo, descripción y músculos), así que los nombres y los textos de técnica
// son propios. Se dejaron fuera los que usan plinto, espaldera o compañero, las variantes casi iguales
// y los que ya estaban en la app o en el listado (listado.ts).
// ---------------------------------------------------------------------------

type M = Musculo;
const C: Categoria[] = ['Casa'];
const GC: Categoria[] = ['Gimnasio', 'Casa'];
const CF: Categoria[] = ['Casa', 'Funcional'];
const GCF: Categoria[] = ['Gimnasio', 'Casa', 'Funcional'];
const GF: Categoria[] = ['Gimnasio', 'Funcional'];
const e = (id: string, nombre: string, grupo: Grupo, equipo: string, primarios: M[], secundarios: M[], tecnica: string[],
  descanso = 60, categorias: Categoria[] = GCF): Ejercicio => ({ id, nombre, grupo, equipo, primarios, secundarios, tecnica, descanso, categorias });

export const EJERCICIOS_LIBRO_1000: Ejercicio[] = [
  // ---------- Pecho y tríceps con peso corporal ----------
  e('flexiones-rodillas', 'Flexiones con rodillas apoyadas', 'Pecho', 'Peso corporal', ['Pectoral'], ['Tríceps', 'Deltoide anterior'],
    ['Manos en el suelo y rodillas apoyadas; cuerpo recto de rodillas a cabeza.', 'Baja el pecho hasta casi tocar el suelo.', 'Paso previo a las flexiones completas.'], 60, CF),
  e('flexiones-pared', 'Flexiones en la pared', 'Pecho', 'Peso corporal', ['Pectoral'], ['Tríceps'],
    ['De pie a un paso largo de la pared, manos a la altura de los hombros.', 'Acerca el pecho a la pared doblando los codos y empuja.', 'Mientras más lejos los pies, más difícil.'], 45, C),
  e('flexiones-abiertas', 'Flexiones con manos abiertas', 'Pecho', 'Peso corporal', ['Pectoral'], ['Deltoide anterior', 'Tríceps'],
    ['Manos bastante más separadas que los hombros.', 'Baja controlado; sentirás más el pecho y menos el tríceps.', 'No dejes caer la cadera.'], 75, CF),
  e('flexiones-una-pierna', 'Flexiones con una pierna elevada', 'Pecho', 'Peso corporal', ['Pectoral'], ['Core', 'Glúteo mayor', 'Tríceps'],
    ['Posición de flexión con un pie levantado del suelo.', 'Haz las flexiones sin que la cadera gire.', 'Cambia de pierna en la siguiente serie.'], 75, CF),
  e('flexiones-un-brazo', 'Flexiones a un brazo', 'Pecho', 'Peso corporal', ['Pectoral', 'Tríceps'], ['Core', 'Oblicuos'],
    ['Piernas bien abiertas para equilibrar, una mano en la espalda.', 'Baja lo que puedas sin girar el tronco.', 'Empieza con la mano sobre un banco (más fácil).'], 90, CF),
  e('flexiones-rotacion', 'Flexión con rotación (flexión en T)', 'Pecho', 'Peso corporal', ['Pectoral'], ['Oblicuos', 'Deltoide lateral', 'Tríceps'],
    ['Haz una flexión normal.', 'Arriba, gira el cuerpo de lado y lleva un brazo al techo.', 'Vuelve y alterna el lado en cada repetición.'], 60, CF),
  e('flexiones-paso-lateral', 'Flexiones con paso lateral de manos', 'Pecho', 'Peso corporal', ['Pectoral', 'Tríceps'], ['Deltoide anterior', 'Core'],
    ['En posición de flexión, mueve una mano y luego la otra hacia un lado.', 'Haz una flexión y vuelve caminando con las manos.', 'Cuerpo firme todo el tiempo.'], 60, CF),
  e('flexiones-hindues', 'Flexiones hindúes', 'Pecho', 'Peso corporal', ['Pectoral', 'Deltoide anterior'], ['Tríceps', 'Erectores espinales'],
    ['Empieza con la cadera alta como una "V" invertida.', 'Baja el pecho rozando el suelo y sigue hacia adelante y arriba, arqueando la espalda.', 'Vuelve a la "V" invertida.'], 60, CF),
  e('flexion-esfinge', 'Extensión de tríceps en el suelo (flexión esfinge)', 'Tríceps', 'Peso corporal', ['Tríceps'], ['Core'],
    ['Plancha apoyado en los antebrazos.', 'Empuja con las palmas hasta estirar los brazos, sin mover los codos de lugar.', 'Baja de nuevo a los antebrazos lento.'], 60, CF),
  e('plancha-arriba-abajo', 'Plancha con subida a manos', 'Abdomen', 'Peso corporal', ['Core', 'Tríceps'], ['Deltoide anterior', 'Pectoral'],
    ['Empieza en plancha sobre los antebrazos.', 'Sube una mano y luego la otra hasta quedar con los brazos estirados.', 'Baja de nuevo y alterna el brazo con que partes.'], 45, CF),
  e('mesa-invertida', 'Elevación de cadera en apoyo invertido (mesa)', 'Glúteos', 'Peso corporal', ['Glúteo mayor', 'Tríceps'], ['Erectores espinales', 'Deltoide posterior'],
    ['Sentado, manos en el suelo detrás de la espalda y rodillas dobladas.', 'Sube la cadera hasta que el tronco y los muslos queden rectos.', 'Aguanta un segundo y baja.'], 45, CF),
  e('plancha-invertida', 'Plancha invertida (segundos en reps)', 'Abdomen', 'Peso corporal', ['Glúteo mayor', 'Erectores espinales'], ['Tríceps', 'Isquiotibiales', 'Deltoide posterior'],
    ['Sentado con piernas estiradas y manos detrás.', 'Sube la cadera hasta quedar recto de talones a cabeza.', 'Aguanta los segundos que puedas.'], 45, CF),

  // ---------- Espalda ----------
  e('trepa-cuerda', 'Trepa de cuerda', 'Espalda', 'Cuerda', ['Dorsal ancho', 'Bíceps'], ['Antebrazos', 'Core'],
    ['Sube alternando las manos; al principio ayúdate con los pies.', 'Para más dificultad, sube solo con los brazos.', 'Baja controlado, mano a mano, sin deslizarte.'], 120, GF),
  e('pasamanos', 'Pasamanos (escalera horizontal) (segundos en reps)', 'Espalda', 'Peso corporal', ['Dorsal ancho', 'Antebrazos'], ['Bíceps', 'Core'],
    ['Cuélgate de la escalera horizontal.', 'Avanza alternando las manos de barrote en barrote.', 'Anota cuántos barrotes o metros haces.'], 90, ['Funcional']),
  e('caminata-cangrejo', 'Caminata de cangrejo (segundos en reps)', 'Cuerpo completo', 'Peso corporal', ['Tríceps', 'Glúteo mayor'], ['Deltoide posterior', 'Core'],
    ['Boca arriba, apoyado en manos y pies con la cadera levantada.', 'Camina hacia atrás y adelante sin bajar la cadera.', 'Anota metros o segundos.'], 60, CF),
  e('extension-tronco-suelo', 'Extensión de tronco boca abajo', 'Espalda', 'Peso corporal', ['Erectores espinales'], ['Glúteo mayor'],
    ['Boca abajo, manos detrás de la cabeza o en la espalda.', 'Despega el pecho del suelo sin levantar los pies.', 'Sube lento, sin tirones, y baja.'], 45, C),
  e('nadador', 'Nadador boca abajo', 'Espalda', 'Peso corporal', ['Erectores espinales', 'Deltoide posterior'], ['Glúteo mayor', 'Trapecio'],
    ['Boca abajo con brazos estirados al frente y el pecho algo despegado.', 'Sube y baja brazos y piernas alternados, como nadando.', 'Mantén la mirada al suelo.'], 45, C),

  // ---------- Hombros ----------
  e('pajaro-acostado-lado', 'Pájaro acostado de lado', 'Hombros', 'Mancuernas', ['Deltoide posterior'], ['Trapecio'],
    ['Acostado de lado, mancuerna en la mano de arriba, por delante del cuerpo.', 'Sube el brazo casi estirado hasta la vertical.', 'Baja lento. Peso liviano.'], 45, GC),
  e('circulos-mancuernas', 'Círculos de brazos con mancuernas', 'Hombros', 'Mancuernas', ['Deltoide lateral', 'Deltoide anterior'], ['Trapecio'],
    ['Brazos estirados a los lados con mancuernas muy livianas.', 'Haz círculos pequeños hacia adelante y luego hacia atrás.', 'Hombros abajo, lejos de las orejas.'], 45, GC),
  e('elevacion-frontal-arriba', 'Elevación frontal hasta arriba con barra', 'Hombros', 'Barra', ['Deltoide anterior'], ['Trapecio', 'Deltoide lateral'],
    ['Barra delante de los muslos, brazos estirados.', 'Súbela por delante hasta quedar sobre la cabeza.', 'Baja igual de lento; sin arquear la espalda.'], 60, ['Gimnasio']),
  e('bent-press', 'Press lateral a una mano (bent press)', 'Hombros', 'Kettlebell', ['Deltoide anterior', 'Oblicuos'], ['Tríceps', 'Core'],
    ['Peso en un hombro; inclínate hacia el lado contrario metiendo el cuerpo bajo el peso.', 'El brazo queda estirado mientras el cuerpo baja.', 'Ponte de pie con el brazo bloqueado. Técnico: empieza liviano.'], 90, GF),

  // ---------- Piernas ----------
  e('caminata-pato', 'Caminata en cuclillas (paso de pato) (segundos en reps)', 'Piernas', 'Peso corporal', ['Cuádriceps'], ['Glúteo mayor', 'Gemelos'],
    ['Baja a cuclillas con el tronco erguido.', 'Camina con pasos cortos sin levantarte.', 'Anota metros o segundos.'], 60, CF),
  e('wall-sit-una-pierna', 'Sentadilla isométrica en pared a una pierna (segundos en reps)', 'Piernas', 'Peso corporal', ['Cuádriceps'], ['Glúteo mayor'],
    ['Espalda en la pared, rodillas a 90°.', 'Estira una pierna al frente y aguanta con la otra.', 'Anota segundos por pierna.'], 60, CF),
  e('salto-rodillas', 'Salto desde rodillas', 'Piernas', 'Peso corporal', ['Cuádriceps', 'Glúteo mayor'], ['Core'],
    ['Arrodillado con las puntas de los pies apoyadas.', 'Balancea los brazos y salta hasta caer en cuclillas.', 'Si puedes, sigue el impulso y ponte de pie.'], 90, CF),
  e('salto-360', 'Salto con giro de 360°', 'Piernas', 'Peso corporal', ['Cuádriceps', 'Glúteo mayor'], ['Gemelos', 'Core'],
    ['Desde media sentadilla, salta y gira una vuelta completa en el aire.', 'Cae suave con las rodillas flexionadas.', 'Alterna el sentido del giro.'], 75, CF),
  e('salto-estrella', 'Salto estrella', 'Piernas', 'Peso corporal', ['Cuádriceps', 'Glúteo mayor'], ['Gemelos', 'Deltoide lateral'],
    ['Desde cuclillas, salta abriendo brazos y piernas en forma de estrella.', 'Junta todo antes de caer.', 'Aterriza suave y repite.'], 75, CF),
  e('levantarse-sin-manos', 'Levantarse del suelo sin manos', 'Piernas', 'Peso corporal', ['Cuádriceps'], ['Glúteo mayor', 'Core', 'Aductores'],
    ['Sentado en el suelo con las piernas cruzadas y brazos al frente.', 'Ponte de pie sin apoyar las manos.', 'Vuelve a sentarte igual, lento.'], 45, C),
  e('media-sentadilla', 'Media sentadilla con barra', 'Piernas', 'Barra', ['Cuádriceps'], ['Glúteo mayor'],
    ['Barra en la espalda como en la sentadilla.', 'Baja solo hasta que las rodillas queden a 90°.', 'Permite más peso, pero no reemplaza a la sentadilla completa.'], 150, ['Gimnasio']),
  e('salto-barra', 'Salto con barra (sentadilla con salto cargada)', 'Piernas', 'Barra', ['Cuádriceps', 'Glúteo mayor'], ['Gemelos'],
    ['Barra liviana en la espalda (10-30 % de tu sentadilla).', 'Baja a media sentadilla y salta lo más alto que puedas.', 'Cae suave con las rodillas flexionadas.'], 120, GF),

  // ---------- Abdomen ----------
  e('patadas-tijera', 'Patadas de tijera (flutter kicks)', 'Abdomen', 'Peso corporal', ['Recto abdominal', 'Flexores de cadera'], [],
    ['Boca arriba, piernas estiradas y algo despegadas del suelo.', 'Sube y baja las piernas alternadas con movimientos cortos.', 'Zona lumbar pegada al suelo.'], 45, CF),
  e('tijeras-cruzadas', 'Tijeras cruzadas', 'Abdomen', 'Peso corporal', ['Recto abdominal', 'Aductores'], ['Flexores de cadera'],
    ['Boca arriba, piernas estiradas y elevadas un poco.', 'Abre y cruza las piernas una sobre otra, alternando.', 'Sin despegar la zona lumbar.'], 45, CF),
  e('v-up', 'Abdominal en V (V-up)', 'Abdomen', 'Peso corporal', ['Recto abdominal'], ['Flexores de cadera'],
    ['Boca arriba, brazos estirados atrás.', 'Sube tronco y piernas a la vez hasta tocar los pies.', 'Baja controlado sin golpear el suelo.'], 60, CF),
  e('crunch-cruzado', 'Abdominal con giro (codo a rodilla)', 'Abdomen', 'Peso corporal', ['Oblicuos', 'Recto abdominal'], [],
    ['Boca arriba, rodillas dobladas y manos tras la cabeza.', 'Sube el tronco y lleva un codo hacia la rodilla contraria.', 'Baja y alterna el lado.'], 45, CF),
  e('limpiaparabrisas', 'Limpiaparabrisas', 'Abdomen', 'Peso corporal', ['Oblicuos'], ['Recto abdominal'],
    ['Boca arriba, brazos en cruz y piernas arriba.', 'Baja las piernas juntas hacia un lado sin tocar el suelo.', 'Vuelve al centro y ve al otro lado.'], 45, CF),
  e('rodillas-pecho-sentado', 'Encogimiento sentado (rodillas al pecho)', 'Abdomen', 'Peso corporal', ['Recto abdominal', 'Flexores de cadera'], [],
    ['Sentado, apoyado en las manos, pies despegados.', 'Estira las piernas adelante y vuelve a recogerlas al pecho.', 'El tronco se mueve poco.'], 45, CF),
  e('circulos-piernas', 'Círculos de piernas acostado', 'Abdomen', 'Peso corporal', ['Recto abdominal', 'Flexores de cadera'], ['Oblicuos'],
    ['Boca arriba con las piernas juntas y estiradas arriba.', 'Dibuja círculos amplios con los pies.', 'Haz la mitad hacia un lado y la mitad al otro.'], 45, CF),
  e('v-sit', 'Sostén en V (V-sit) (segundos en reps)', 'Abdomen', 'Peso corporal', ['Recto abdominal', 'Flexores de cadera'], ['Core'],
    ['Sentado, inclina el tronco atrás y sube las piernas estiradas.', 'Brazos al frente; el cuerpo forma una V.', 'Aguanta segundos.'], 45, CF),
  e('crunch-piernas-pared', 'Crunch con piernas en la pared', 'Abdomen', 'Peso corporal', ['Recto abdominal'], [],
    ['Boca arriba con las piernas estiradas apoyadas en la pared.', 'Sube el tronco intentando tocar los pies.', 'Baja lento.'], 45, C),
  e('flexion-lateral-barra', 'Flexión lateral con barra', 'Abdomen', 'Barra', ['Oblicuos'], ['Erectores espinales'],
    ['Barra liviana sobre los hombros, pies separados.', 'Inclínate hacia un lado sin girar el tronco.', 'Vuelve y alterna.'], 45, ['Gimnasio']),
  e('elevacion-lateral-tronco', 'Elevación lateral de tronco en el suelo', 'Abdomen', 'Peso corporal', ['Oblicuos'], [],
    ['Acostado de lado, piernas cruzadas y manos tras la cabeza.', 'Despega el tronco del suelo hacia el lado.', 'Haz todas y cambia de lado.'], 45, C),
  e('plancha-giro', 'Plancha con giro de brazo', 'Abdomen', 'Peso corporal', ['Oblicuos', 'Core'], ['Deltoide posterior'],
    ['Plancha con los brazos estirados.', 'Gira el cuerpo y lleva un brazo al techo.', 'Vuelve y alterna.'], 45, CF),

  // ---------- Balón medicinal ----------
  e('lanzamiento-sobre-cabeza', 'Lanzamiento por encima de la cabeza con balón', 'Cuerpo completo', 'Balón medicinal', ['Dorsal ancho', 'Recto abdominal'], ['Tríceps', 'Pectoral'],
    ['Frente a una pared, balón sobre la cabeza con brazos estirados.', 'Lánzalo con fuerza contra la pared, como un saque de banda.', 'Recíbelo y repite.'], 60, GF),
  e('lanzamiento-atras', 'Lanzamiento de balón hacia atrás', 'Cuerpo completo', 'Balón medicinal', ['Glúteo mayor', 'Erectores espinales'], ['Isquiotibiales', 'Deltoide anterior'],
    ['Balón entre las piernas, en media sentadilla.', 'Extiende la cadera de golpe y lánzalo hacia atrás por encima de la cabeza.', 'Hazlo en un espacio abierto.'], 75, GF),
  e('abdominal-lanzamiento', 'Abdominal con lanzamiento de balón medicinal', 'Abdomen', 'Balón medicinal', ['Recto abdominal'], ['Pectoral', 'Tríceps'],
    ['Boca arriba, rodillas dobladas, balón sobre la cabeza.', 'Sube el tronco y lanza el balón contra la pared o hacia arriba.', 'Recíbelo y baja controlado.'], 60, GF),
  e('ocho-balon', 'Ocho con balón entre las piernas', 'Cuerpo completo', 'Balón medicinal', ['Antebrazos', 'Core'], ['Erectores espinales'],
    ['Piernas separadas y algo dobladas.', 'Pasa el balón alrededor de las piernas dibujando un 8.', 'También sirve con kettlebell.'], 45, GCF),
];

