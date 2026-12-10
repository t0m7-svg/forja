// Colores de la app (rediseño v21): fondo azul noche muy oscuro, tarjetas "de vidrio"
// con borde fino, morado como color principal y naranjo como color de energía.
// Ojo: la clave "turquesa" se mantiene por compatibilidad, pero ahora es el naranjo
// (números, tiempos y series hechas).
export const C = {
  fondo: '#0a0b14', // azul noche casi negro
  panel: '#141626',
  panel2: '#1c1f33',
  linea: '#2b2f4a',
  tinta: '#f4f4fb',
  suave: '#9ea1bd',
  acento: '#a040e0', // morado principal
  acentoClaro: '#c78bff', // morado para textos sobre fondo oscuro
  acentoSuave: '#26173f',
  turquesa: '#ff8a4c', // color de energía (naranjo)
  turquesaSuave: '#2e1810',
  sobreTurquesa: '#2a0e02', // texto sobre el naranjo
  ok: '#ff8a4c', // serie hecha
  okSuave: '#2a160c',
  peligro: '#ff4d6a',
};

// Degradados. El botón principal va de morado a naranjo, de izquierda a derecha.
export const DEGRADADO = {
  boton: ['#9b3fe0', '#e8643a'] as const,
  tarjeta: ['#1d1a3a', '#141626', '#0f1020'] as const,
  borde: ['#a040e0', '#ff8a4c'] as const,
};

// En tablet y computador el contenido no se estira de borde a borde:
// se centra con un ancho máximo cómodo de leer.
export const ANCHO_MAX = 760;
export const centrado = { width: '100%', maxWidth: ANCHO_MAX, alignSelf: 'center' } as const;
