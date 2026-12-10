import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from './estilo';

// Estilo de la barra de pestañas (abajo). Lo usan el _layout de las pestañas y la pantalla
// Inicio (que la esconde en modo "Solo hoy" y la vuelve a mostrar con este mismo estilo).
// Letra un poco más grande, pero adaptable: en celulares angostos crece menos.
export function useBarraPestanas() {
  const { width } = useWindowDimensions();
  const angosto = width < 400;
  const abajo = useSafeAreaInsets().bottom;
  return {
    angosto,
    barra: { backgroundColor: '#000000', borderTopColor: C.linea, height: (angosto ? 64 : 68) + abajo, paddingTop: 4, paddingBottom: abajo + 4 },
    etiqueta: { fontSize: angosto ? 11.5 : 13, lineHeight: angosto ? 16 : 18, fontWeight: '700' as const, letterSpacing: 0.3 },
  };
}
