import type { Ejercicio, FaseRamp } from './tipos';

// ---------------------------------------------------------------------------
// Calentamiento con el sistema RAMP (Ian Jeffreys, "El Calentamiento", 2019):
//  R  · Raise (aumentar): 3-5 min de movimiento de baja intensidad que sube de a poco
//        (temperatura, flujo sanguíneo, activación nerviosa) usando patrones útiles: carrera, desplazamientos.
//  AM · Activar y Movilizar: 4-5 ejercicios de 8-12 reps que llevan las articulaciones por todo su rango
//        de forma activa (zancadas, sentadillas, plancha/"brace", una pierna). Activación = pocos ejercicios
//        específicos de hombro, cadera, tronco o pie solo si hay una deficiencia.
//        Los estiramientos estáticos largos se dejan para otra sesión, no para el calentamiento.
//  P  · Potenciar: 5-10 min de intensidad creciente hasta esfuerzos máximos, relacionados con la sesión
//        (saltos, aceleraciones, y en el gimnasio: series de aproximación).
// Los textos de técnica son resúmenes propios, no copias del libro.
// En los ejercicios por tiempo, anota los segundos en la columna REPS.
// ---------------------------------------------------------------------------

export const NOMBRE_FASE: Record<FaseRamp, string> = {
  Raise: 'R · Aumentar (Raise)',
  'Activación': 'A · Activar',
  'Movilización': 'M · Movilizar',
  'Potenciación': 'P · Potenciar',
};
export const TEXTO_FASE: Record<FaseRamp, string> = {
  Raise: 'Fase 1 del calentamiento RAMP: 3-5 min de movimiento suave que sube de a poco la temperatura y el pulso.',
  'Activación': 'Fase 2 (opcional): 1-3 ejercicios para "despertar" una zona débil (hombro, glúteo, tronco o pie).',
  'Movilización': 'Fase 2: 4-5 ejercicios de 8-12 reps que mueven las articulaciones por todo su rango de forma activa.',
  'Potenciación': 'Fase 3: 5-10 min de intensidad creciente hasta esfuerzos máximos, parecidos a lo que harás en la sesión.',
};

type Base = Omit<Ejercicio, 'grupo' | 'categorias' | 'descanso' | 'fase'> & { descanso?: number };
const fase = (f: FaseRamp, lista: Base[]): Ejercicio[] =>
  lista.map((e) => ({ ...e, grupo: 'Calentamiento', categorias: ['Calentamiento'], descanso: e.descanso ?? 0, fase: f }));

export const EJERCICIOS_CALENTAMIENTO: Ejercicio[] = [
  // ---------- R · Raise: subir temperatura con patrones de movimiento ----------
  ...fase('Raise', [
    { id: 'cal-trote', nombre: 'Trote suave (metros o segundos en reps)', equipo: 'Peso corporal', primarios: ['Cuádriceps', 'Gemelos'], secundarios: ['Isquiotibiales', 'Glúteo mayor'],
      tecnica: ['Empieza muy suave, como al 40% de esfuerzo.', 'Sube el ritmo poco a poco hasta un 60-70%.', 'Pisa bajo la cadera, tronco alto y brazos relajados.'] },
    { id: 'cal-skipping-bajo', nombre: 'Skipping bajo (ejercicio de tobillos)', equipo: 'Peso corporal', primarios: ['Gemelos'], secundarios: ['Flexores de cadera', 'Core'],
      tecnica: ['Pasos cortos y rápidos apoyando la parte delantera del pie.', 'Rodillas apenas suben; el trabajo es del tobillo.', 'Tronco alto, brazos acompañan.'] },
    { id: 'cal-skipping-a', nombre: 'Skipping A (rodillas arriba)', equipo: 'Peso corporal', primarios: ['Flexores de cadera'], secundarios: ['Gemelos', 'Core'],
      tecnica: ['Sube una rodilla hasta la altura de la cadera con el pie flexionado (punta arriba).', 'Baja el pie "golpeando" el suelo bajo la cadera.', 'Brazo contrario a la pierna, ritmo controlado al principio.'] },
    { id: 'cal-talones-gluteos', nombre: 'Talones a los glúteos', equipo: 'Peso corporal', primarios: ['Isquiotibiales'], secundarios: ['Gemelos', 'Flexores de cadera'],
      tecnica: ['Lleva el talón hacia el glúteo de forma rápida y suave.', 'Muslo casi vertical, avanza despacio.'] },
    { id: 'cal-shuffle', nombre: 'Desplazamiento lateral (shuffle)', equipo: 'Peso corporal', primarios: ['Glúteo medio', 'Aductores'], secundarios: ['Cuádriceps', 'Gemelos'],
      tecnica: ['Posición atlética: rodillas un poco flexionadas, cadera atrás.', 'Pasos laterales sin juntar ni cruzar los pies.', 'Cambia de lado en cada pasada.'] },
    { id: 'cal-carioca', nombre: 'Carioca (pasos cruzados)', equipo: 'Peso corporal', primarios: ['Oblicuos', 'Aductores'], secundarios: ['Glúteo medio', 'Flexores de cadera'],
      tecnica: ['Avanza de lado cruzando un pie por delante y luego por detrás.', 'La cadera gira, los hombros miran al frente.', 'Empieza lento y acelera cuando salga fluido.'] },
    { id: 'cal-atras', nombre: 'Correr hacia atrás', equipo: 'Peso corporal', primarios: ['Cuádriceps'], secundarios: ['Gemelos', 'Isquiotibiales'],
      tecnica: ['Peso en la parte delantera del pie, tronco un poco adelante.', 'Pasos cortos; mira por encima del hombro si hay obstáculos.'] },
    { id: 'cal-maquina', nombre: 'Bici, remo o elíptica suave (segundos en reps)', equipo: 'Máquina', primarios: ['Cuádriceps'], secundarios: ['Glúteo mayor', 'Dorsal ancho'],
      tecnica: ['Si no hay espacio para desplazarte, 3-5 min en máquina.', 'Empieza muy fácil y sube la intensidad cada minuto.', 'Después sigue con ejercicios de movilización, no te quedes solo en la máquina.'] },
  ]),

  // ---------- A · Activación: solo si hay una debilidad concreta (máx. 3 ejercicios) ----------
  ...fase('Activación', [
    { id: 'cal-rot-externa', nombre: 'Rotación externa de hombro con banda', equipo: 'Banda elástica', primarios: ['Deltoide posterior'], secundarios: ['Romboides'],
      tecnica: ['Codo pegado al costado y doblado en 90°.', 'Lleva la mano hacia afuera girando solo desde el hombro.', 'Sin girar el tronco; banda ligera.'] },
    { id: 'cal-rot-interna', nombre: 'Rotación interna de hombro con banda', equipo: 'Banda elástica', primarios: ['Pectoral'], secundarios: ['Deltoide anterior'],
      tecnica: ['Codo pegado al costado y doblado en 90°.', 'Lleva la mano hacia el ombligo girando desde el hombro.', 'Movimiento lento y aislado.'] },
    { id: 'cal-ytl', nombre: 'Y-T-L inclinado', equipo: 'Peso corporal', primarios: ['Trapecio', 'Romboides'], secundarios: ['Deltoide posterior', 'Erectores espinales'],
      tecnica: ['Inclina el tronco unos 45° con la espalda recta.', 'Junta las escápulas y sube los brazos formando una Y, luego una T y luego una L (codos a 90°, rotando hacia afuera).', 'Pulgares hacia arriba, lento y controlado.'] },
    { id: 'cal-pie-corto', nombre: 'Pie corto (arco del pie)', equipo: 'Peso corporal', primarios: ['Gemelos'], secundarios: [],
      tecnica: ['De pie o sentado, acerca la base de los dedos al talón levantando el arco.', 'Sin doblar los dedos. Mantén 3-5 s y suelta.'] },
    { id: 'cal-elevacion-prona', nombre: 'Elevación de pierna boca abajo', equipo: 'Peso corporal', primarios: ['Glúteo mayor'], secundarios: ['Isquiotibiales', 'Erectores espinales'],
      tecnica: ['Boca abajo, aprieta el glúteo y sube la pierna estirada unos centímetros.', 'La pelvis no se despega del suelo ni arqueas la zona lumbar.'] },
    { id: 'cal-puente-una', nombre: 'Puente de glúteo a una pierna', equipo: 'Peso corporal', primarios: ['Glúteo mayor'], secundarios: ['Isquiotibiales', 'Core'],
      tecnica: ['Una pierna apoyada, la otra estirada o con la rodilla al pecho.', 'Empuja con el talón hasta alinear rodilla, cadera y hombro.', 'La pelvis no se cae hacia el lado libre.'] },
    { id: 'cal-minibanda-lateral', nombre: 'Marcha lateral con minibanda', equipo: 'Minibanda', primarios: ['Glúteo medio'], secundarios: ['Glúteo mayor'],
      tecnica: ['Banda sobre las rodillas o tobillos, media sentadilla.', 'Pasos laterales cortos manteniendo tensión en la banda.', 'Rodillas hacia afuera, tronco quieto.'] },
    { id: 'cal-minibanda-adelante', nombre: 'Marcha adelante con minibanda', equipo: 'Minibanda', primarios: ['Glúteo medio'], secundarios: ['Glúteo mayor', 'Cuádriceps'],
      tecnica: ['Media sentadilla con la banda en las rodillas.', 'Avanza en diagonal sin dejar que las rodillas se junten.'] },
    { id: 'cal-plancha-brazo-pierna', nombre: 'Plancha con elevación de brazo y pierna', equipo: 'Peso corporal', primarios: ['Core'], secundarios: ['Glúteo mayor', 'Deltoide anterior'],
      tecnica: ['Plancha sobre antebrazos o manos, cuerpo recto.', 'Levanta un brazo y la pierna contraria sin girar la cadera.', 'Mantén 2-3 s y cambia.'] },
  ]),

  // ---------- M · Movilización: patrones completos y activos (8-12 reps) ----------
  ...fase('Movilización', [
    { id: 'cal-zancada-rot', nombre: 'Zancada atrás con brazos arriba y rotación', equipo: 'Peso corporal', primarios: ['Cuádriceps', 'Flexores de cadera'], secundarios: ['Glúteo mayor', 'Oblicuos'],
      tecnica: ['Da un paso largo atrás y baja con control.', 'Sube los brazos por encima de la cabeza y gira el tronco hacia la pierna de adelante.', 'Vuelve a la posición inicial y cambia de pierna.'] },
    { id: 'cal-zancada-codo', nombre: 'Zancada con codo al empeine', equipo: 'Peso corporal', primarios: ['Flexores de cadera', 'Aductores'], secundarios: ['Glúteo mayor', 'Isquiotibiales'],
      tecnica: ['Zancada larga adelante; apoya la mano contraria en el suelo.', 'Lleva el codo del lado de la pierna adelantada hacia el empeine.', 'Luego abre ese brazo hacia el techo girando el tronco.'] },
    { id: 'cal-zancada-lateral', nombre: 'Zancada lateral', equipo: 'Peso corporal', primarios: ['Aductores', 'Glúteo mayor'], secundarios: ['Cuádriceps'],
      tecnica: ['Paso largo hacia el lado, cadera atrás.', 'La pierna estirada siente el estiramiento en el aductor.', 'Talones apoyados, pecho arriba.'] },
    { id: 'cal-zancada-patinador', nombre: 'Zancada de patinador', equipo: 'Peso corporal', primarios: ['Glúteo medio', 'Cuádriceps'], secundarios: ['Aductores'],
      tecnica: ['Paso hacia atrás en diagonal, cruzando detrás de la pierna de apoyo.', 'Rodilla de adelante alineada con el pie.'] },
    { id: 'cal-balanceo-talones', nombre: 'Balanceo de talones a dedos', equipo: 'Peso corporal', primarios: ['Gemelos'], secundarios: ['Cuádriceps', 'Glúteo mayor'],
      tecnica: ['Baja a una sentadilla mientras te balanceas sobre los talones.', 'Al subir, pasa el peso a la punta de los pies y estira el cuerpo con los brazos arriba.'] },
    { id: 'cal-sentadilla-brazos', nombre: 'Sentadilla con brazos por encima de la cabeza', equipo: 'Peso corporal', primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Erectores espinales', 'Deltoide anterior'],
      tecnica: ['Sentadilla profunda manteniendo los talones apoyados.', 'Al subir, estira los brazos por encima de la cabeza.', 'Pecho arriba durante todo el rango.'] },
    { id: 'cal-sentadilla-puntas', nombre: 'Sentadilla agarrando las puntas y extender', equipo: 'Peso corporal', primarios: ['Isquiotibiales', 'Aductores'], secundarios: ['Cuádriceps', 'Erectores espinales'],
      tecnica: ['Inclínate y agarra la punta de los pies.', 'Baja la cadera a una sentadilla con el pecho arriba.', 'Sin soltar, sube la cadera hasta estirar las piernas.'] },
    { id: 'cal-sentadilla-lateral', nombre: 'Sentadilla con desplazamiento lateral', equipo: 'Peso corporal', primarios: ['Aductores', 'Glúteo medio'], secundarios: ['Cuádriceps'],
      tecnica: ['Desde sentadilla baja, pasa el peso de una pierna a otra.', 'Mantén la cadera baja y el pecho arriba.'] },
    { id: 'cal-oruga', nombre: 'Oruga (inchworm)', equipo: 'Peso corporal', primarios: ['Isquiotibiales', 'Core'], secundarios: ['Deltoide anterior', 'Pectoral'],
      tecnica: ['De pie, apoya las manos en el suelo con las piernas lo más estiradas posible.', 'Camina con las manos hasta una plancha.', 'Camina con los pies hacia las manos y vuelve a empezar.'] },
    { id: 'cal-spiderman', nombre: 'Spiderman (plancha con pie a la mano)', equipo: 'Peso corporal', primarios: ['Flexores de cadera', 'Aductores'], secundarios: ['Core', 'Oblicuos'],
      tecnica: ['Desde plancha alta, lleva un pie junto a la mano del mismo lado.', 'Baja la cadera y, si puedes, gira el tronco subiendo ese brazo.'] },
    { id: 'cal-escalador', nombre: 'Escalador lento', equipo: 'Peso corporal', primarios: ['Core', 'Flexores de cadera'], secundarios: ['Deltoide anterior'],
      tecnica: ['Plancha alta con hombros sobre las manos.', 'Lleva una rodilla al pecho de forma controlada, alterna.'] },
    { id: 'cal-paso-oso', nombre: 'Paso de oso', equipo: 'Peso corporal', primarios: ['Core', 'Deltoide anterior'], secundarios: ['Cuádriceps', 'Tríceps'],
      tecnica: ['En cuatro apoyos con las rodillas suspendidas a pocos cm del suelo.', 'Avanza mano y pie contrarios a la vez, espalda plana.'] },
    { id: 'cal-pantorrillas-hombros', nombre: 'Caminar en puntas con rotación de hombros', equipo: 'Peso corporal', primarios: ['Gemelos'], secundarios: ['Deltoide lateral', 'Trapecio'],
      tecnica: ['Camina subiendo a la punta de los pies en cada paso.', 'Haz círculos amplios con los brazos, adelante y atrás.'] },
    { id: 'cal-rodilla-pecho', nombre: 'Rodilla al pecho caminando', equipo: 'Peso corporal', primarios: ['Glúteo mayor', 'Flexores de cadera'], secundarios: ['Gemelos'],
      tecnica: ['Abraza una rodilla hacia el pecho mientras subes a la punta del otro pie.', 'Suelta, da un paso y cambia de pierna.'] },
    { id: 'cal-pmr-una-pierna', nombre: 'Peso muerto rumano a una pierna sin peso', equipo: 'Peso corporal', primarios: ['Isquiotibiales', 'Glúteo mayor'], secundarios: ['Erectores espinales', 'Glúteo medio'],
      tecnica: ['Apoya en una pierna con la rodilla apenas flexionada.', 'Inclina el tronco y estira la otra pierna atrás formando una "T".', 'Cadera nivelada, espalda recta.'] },
  ]),

  // ---------- P · Potenciación: intensidad creciente hasta esfuerzos máximos ----------
  ...fase('Potenciación', [
    { id: 'cal-aproximacion', nombre: 'Series de aproximación (ej. 50%×5, 70%×3, 85%×1)', equipo: 'Barra', primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Core'],
      descanso: 60, tecnica: ['Antes del primer ejercicio pesado del día, hazlo con cargas crecientes.', 'Por ejemplo 50% × 5, 70% × 3, 85% × 1 del peso de trabajo.', 'Pocas reps: preparan sin cansar. Anota el kg de cada serie.'] },
    { id: 'cal-pogo', nombre: 'Saltos en el sitio (pogo)', equipo: 'Peso corporal', primarios: ['Gemelos'], secundarios: ['Cuádriceps'],
      tecnica: ['Saltos cortos y rápidos rebotando con los tobillos.', 'Piernas casi rectas, mínimo tiempo en el suelo.'] },
    { id: 'cal-salto-clavar', nombre: 'Saltar y clavar (aterrizaje)', equipo: 'Peso corporal', primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Gemelos', 'Core'],
      descanso: 20, tecnica: ['Salto vertical o de longitud con los dos pies.', 'Aterriza suave y quédate quieto 2 s ("clavado"), rodillas alineadas.', 'Calidad antes que altura.'] },
    { id: 'cal-salto-cajon', nombre: 'Salto al cajón', equipo: 'Cajón', primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Gemelos'],
      descanso: 30, tecnica: ['Impulso con brazos y salta subiendo al cajón.', 'Aterriza suave en media sentadilla.', 'Baja caminando, no saltando hacia atrás.'] },
    { id: 'cal-bound-lateral', nombre: 'Salto lateral a una pierna (bound)', equipo: 'Peso corporal', primarios: ['Glúteo medio', 'Cuádriceps'], secundarios: ['Aductores', 'Gemelos'],
      descanso: 20, tecnica: ['Salta de una pierna a la otra hacia el lado.', 'Aterriza estable un segundo antes del siguiente salto.'] },
    { id: 'cal-lanzamiento', nombre: 'Lanzamiento de balón medicinal', equipo: 'Balón medicinal', primarios: ['Pectoral', 'Core'], secundarios: ['Tríceps', 'Deltoide anterior'],
      descanso: 20, tecnica: ['Lanzamiento de pecho, por encima de la cabeza o rotacional contra una pared.', 'Máxima velocidad en cada lanzamiento.'] },
    { id: 'cal-aceleracion', nombre: 'Aceleraciones progresivas (metros en reps)', equipo: 'Peso corporal', primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Isquiotibiales', 'Gemelos'],
      descanso: 45, tecnica: ['Carreras de 10-30 m, cada una más rápida que la anterior.', 'La última, casi al máximo.', 'Cuerpo inclinado adelante al salir, brazos potentes.'] },
    { id: 'cal-pared-a', nombre: 'Ejercicio de pared (técnica de aceleración)', equipo: 'Peso corporal', primarios: ['Flexores de cadera', 'Glúteo mayor'], secundarios: ['Core', 'Gemelos'],
      tecnica: ['Manos en la pared, cuerpo inclinado en línea recta.', 'Sube una rodilla y cambia de pierna rápido (1 o 3 cambios).', 'Pie bajo la cadera, tobillo firme.'] },
  ]),
];

// ---------- Calentamientos RAMP listos para agregar al entrenamiento ----------
export const CALENTAMIENTOS: { id: string; nombre: string; texto: string; ejercicios: { ejercicioId: string; series: number; reps: number }[] }[] = [
  {
    id: 'inferior',
    nombre: 'Tren inferior (sentadilla, peso muerto)',
    texto: '≈ 12 min: trote y desplazamientos, movilidad de cadera y tobillo, saltos y series de aproximación.',
    ejercicios: [
      { ejercicioId: 'cal-trote', series: 1, reps: 120 },
      { ejercicioId: 'cal-skipping-a', series: 1, reps: 20 },
      { ejercicioId: 'cal-shuffle', series: 1, reps: 20 },
      { ejercicioId: 'cal-minibanda-lateral', series: 1, reps: 10 },
      { ejercicioId: 'cal-balanceo-talones', series: 1, reps: 8 },
      { ejercicioId: 'cal-zancada-codo', series: 1, reps: 8 },
      { ejercicioId: 'cal-pmr-una-pierna', series: 1, reps: 8 },
      { ejercicioId: 'cal-sentadilla-brazos', series: 1, reps: 10 },
      { ejercicioId: 'cal-salto-clavar', series: 2, reps: 3 },
      { ejercicioId: 'cal-aproximacion', series: 3, reps: 5 },
    ],
  },
  {
    id: 'superior',
    nombre: 'Tren superior (press, remo, dominadas)',
    texto: '≈ 10 min: máquina suave, activación de hombro, oruga y lanzamientos.',
    ejercicios: [
      { ejercicioId: 'cal-maquina', series: 1, reps: 180 },
      { ejercicioId: 'cal-rot-externa', series: 1, reps: 12 },
      { ejercicioId: 'cal-ytl', series: 1, reps: 6 },
      { ejercicioId: 'cal-pantorrillas-hombros', series: 1, reps: 12 },
      { ejercicioId: 'cal-oruga', series: 1, reps: 6 },
      { ejercicioId: 'cal-spiderman', series: 1, reps: 8 },
      { ejercicioId: 'cal-lanzamiento', series: 2, reps: 5 },
      { ejercicioId: 'cal-aproximacion', series: 3, reps: 5 },
    ],
  },
  {
    id: 'potencia',
    nombre: 'Potencia / halterofilia / funcional',
    texto: '≈ 15 min: raise con skipping, movilidad completa y potenciación con saltos y aceleraciones.',
    ejercicios: [
      { ejercicioId: 'cal-skipping-bajo', series: 1, reps: 20 },
      { ejercicioId: 'cal-carioca', series: 1, reps: 20 },
      { ejercicioId: 'cal-talones-gluteos', series: 1, reps: 20 },
      { ejercicioId: 'cal-zancada-rot', series: 1, reps: 8 },
      { ejercicioId: 'cal-sentadilla-puntas', series: 1, reps: 6 },
      { ejercicioId: 'cal-paso-oso', series: 1, reps: 10 },
      { ejercicioId: 'cal-plancha-brazo-pierna', series: 1, reps: 8 },
      { ejercicioId: 'cal-pogo', series: 2, reps: 10 },
      { ejercicioId: 'cal-bound-lateral', series: 2, reps: 6 },
      { ejercicioId: 'cal-aproximacion', series: 3, reps: 3 },
    ],
  },
];
