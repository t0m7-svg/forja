import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { C } from '@/lib/estilo';
import type { Atleta, Rutina } from '@/lib/tipos';

/** Ventana para elegir una rutina (o entrenamiento libre / descanso). */
export function SelectorRutina({ visible, rutinas, titulo = 'Elige la rutina', libre = 'Entrenamiento libre', onElegir, onCerrar }: {
  visible: boolean;
  rutinas: Rutina[];
  titulo?: string;
  libre?: string; // texto de la opción "sin rutina"
  onElegir: (r: Rutina | null) => void;
  onCerrar: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={s.fondo} onPress={onCerrar}>
        <Pressable style={s.caja} onPress={() => {}}>
          <Text style={s.tit}>{titulo}</Text>
          <ScrollView style={{ maxHeight: 420 }}>
            <Pressable onPress={() => onElegir(null)} style={s.fila}>
              <Ionicons name="add-circle-outline" size={18} color={C.turquesa} />
              <Text style={s.txt}>{libre}</Text>
            </Pressable>
            {rutinas.map((r) => (
              <Pressable key={r.id} onPress={() => onElegir(r)} style={s.fila}>
                <Ionicons name="barbell-outline" size={18} color={C.acentoClaro} />
                <Text style={s.txt}>{r.nombre}</Text>
              </Pressable>
            ))}
            {rutinas.length === 0 && <Text style={s.nota}>Aún no tienes rutinas. Créalas en la pestaña Inicio, sección Rutinas.</Text>}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Fila de chips para filtrar por atleta: Todos · Yo · cada atleta. */
export function FiltroAtleta({ atletas, valor, onCambiar, conTodos = true }: {
  atletas: Atleta[];
  valor: string | undefined | 'todos';
  onCambiar: (v: string | undefined | 'todos') => void;
  conTodos?: boolean;
}) {
  const ops: { id: string | undefined | 'todos'; nombre: string }[] = [
    ...(conTodos ? [{ id: 'todos' as const, nombre: 'Todos' }] : []),
    { id: undefined, nombre: 'Yo' },
    ...atletas.map((a) => ({ id: a.id, nombre: a.nombre })),
  ];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 8 }}>
      {ops.map((o) => {
        const on = o.id === valor;
        return (
          <Pressable key={o.id ?? 'yo'} onPress={() => onCambiar(o.id)} style={[s.chip, on && s.chipOn]}>
            <Text style={[s.chipTxt, on && { color: '#fff' }]}>{o.nombre}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 },
  caja: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 6, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 440, alignSelf: 'center' },
  tit: { color: C.tinta, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.linea },
  txt: { color: C.tinta, fontSize: 16, flex: 1 },
  nota: { color: C.suave, fontSize: 13, paddingVertical: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  chipOn: { backgroundColor: C.acento, borderColor: C.acentoClaro },
  chipTxt: { color: C.tinta, fontWeight: '600', fontSize: 14 },
});
