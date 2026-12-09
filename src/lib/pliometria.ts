import type { Ejercicio } from './tipos';

// ---------------------------------------------------------------------------
// Pliometría: saltos y lanzamientos que usan el ciclo estiramiento-acortamiento
// (el músculo se estira rápido y se contrae enseguida) para mejorar la potencia.
// Pautas (Chu; NSCA):
//  · Calidad antes que cantidad: cada repetición explosiva, con descanso completo (60-120 s).
//  · Se cuentan "contactos" (cada vez que el pie toca el suelo). Principiante ~80-100 por sesión,
//    intermedio ~100-120, avanzado ~120-140. Anota los contactos en REPS.
//  · Progresión: primero aterrizar bien (saltar y clavar), luego saltos simples, después repetidos,
//    a una pierna y por último saltos en profundidad.
//  · Hazlos al inicio de la sesión, después del calentamiento, sin fatiga.
// ---------------------------------------------------------------------------

type Base = Omit<Ejercicio, 'categorias' | 'descanso'> & { descanso?: number };
const plio = (l: Base[]): Ejercicio[] => l.map((e) => ({ ...e, categorias: ['Pliometría'], descanso: e.descanso ?? 90 }));

export const EJERCICIOS_PLIOMETRIA: Ejercicio[] = plio([
  // ---------- Tren inferior: saltos simples (nivel bajo) ----------
  { id: 'plio-salto-sentadilla', nombre: 'Salto desde sentadilla (squat jump)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Gemelos', 'Core'],
    tecnica: ['Baja a media sentadilla y quédate quieto 2 s (sin rebote).', 'Salta lo más alto posible extendiendo cadera, rodillas y tobillos.', 'Aterriza suave en la misma posición, rodillas alineadas con los pies.'] },
  { id: 'plio-cmj', nombre: 'Salto con contramovimiento (CMJ)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Gemelos', 'Isquiotibiales'],
    tecnica: ['De pie, baja rápido a un cuarto de sentadilla balanceando los brazos atrás.', 'Sin pausa, salta lo más alto posible lanzando los brazos arriba.', 'Aterriza amortiguando y reinicia cada salto.'] },
  { id: 'plio-salto-largo', nombre: 'Salto de longitud a pies juntos', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Glúteo mayor', 'Cuádriceps'], secundarios: ['Isquiotibiales', 'Gemelos'],
    tecnica: ['Balancea los brazos y salta lo más lejos posible hacia adelante.', 'Lleva las rodillas al frente en el aire.', 'Aterriza "clavado" 2 s y vuelve caminando.'] },
  { id: 'plio-tuck-jump', nombre: 'Salto con rodillas al pecho (tuck jump)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Cuádriceps', 'Flexores de cadera'], secundarios: ['Gemelos', 'Core'],
    tecnica: ['Salta vertical y lleva las rodillas hacia el pecho.', 'Aterriza sobre la parte delantera del pie y vuelve a saltar enseguida.', 'Si las rodillas se van hacia adentro, vuelve al salto simple.'] },
  // ---------- Saltos repetidos y a una pierna (nivel medio) ----------
  { id: 'plio-vallas', nombre: 'Saltos sobre vallas o conos', grupo: 'Piernas', equipo: 'Vallas',
    primarios: ['Cuádriceps', 'Gemelos'], secundarios: ['Glúteo mayor', 'Flexores de cadera'],
    tecnica: ['5-6 vallas bajas separadas ~1 m.', 'Salta una tras otra con el menor tiempo posible en el suelo.', 'Brazos activos, tronco alto.'] },
  { id: 'plio-split-jump', nombre: 'Zancada con salto (split jump)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Cuádriceps', 'Glúteo mayor'], secundarios: ['Isquiotibiales', 'Flexores de cadera'],
    tecnica: ['Desde una zancada, salta y cambia las piernas en el aire.', 'Aterriza otra vez en zancada con la rodilla de adelante sobre el pie.', 'Cuenta cada aterrizaje como un contacto.'] },
  { id: 'plio-skater', nombre: 'Salto lateral de patinador (skater)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Glúteo medio', 'Cuádriceps'], secundarios: ['Aductores', 'Gemelos'],
    tecnica: ['Salta hacia el lado desde una pierna y cae sobre la otra.', 'Amortigua y estabiliza 1 s antes del siguiente salto.', 'Busca distancia sin perder el control de la rodilla.'] },
  { id: 'plio-hop', nombre: 'Saltos a una pierna (hops)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Cuádriceps', 'Gemelos'], secundarios: ['Glúteo medio', 'Glúteo mayor'],
    tecnica: ['Saltos cortos hacia adelante con una sola pierna.', 'Rodilla estable, sin que se vaya hacia adentro.', 'Haz las mismas reps con cada pierna.'] },
  { id: 'plio-bounds', nombre: 'Multisaltos alternos (bounding)', grupo: 'Piernas', equipo: 'Peso corporal',
    primarios: ['Glúteo mayor', 'Flexores de cadera'], secundarios: ['Cuádriceps', 'Gemelos'],
    tecnica: ['Carrera exagerada: zancadas largas "volando" de un pie al otro.', 'Rodilla de adelante alta, empuje completo atrás.', '20-30 m por serie.'] },
  // ---------- Nivel alto ----------
  { id: 'plio-drop-jump', nombre: 'Salto en profundidad (drop jump)', grupo: 'Piernas', equipo: 'Cajón',
    primarios: ['Cuádriceps', 'Gemelos'], secundarios: ['Glúteo mayor', 'Isquiotibiales'], descanso: 120,
    tecnica: ['Desde un cajón de 30-45 cm, déjate caer (no saltes hacia abajo).', 'Apenas toques el suelo, salta lo más alto posible: contacto muy corto.', 'Solo para atletas con buena técnica de aterrizaje y base de fuerza. Pocas reps (3-5 por serie).'] },
  // ---------- Tren superior y lanzamientos ----------
  { id: 'plio-flexion', nombre: 'Flexión pliométrica (con despegue)', grupo: 'Pecho', equipo: 'Peso corporal',
    primarios: ['Pectoral', 'Tríceps'], secundarios: ['Deltoide anterior', 'Core'],
    tecnica: ['Baja como en una flexión normal.', 'Empuja tan fuerte que las manos se despeguen del suelo.', 'Aterriza con los codos un poco flexionados. Versión fácil: con rodillas apoyadas o manos en un banco.'] },
  { id: 'plio-pase-pecho', nombre: 'Pase de pecho con balón medicinal', grupo: 'Pecho', equipo: 'Balón medicinal',
    primarios: ['Pectoral', 'Tríceps'], secundarios: ['Deltoide anterior', 'Core'], descanso: 60,
    tecnica: ['Balón de 2-5 kg al pecho, frente a una pared o compañero.', 'Lánzalo con máxima velocidad estirando los brazos.', 'Recibe y repite, o reinicia en cada lanzamiento.'] },
  { id: 'plio-slam', nombre: 'Lanzamiento al suelo (slam) con balón', grupo: 'Cuerpo completo', equipo: 'Balón medicinal',
    primarios: ['Dorsal ancho', 'Recto abdominal'], secundarios: ['Tríceps', 'Glúteo mayor'], descanso: 60,
    tecnica: ['Sube el balón por encima de la cabeza estirándote completo.', 'Lánzalo contra el suelo con todo el cuerpo, flexionando la cadera.', 'Usa un balón que no rebote (slam ball).'] },
  { id: 'plio-rotacional', nombre: 'Lanzamiento rotacional contra la pared', grupo: 'Cuerpo completo', equipo: 'Balón medicinal',
    primarios: ['Oblicuos', 'Core'], secundarios: ['Glúteo mayor', 'Deltoide anterior'], descanso: 60,
    tecnica: ['De lado a la pared, gira el tronco hacia atrás con el balón.', 'Gira explosivamente empujando con la cadera y lanza contra la pared.', 'Mismas reps por cada lado.'] },
]);
