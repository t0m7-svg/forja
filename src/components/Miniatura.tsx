import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { C } from '@/lib/estilo';
import { IMAGENES } from '@/lib/imagenes';

// Foto pequeña del ejercicio (la posición inicial) en un recuadro, para ponerla al lado del nombre.
// Si el ejercicio no tiene foto, se muestra un ícono en el mismo recuadro para que todo quede alineado.
export function Miniatura({ id, tam = 48 }: { id: string; tam?: number }) {
  const foto = IMAGENES[id]?.[0];
  const caja = { width: tam, height: tam, borderRadius: Math.round(tam / 4) };
  if (!foto) {
    return (
      <View style={[s.caja, s.vacia, caja]}>
        <Ionicons name="barbell-outline" size={Math.round(tam * 0.45)} color={C.suave} />
      </View>
    );
  }
  return (
    <View style={[s.caja, caja]}>
      <Image source={foto} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} />
    </View>
  );
}

const s = StyleSheet.create({
  caja: { overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: C.linea, flexShrink: 0 },
  vacia: { backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
});
