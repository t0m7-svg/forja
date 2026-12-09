import { Pressable, StyleSheet, Text, View } from 'react-native';

import { C } from '@/lib/estilo';

/** Fila de opciones tocables. multiple = se pueden marcar varias. */
export function Chips<T extends string | number>({ opciones, valor, onCambio, multiple, etiqueta }: {
  opciones: readonly T[];
  valor: T | T[] | undefined;
  onCambio: (v: T | T[] | undefined) => void;
  multiple?: boolean;
  etiqueta?: (o: T) => string;
}) {
  const activo = (o: T) => (Array.isArray(valor) ? valor.includes(o) : valor === o);
  function tocar(o: T) {
    if (multiple) {
      const l = Array.isArray(valor) ? valor : [];
      onCambio(l.includes(o) ? l.filter((x) => x !== o) : [...l, o]);
    } else onCambio(valor === o ? undefined : o);
  }
  return (
    <View style={s.fila}>
      {opciones.map((o) => (
        <Pressable key={String(o)} onPress={() => tocar(o)} style={[s.chip, activo(o) && s.on]}>
          <Text style={[s.txt, activo(o) && { color: '#fff' }]}>{etiqueta ? etiqueta(o) : String(o)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  on: { backgroundColor: C.acento, borderColor: C.acentoClaro },
  txt: { color: C.tinta, fontSize: 14, fontWeight: '600' },
});
