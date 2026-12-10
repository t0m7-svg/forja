import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { fmtReloj } from '@/lib/calculos';
import { C } from '@/lib/estilo';

const RAPIDOS = [0, 30, 45, 60, 90, 120, 180, 240, 300];
const fmt = (seg: number) => (seg === 0 ? 'Sin' : fmtReloj(seg));

function Control({ titulo, ayuda, valor, onCambio, resaltado }: { titulo: string; ayuda: string; valor: number; onCambio: (v: number) => void; resaltado?: boolean }) {
  return (
    <View style={[s.bloque, resaltado && { borderColor: C.turquesa }]}>
      <Text style={s.tit}>{titulo}</Text>
      <Text style={s.ayuda}>{ayuda}</Text>
      <View style={s.fila}>
        <Pressable onPress={() => onCambio(Math.max(0, valor - 15))} style={s.btn}><Text style={s.btnTxt}>−15</Text></Pressable>
        <Text style={s.valor}>{valor === 0 ? 'Sin descanso' : fmtReloj(valor)}</Text>
        <Pressable onPress={() => onCambio(Math.min(900, valor + 15))} style={s.btn}><Text style={s.btnTxt}>+15</Text></Pressable>
      </View>
      <View style={s.chips}>
        {RAPIDOS.map((r) => (
          <Pressable key={r} onPress={() => onCambio(r)} style={[s.chip, valor === r && s.chipOn]}>
            <Text style={[s.chipTxt, valor === r && { color: C.sobreTurquesa }]}>{fmt(r)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/**
 * Editar el descanso de un ejercicio: entre series y al terminar el ejercicio (cambio al siguiente).
 * Se guarda en el entrenamiento y queda recordado para la próxima vez que hagas ese ejercicio.
 */
export function EditorDescanso({ visible, nombre, serie, cambio, foco, onCerrar, onGuardar }: {
  visible: boolean;
  nombre: string;
  serie: number;
  cambio: number;
  foco?: 'serie' | 'cambio';
  onCerrar: () => void;
  onGuardar: (serie: number, cambio: number) => void;
}) {
  const [a, setA] = useState(serie);
  const [b, setB] = useState(cambio);
  useEffect(() => { if (visible) { setA(serie); setB(cambio); } }, [visible, serie, cambio]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={s.fondo} onPress={onCerrar}>
        <Pressable style={s.modal} onPress={() => {}}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="timer-outline" size={22} color={C.turquesa} />
            <Text style={s.titulo} numberOfLines={2}>Descanso · {nombre}</Text>
          </View>
          <Control titulo="Entre series" ayuda="Parte al marcar ✓ una serie." valor={a} onCambio={setA} resaltado={foco === 'serie'} />
          <Control titulo="Al cambiar de ejercicio" ayuda="Parte al marcar ✓ la última serie de este ejercicio." valor={b} onCambio={setB} resaltado={foco === 'cambio'} />
          <Text style={s.ayuda}>Queda guardado para este ejercicio en los próximos entrenamientos.</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
            <Pressable onPress={onCerrar} style={[s.accion, { backgroundColor: C.panel2 }]}><Text style={s.accionTxt}>Cancelar</Text></Pressable>
            <Pressable onPress={() => onGuardar(a, b)} style={[s.accion, { backgroundColor: C.acento, flex: 1 }]}><Text style={s.accionTxt}>Guardar</Text></Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: C.panel, borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 440, alignSelf: 'center' },
  titulo: { flex: 1, color: C.tinta, fontSize: 17, fontWeight: '800' },
  bloque: { backgroundColor: C.fondo, borderRadius: 14, padding: 12, gap: 8, borderWidth: 1, borderColor: C.linea },
  tit: { color: C.tinta, fontSize: 15, fontWeight: '800' },
  ayuda: { color: C.suave, fontSize: 12, lineHeight: 16 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  valor: { flex: 1, textAlign: 'center', color: C.turquesa, fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  btn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, backgroundColor: C.panel2 },
  btnTxt: { color: C.tinta, fontWeight: '800', fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, backgroundColor: C.panel2 },
  chipOn: { backgroundColor: C.turquesa },
  chipTxt: { color: C.tinta, fontSize: 13, fontWeight: '700' },
  accion: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center' },
  accionTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
