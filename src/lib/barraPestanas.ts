import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from './estilo';

// Estilo de la barra de pestañas (abajo). Lo usan el _layout de las pestañas y la pantalla
// Inicio (que la esconde en modo "Solo hoy" y la vuelve a mostrar con este mismo estilo).
// Letra un poco más grande, pero adaptable: en celulares angostos crece menos.
export function useBarraPestanas() {
  const { width } = useWindowDimensions();
  const angosto = width < 400;
  // Con 5 pestañas la letra se ajusta al ancho para que quepan "HISTORIAL" y "AVANZADO" sin cortarse
  // (celulares de 360 a 460 px de ancho; en tablet y computador hay espacio de sobra).
  const muyAngosto = width < 380;
  const celular = width < 460;
  const abajo = useSafeAreaInsets().bottom;
  return {
    angosto,
    barra: { backgroundColor: C.fondo, borderTopColor: C.linea, height: (angosto ? 64 : 68) + abajo, paddingTop: 4, paddingBottom: abajo + 4 },
    etiqueta: { fontSize: muyAngosto ? 10 : celular ? 11 : 13, lineHeight: celular ? 16 : 18, fontWeight: '700' as const, letterSpacing: celular ? 0 : 0.3 },
  };
}
