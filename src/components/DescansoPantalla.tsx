import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fmtReloj } from '@/lib/calculos';
import { C } from '@/lib/estilo';

export type Siguiente = { etiqueta: string; titulo: string; detalle?: string; carga?: string };

/**
 * Descanso a pantalla completa: números gigantes que se leen de lejos (teléfono en el suelo o en un soporte),
 * fondo que se va vaciando y un recuadro grande con lo que viene.
 */
export function DescansoPantalla({ restante, total, tipo, siguiente, onMenos, onMas, onSaltar, onEditar, onMinimizar }: {
  restante: number;
  total: number;
  tipo: 'serie' | 'cambio';
  siguiente?: Siguiente;
  onMenos: () => void;
  onMas: () => void;
  onSaltar: () => void;
  onEditar: () => void;
  onMinimizar: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const frac = Math.max(0, Math.min(1, total > 0 ? restante / total : 0));
  const grande = Math.min(width * 0.34, height * 0.16, 170);
  const ultimos = restante <= 5;
  return (
    <View style={[s.raiz, { paddingTop: ins.top + 10, paddingBottom: ins.bottom + 16 }]}>
      <View style={[s.relleno, { height: `${frac * 100}%` }]} />

      <View style={s.arriba}>
        <Pressable onPress={onMinimizar} hitSlop={12} style={s.chico}>
          <Ionicons name="chevron-down" size={20} color={C.suave} />
          <Text style={s.chicoTxt}>Ver rutina</Text>
        </Pressable>
        <Pressable onPress={onSaltar} hitSlop={12} style={s.chico}>
          <Text style={s.chicoTxt}>Saltar</Text>
          <Ionicons name="play-skip-forward" size={18} color={C.suave} />
        </Pressable>
      </View>

      <Pressable onPress={onEditar} style={s.centro}>
        <Text style={s.etq}>{tipo === 'cambio' ? 'CAMBIO DE EJERCICIO' : 'DESCANSO'}</Text>
        <Text style={[s.reloj, { fontSize: grande, lineHeight: grande * 1.1 }, ultimos && { color: '#fff' }]} adjustsFontSizeToFit numberOfLines={1}>
          {fmtReloj(Math.max(0, restante))}
        </Text>
        <Text style={s.de}>de {fmtReloj(total)} · toca para editar</Text>
      </Pressable>

      <View style={s.botones}>
        <Pressable onPress={onMenos} style={s.btn}><Text style={s.btnTxt}>−15</Text></Pressable>
        <Pressable onPress={onMas} style={s.btn}><Text style={s.btnTxt}>+15</Text></Pressable>
      </View>

      {siguiente && (
        <View style={s.sig}>
          <Text style={s.sigEtq}>{siguiente.etiqueta}</Text>
          <Text style={s.sigTit} numberOfLines={3} adjustsFontSizeToFit>{siguiente.titulo}</Text>
          {siguiente.carga ? <Text style={s.sigCarga} numberOfLines={1} adjustsFontSizeToFit>{siguiente.carga}</Text> : null}
          {siguiente.detalle ? <Text style={s.sigDet} numberOfLines={1}>{siguiente.detalle}</Text> : null}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  raiz: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#050507', paddingHorizontal: 18, zIndex: 20, elevation: 20 },
  relleno: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#0c3431' },
  arriba: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chico: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, backgroundColor: 'rgba(28,26,40,0.8)' },
  chicoTxt: { color: C.suave, fontSize: 15, fontWeight: '700' },
  centro: { alignItems: 'center', marginTop: 18 },
  etq: { color: C.turquesa, fontSize: 15, fontWeight: '800', letterSpacing: 2 },
  reloj: { color: C.turquesa, fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -3 },
  de: { color: C.suave, fontSize: 14 },
  botones: { flexDirection: 'row', justifyContent: 'center', gap: 14, marginTop: 18 },
  btn: { paddingVertical: 16, paddingHorizontal: 28, borderRadius: 16, backgroundColor: 'rgba(36,33,58,0.95)' },
  btnTxt: { color: C.tinta, fontSize: 22, fontWeight: '800' },
  sig: { marginTop: 'auto', backgroundColor: 'rgba(11,10,18,0.92)', borderRadius: 22, padding: 22, borderWidth: 3, borderColor: C.acento, gap: 6 },
  sigEtq: { color: C.suave, fontSize: 16, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  sigTit: { color: C.acentoClaro, fontSize: 40, fontWeight: '800', lineHeight: 46 },
  sigCarga: { color: C.tinta, fontSize: 54, fontWeight: '800', fontVariant: ['tabular-nums'], lineHeight: 62 },
  sigDet: { color: C.suave, fontSize: 18 },
});
