import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { C } from '@/lib/estilo';
import { CATEGORIAS, type Categoria } from '@/lib/tipos';

// Botones para elegir categoría: Todos, Gimnasio, Casa, Entrenamiento funcional.
export function FiltroCategoria({ valor, onCambio }: { valor: Categoria | null; onCambio: (c: Categoria | null) => void }) {
  const opciones = [{ id: null, nombre: 'Todos', icono: 'apps' as const }, ...CATEGORIAS];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.fila} style={{ flexGrow: 0, flexShrink: 0 }}>
      {opciones.map((o) => {
        const on = valor === o.id;
        return (
          <Pressable key={o.id ?? 'todos'} onPress={() => onCambio(o.id)} style={[s.btn, on && s.btnOn]}>
            <Ionicons name={o.icono} size={16} color={on ? '#fff' : C.suave} />
            <Text style={[s.txt, on && s.txtOn]}>{o.nombre}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fila: { gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  btnOn: { backgroundColor: C.acento, borderColor: C.acento },
  txt: { color: C.suave, fontSize: 14, fontWeight: '600' },
  txtOn: { color: '#fff' },
});
