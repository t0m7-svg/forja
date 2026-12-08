import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { C } from '@/lib/estilo';
import { colorRpe, ESCALA_RPE, fmtRpe, rirDe } from '@/lib/rpe';

// Ventana para anotar el esfuerzo (RPE) de una serie. Muestra las RIR equivalentes.
export function SelectorRPE({ visible, valor, titulo, preguntar, onPreguntar, onElegir, onCerrar, descanso }: {
  visible: boolean;
  valor?: number;
  titulo: string;
  preguntar: boolean;
  onPreguntar: (v: boolean) => void;
  onElegir: (rpe: number | undefined) => void;
  onCerrar: () => void;
  descanso?: string; // tiempo de descanso que va corriendo
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={s.fondo} onPress={onCerrar}>
        <Pressable style={s.caja} onPress={() => {}}>
          {descanso && (
            <View style={s.descanso}>
              <Text style={s.descansoTxt}>⏱ Descanso en curso</Text>
              <Text style={s.descansoReloj}>{descanso}</Text>
            </View>
          )}
          <Text style={s.titulo}>¿Qué tan dura fue la serie?</Text>
          <Text style={s.sub}>{titulo}</Text>
          <View style={s.cabTabla}>
            <Text style={[s.th, { width: 52 }]}>RPE</Text>
            <Text style={[s.th, { width: 44 }]}>RIR</Text>
            <Text style={[s.th, { flex: 1 }]}>Cómo se sintió</Text>
          </View>
          <ScrollView style={{ maxHeight: 420 }}>
            {ESCALA_RPE.map((x) => {
              const on = valor === x.rpe;
              return (
                <Pressable key={x.rpe} onPress={() => onElegir(x.rpe)} style={[s.fila, on && s.filaOn]}>
                  <Text style={[s.rpe, { color: colorRpe(x.rpe) }]}>{fmtRpe(x.rpe)}</Text>
                  <Text style={s.rir}>{rirDe(x.rpe)}</Text>
                  <Text style={s.texto}>{x.texto}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={s.nota}>RIR = repeticiones en reserva: cuántas más podrías haber hecho con buena técnica.</Text>
          <View style={s.pregunta}>
            <Text style={s.preguntaTxt}>Preguntar al marcar cada serie</Text>
            <Switch value={preguntar} onValueChange={onPreguntar} trackColor={{ true: C.acento, false: C.linea }} thumbColor="#fff" />
          </View>
          <View style={s.botones}>
            {valor != null && (
              <Pressable onPress={() => onElegir(undefined)} style={s.btn}><Text style={s.btnTxt}>Borrar RPE</Text></Pressable>
            )}
            <Pressable onPress={onCerrar} style={s.btn}><Text style={s.btnTxt}>Omitir</Text></Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  caja: { backgroundColor: C.panel, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, paddingBottom: 32, gap: 8, width: '100%', maxWidth: 600, alignSelf: 'center' },
  descanso: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.acentoSuave, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  descansoTxt: { color: C.acentoClaro, fontWeight: '700' },
  descansoReloj: { color: C.tinta, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  titulo: { color: C.tinta, fontSize: 18, fontWeight: '800' },
  sub: { color: C.suave, fontSize: 14 },
  cabTabla: { flexDirection: 'row', gap: 8, paddingHorizontal: 8, marginTop: 4 },
  th: { color: C.suave, fontSize: 11, fontWeight: '700' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 10 },
  filaOn: { backgroundColor: C.acentoSuave },
  rpe: { width: 52, fontSize: 18, fontWeight: '800' },
  rir: { width: 44, color: C.tinta, fontSize: 15, fontWeight: '600' },
  texto: { flex: 1, color: C.tinta, fontSize: 13, lineHeight: 18 },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17 },
  pregunta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preguntaTxt: { color: C.tinta, fontSize: 14 },
  botones: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: C.panel2 },
  btnTxt: { color: C.tinta, fontWeight: '700' },
});
