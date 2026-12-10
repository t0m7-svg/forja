import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { C, DEGRADADO } from '@/lib/estilo';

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
  const contenido = (
    <>
      {icono && <Ionicons name={icono} size={18} color={color} />}
      <Text style={[s.botonTxt, { color }]}>{titulo}</Text>
    </>
  );
  if (variante === 'principal') {
    return (
      <Pressable onPress={onPress} disabled={deshabilitado} style={({ pressed }) => [{ opacity: deshabilitado ? 0.4 : pressed ? 0.8 : 1 }, estilo]}>
        <LinearGradient colors={DEGRADADO.boton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[s.boton, s.sombra, estilo?.paddingVertical != null && { paddingVertical: estilo.paddingVertical }]}>
          {contenido}
        </LinearGradient>
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      style={({ pressed }) => [s.boton, { backgroundColor: fondo, opacity: deshabilitado ? 0.4 : pressed ? 0.75 : 1 }, estilo]}>
      {contenido}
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
  sombra: { shadowColor: '#a040e0', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  tarjeta: { backgroundColor: C.panel, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.linea },
  vacio: { alignItems: 'center', padding: 32, gap: 8 },
  vacioTit: { color: C.tinta, fontSize: 17, fontWeight: '700' },
  vacioTxt: { color: C.suave, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
