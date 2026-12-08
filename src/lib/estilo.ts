// Colores de la app: negro de fondo, morado como color principal
// y turquesa eléctrico como tercer color (números, tiempos y series hechas).
export const C = {
  fondo: '#050407', // casi negro
  panel: '#110e18',
  panel2: '#1c1727',
  linea: '#2a2238',
  tinta: '#f5f3fa',
  suave: '#a39bb3',
  acento: '#8b5cf6', // morado principal
  acentoClaro: '#b794ff', // morado para textos sobre fondo oscuro
  acentoSuave: '#24173d',
  turquesa: '#2ee6d6', // tercer color: combina con morado y negro
  turquesaSuave: '#0b2a28',
  ok: '#2ee6d6', // serie hecha
  okSuave: '#0b2624',
  peligro: '#ff4d6a',
};

// Degradados (de arriba-izquierda a abajo-derecha).
export const DEGRADADO = {
  boton: ['#9b6bff', '#6d28d9'] as const,
  tarjeta: ['#3b1d7a', '#16112a', '#0b0a10'] as const,
  borde: ['#8b5cf6', '#2ee6d6'] as const,
};

// En tablet y computador el contenido no se estira de borde a borde:
// se centra con un ancho máximo cómodo de leer.
export const ANCHO_MAX = 760;
export const centrado = { width: '100%', maxWidth: ANCHO_MAX, alignSelf: 'center' } as const;
