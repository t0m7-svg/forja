// Colores de la app (tema oscuro morado).
export const C = {
  fondo: '#0e0b14',
  panel: '#18131f',
  panel2: '#241d2f',
  linea: '#30273d',
  tinta: '#f3effa',
  suave: '#a69bb6',
  acento: '#8b5cf6', // morado principal
  acentoClaro: '#b794ff', // morado para textos sobre fondo oscuro
  acentoSuave: '#2a1d47',
  ok: '#3ddc84',
  okSuave: '#14301f',
  peligro: '#ff4d6a',
};

// En tablet y computador el contenido no se estira de borde a borde:
// se centra con un ancho máximo cómodo de leer.
export const ANCHO_MAX = 760;
export const centrado = { width: '100%', maxWidth: ANCHO_MAX, alignSelf: 'center' } as const;
