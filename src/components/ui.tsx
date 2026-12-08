import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { C } from '@/lib/estilo';

type Variante = 'principal' | 'secundario' | 'peligro' | 'texto';

export function Boton({ titulo, onPress, variante = 'principal', icono, estilo, deshabilitado }: {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  icono?: ComponentProps<typeof Ionicons>['name'];
  estilo?: ViewStyle;
  deshabilitado?: boolean;
}) {
  const fondo = { principal: C.acento, secundario: C.panel2, peligro: '#3a1422', texto: 'transparent' }[variante];
  const color = { principal: '#ffffff', secundario: C.tinta, peligro: C.peligro, texto: C.acentoClaro }[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      style={({ pressed }) => [s.boton, { backgroundColor: fondo, opacity: deshabilitado ? 0.4 : pressed ? 0.75 : 1 }, estilo]}>
      {icono && <Ionicons name={icono} size={18} color={color} />}
      <Text style={[s.botonTxt, { color }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Tarjeta({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  return <View style={[s.tarjeta, estilo]}>{children}</View>;
}

export function Vacio({ icono, titulo, texto }: { icono: ComponentProps<typeof Ionicons>['name']; titulo: string; texto: string }) {
  return (
    <View style={s.vacio}>
      <Ionicons name={icono} size={40} color={C.suave} />
      <Text style={s.vacioTit}>{titulo}</Text>
      <Text style={s.vacioTxt}>{texto}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  boton: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 16, borderRadius: 12 },
  botonTxt: { fontSize: 16, fontWeight: '700' },
  tarjeta: { backgroundColor: C.panel, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.linea },
  vacio: { alignItems: 'center', padding: 32, gap: 8 },
  vacioTit: { color: C.tinta, fontSize: 17, fontWeight: '700' },
  vacioTxt: { color: C.suave, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
