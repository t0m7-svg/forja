import type { Ejercicio, Musculo } from './tipos';

// ---------------------------------------------------------------------------
// Movilidad articular: mover cada articulación por todo su rango, de forma activa y controlada,
// de la cabeza a los pies. Se usa antes de entrenar (junto al calentamiento) o como pausa activa.
// 8-12 repeticiones por lado (o 20-30 s), sin rebotes y sin dolor. Sin descanso entre series.
// ---------------------------------------------------------------------------

type Base = { id: string; nombre: string; equipo?: string; primarios: Musculo[]; secundarios?: Musculo[]; tecnica: string[] };
const mov = (lista: Base[]): Ejercicio[] =>
  lista.map((e) => ({ equipo: 'Peso corporal', secundarios: [], ...e, grupo: 'Movilidad articular', categorias: ['Movilidad'], descanso: 0 }));

export const EJERCICIOS_MOVILIDAD: Ejercicio[] = mov([
  { id: 'mov-cuello', nombre: 'Movilidad de cuello', primarios: ['Trapecio'],
    tecnica: ['Hombros abajo y relajados.', 'Mira arriba y abajo lento ("sí"), luego a cada lado ("no") y después acerca la oreja al hombro.', '5-8 repeticiones de cada movimiento, sin forzar ni hacer círculos rápidos.'] },
  { id: 'mov-hombros-circulos', nombre: 'Círculos de hombros', primarios: ['Trapecio', 'Deltoide lateral'],
    tecnica: ['Sube los hombros hacia las orejas, llévalos atrás, abajo y adelante.', '10 círculos hacia atrás y 10 hacia adelante.', 'Movimiento amplio y lento.'] },
  { id: 'mov-brazos-circulos', nombre: 'Círculos de brazos', primarios: ['Deltoide anterior', 'Deltoide lateral', 'Deltoide posterior'],
    tecnica: ['Brazos estirados a los lados.', 'Empieza con círculos pequeños y agrándalos hasta pasar por encima de la cabeza.', '10 hacia adelante y 10 hacia atrás.'] },
  { id: 'mov-pase-hombros', nombre: 'Pase de hombros con palo o banda', equipo: 'Palo o banda', primarios: ['Deltoide anterior', 'Deltoide posterior'], secundarios: ['Pectoral', 'Romboides'],
    tecnica: ['Toma el palo o la banda con agarre bien ancho.', 'Con los codos estirados, pásalo por encima de la cabeza hasta atrás de la cadera y vuelve.', 'Si duele o tienes que doblar los codos, abre más el agarre.'] },
  { id: 'mov-angel-pared', nombre: 'Ángeles en la pared', primarios: ['Trapecio', 'Romboides'], secundarios: ['Deltoide posterior', 'Core'],
    tecnica: ['Espalda, cabeza y glúteos apoyados en la pared, brazos en "W".', 'Desliza los brazos hacia arriba hasta una "Y" sin despegar la espalda baja.', 'Baja lento a la "W". 8-10 repeticiones.'] },
  { id: 'mov-codos-munecas', nombre: 'Círculos de codos, muñecas y dedos', primarios: ['Antebrazos'], secundarios: ['Bíceps', 'Tríceps'],
    tecnica: ['Dobla y estira los codos girando las palmas arriba y abajo.', 'Haz círculos con las muñecas en ambos sentidos.', 'Abre y cierra las manos con fuerza. 10 de cada uno.'] },
  { id: 'mov-gato-camello', nombre: 'Gato-camello (columna)', primarios: ['Erectores espinales'], secundarios: ['Recto abdominal'],
    tecnica: ['En cuatro apoyos: manos bajo los hombros y rodillas bajo la cadera.', 'Redondea la espalda llevando el mentón al pecho (gato).', 'Luego hunde la espalda y mira al frente (camello). Vértebra por vértebra, 8-10 veces.'] },
  { id: 'mov-rotacion-toracica', nombre: 'Rotación torácica en cuatro apoyos', primarios: ['Oblicuos', 'Erectores espinales'], secundarios: ['Romboides'],
    tecnica: ['En cuatro apoyos, pon una mano detrás de la cabeza.', 'Lleva el codo hacia la mano de apoyo y luego ábrelo hacia el techo siguiéndolo con la mirada.', 'La cadera no se mueve. 8 por lado.'] },
  { id: 'mov-inclinacion-tronco', nombre: 'Inclinaciones y giros de tronco', primarios: ['Oblicuos'], secundarios: ['Dorsal ancho', 'Erectores espinales'],
    tecnica: ['De pie, pies al ancho de la cadera.', 'Inclínate a un lado llevando el brazo contrario por encima de la cabeza.', 'Luego gira el tronco a cada lado con los brazos sueltos. 8 de cada uno.'] },
  { id: 'mov-cadera-circulos', nombre: 'Círculos de cadera', primarios: ['Flexores de cadera', 'Glúteo medio'], secundarios: ['Core'],
    tecnica: ['Manos en la cintura, rodillas levemente flexionadas.', 'Dibuja círculos amplios con la cadera.', '10 en cada sentido.'] },
  { id: 'mov-abrir-puerta', nombre: 'Abrir y cerrar la puerta (cadera)', primarios: ['Glúteo medio', 'Aductores'], secundarios: ['Flexores de cadera'],
    tecnica: ['De pie (apóyate si lo necesitas), sube la rodilla al frente.', 'Ábrela hacia el lado ("abrir la puerta") y bájala; luego al revés ("cerrar").', '8 por pierna en cada sentido.'] },
  { id: 'mov-90-90', nombre: 'Cambio de cadera 90/90', primarios: ['Glúteo mayor', 'Glúteo medio'], secundarios: ['Aductores', 'Flexores de cadera'],
    tecnica: ['Sentado en el suelo con ambas rodillas dobladas en 90°, una adelante y otra al lado.', 'Gira las dos rodillas al otro lado sin usar las manos si puedes.', 'Pecho alto. 8-10 cambios.'] },
  { id: 'mov-balanceo-frontal', nombre: 'Balanceo de pierna adelante y atrás', primarios: ['Isquiotibiales', 'Flexores de cadera'], secundarios: ['Glúteo mayor'],
    tecnica: ['Apóyate en una pared con una mano.', 'Balancea la pierna adelante y atrás, aumentando el rango de a poco.', 'Tronco quieto. 10-12 por pierna.'] },
  { id: 'mov-balanceo-lateral', nombre: 'Balanceo de pierna lateral', primarios: ['Aductores', 'Glúteo medio'],
    tecnica: ['De frente a la pared, apoya ambas manos.', 'Balancea la pierna de lado a lado por delante del cuerpo.', '10-12 por pierna.'] },
  { id: 'mov-rodillas-circulos', nombre: 'Círculos de rodillas', primarios: ['Cuádriceps'], secundarios: ['Isquiotibiales'],
    tecnica: ['Pies juntos, manos sobre las rodillas, rodillas levemente flexionadas.', 'Haz círculos suaves en ambos sentidos.', 'Luego flexiona y estira las rodillas. 10 de cada uno.'] },
  { id: 'mov-tobillos-circulos', nombre: 'Círculos de tobillos', primarios: ['Gemelos'],
    tecnica: ['Apoya la punta del pie en el suelo (o levántalo).', 'Dibuja círculos con el tobillo en ambos sentidos.', '10 por lado.'] },
  { id: 'mov-tobillo-pared', nombre: 'Rodilla a la pared (tobillo)', primarios: ['Gemelos'], secundarios: ['Cuádriceps'],
    tecnica: ['De frente a la pared, pie a unos 5-10 cm de ella.', 'Lleva la rodilla a tocar la pared sin despegar el talón.', 'Si es fácil, aleja el pie. 10 por lado.'] },
]);
