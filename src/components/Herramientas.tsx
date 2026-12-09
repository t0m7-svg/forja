import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { fmtKg, num } from '@/lib/calculos';
import { C } from '@/lib/estilo';

export const LB_POR_KG = 2.20462;

/** 1RM estimado. Epley: peso × (1 + reps/30). Brzycki: peso × 36 / (37 − reps). */
export const epley = (kg: number, reps: number) => (reps <= 1 ? kg : kg * (1 + reps / 30));
export const brzycki = (kg: number, reps: number) => (reps <= 1 ? kg : reps >= 37 ? NaN : (kg * 36) / (37 - reps));

const PORCENTAJES = [100, 95, 90, 85, 80, 75, 70, 65, 60];
const fmt1 = (n: number) => (Number.isFinite(n) ? fmtKg(Math.round(n * 10) / 10) : '—');

// Herramientas rápidas durante el entrenamiento: conversor kg ↔ lb y calculadora de 1RM.
export function Herramientas({ visible, onCerrar, kgInicial, repsInicial }: {
  visible: boolean;
  onCerrar: () => void;
  kgInicial?: string;
  repsInicial?: string;
}) {
  const [pestana, setPestana] = useState<'conv' | 'rm'>('conv');
  const [kg, setKg] = useState('');
  const [lb, setLb] = useState('');
  const [rmKg, setRmKg] = useState('');
  const [rmReps, setRmReps] = useState('');
  const [unidad, setUnidad] = useState<'kg' | 'lb'>('kg');

  // El conversor es "en vivo": escribes en un lado y se calcula el otro al tiro.
  const escribirKg = (t: string) => { setKg(t); setLb(t ? fmtKg(Math.round(num(t) * LB_POR_KG * 10) / 10) : ''); };
  const escribirLb = (t: string) => { setLb(t); setKg(t ? fmtKg(Math.round((num(t) / LB_POR_KG) * 10) / 10) : ''); };

  const peso = num(rmKg || kgInicial || '');
  const reps = Math.round(num(rmReps || repsInicial || ''));
  const e = peso > 0 && reps > 0 ? epley(peso, reps) : NaN;
  const b = peso > 0 && reps > 0 ? brzycki(peso, reps) : NaN;
  const prom = Number.isFinite(b) ? (e + b) / 2 : e;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={s.fondo} onPress={onCerrar}>
        <Pressable style={s.caja} onPress={() => {}}>
          <View style={s.cab}>
            <Text style={s.tit}>Herramientas</Text>
            <Pressable onPress={onCerrar} hitSlop={10}><Ionicons name="close" size={24} color={C.suave} /></Pressable>
          </View>
          <View style={s.segmento}>
            {([['conv', 'kg ↔ lb'], ['rm', 'Calcular 1RM']] as const).map(([id, n]) => (
              <Pressable key={id} onPress={() => setPestana(id)} style={[s.seg, pestana === id && s.segOn]}>
                <Text style={[s.segTxt, pestana === id && { color: '#fff' }]}>{n}</Text>
              </Pressable>
            ))}
          </View>

          {pestana === 'conv' ? (
            <View style={{ gap: 12 }}>
              <View style={s.fila}>
                <View style={s.campo}>
                  <Text style={s.etq}>KILOGRAMOS</Text>
                  <TextInput style={s.input} value={kg} onChangeText={escribirKg} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={C.linea} autoFocus />
                </View>
                <Ionicons name="swap-horizontal" size={24} color={C.turquesa} style={{ marginTop: 18 }} />
                <View style={s.campo}>
                  <Text style={s.etq}>LIBRAS</Text>
                  <TextInput style={s.input} value={lb} onChangeText={escribirLb} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={C.linea} />
                </View>
              </View>
              <Text style={s.nota}>1 kg = 2,2046 lb · 1 lb = 0,4536 kg. Escribe en cualquiera de los dos.</Text>
              <View style={s.chips}>
                {[20, 45, 25, 35, 10, 2.5].map((x) => (
                  <Pressable key={x} onPress={() => (x === 45 || x === 35 ? escribirLb(String(x)) : escribirKg(String(x)))} style={s.chip}>
                    <Text style={s.chipTxt}>{x === 45 || x === 35 ? `${x} lb` : `${fmtKg(x)} kg`}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: 12 }}>
              <View style={s.fila}>
                <View style={s.campo}>
                  <Text style={s.etq}>PESO ({unidad})</Text>
                  <TextInput style={s.input} value={rmKg} onChangeText={setRmKg} keyboardType="decimal-pad" placeholder={kgInicial || '0'} placeholderTextColor={C.suave} />
                </View>
                <View style={s.campo}>
                  <Text style={s.etq}>REPETICIONES</Text>
                  <TextInput style={s.input} value={rmReps} onChangeText={setRmReps} keyboardType="number-pad" placeholder={repsInicial || '0'} placeholderTextColor={C.suave} />
                </View>
              </View>
              <View style={s.chips}>
                {(['kg', 'lb'] as const).map((u) => (
                  <Pressable key={u} onPress={() => setUnidad(u)} style={[s.chip, unidad === u && s.chipOn]}>
                    <Text style={[s.chipTxt, unidad === u && { color: '#fff' }]}>{u}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={s.resultados}>
                <View style={s.res}>
                  <Text style={s.resN}>{fmt1(e)}</Text>
                  <Text style={s.resT}>Epley</Text>
                </View>
                <View style={s.res}>
                  <Text style={s.resN}>{fmt1(b)}</Text>
                  <Text style={s.resT}>Brzycki</Text>
                </View>
                <View style={[s.res, { borderColor: C.turquesa }]}>
                  <Text style={[s.resN, { color: C.turquesa }]}>{fmt1(prom)}</Text>
                  <Text style={s.resT}>Promedio</Text>
                </View>
              </View>
              <Text style={s.nota}>
                Epley = peso × (1 + reps/30). Brzycki = peso × 36 / (37 − reps). Son más precisas con 10 reps o menos;
                con más reps el error crece. {reps > 10 ? '⚠ Con más de 10 reps tómalo solo como referencia.' : ''}
              </Text>

              {Number.isFinite(prom) && (
                <View style={{ gap: 4 }}>
                  <Text style={s.etq}>CARGAS SEGÚN % DEL 1RM</Text>
                  {PORCENTAJES.map((p) => (
                    <View key={p} style={s.pct}>
                      <Text style={s.pctP}>{p}%</Text>
                      <Text style={s.pctV}>{fmt1((prom * p) / 100)} {unidad}</Text>
                      {unidad === 'kg' && <Text style={s.pctL}>{fmt1(((prom * p) / 100) * LB_POR_KG)} lb</Text>}
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 18 },
  caja: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 14, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 460, alignSelf: 'center' },
  cab: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tit: { color: C.tinta, fontSize: 19, fontWeight: '800' },
  segmento: { flexDirection: 'row', backgroundColor: C.fondo, borderRadius: 10, padding: 3, gap: 3 },
  seg: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  segOn: { backgroundColor: C.acento },
  segTxt: { color: C.suave, fontWeight: '700' },
  fila: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  campo: { flex: 1, minWidth: 0, gap: 4 },
  etq: { color: C.suave, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  input: { backgroundColor: C.panel2, color: C.tinta, borderRadius: 10, paddingVertical: 12, fontSize: 24, fontWeight: '800', textAlign: 'center', width: '100%' },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.linea },
  chipOn: { backgroundColor: C.acento, borderColor: C.acentoClaro },
  chipTxt: { color: C.tinta, fontSize: 13, fontWeight: '600' },
  resultados: { flexDirection: 'row', gap: 8 },
  res: { flex: 1, backgroundColor: C.panel2, borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: C.linea },
  resN: { color: C.tinta, fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] },
  resT: { color: C.suave, fontSize: 12, marginTop: 2 },
  pct: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.linea },
  pctP: { color: C.acentoClaro, fontWeight: '800', width: 52 },
  pctV: { color: C.tinta, fontWeight: '700', flex: 1, fontVariant: ['tabular-nums'] },
  pctL: { color: C.suave, fontSize: 12, fontVariant: ['tabular-nums'] },
});
