import { Ionicons } from '@expo/vector-icons';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { C } from '@/lib/estilo';

// Dirección del último APK. Mientras sea null, el botón no se muestra.
// (GitHub entrega siempre el más nuevo con "releases/latest/download/<nombre>").
export const APK_URL: string | null = 'https://github.com/t0m7-svg/forja/releases/latest/download/forja.apk';

// Botón para bajar la app de Android. Solo aparece en la versión web
// (en la app instalada no tiene sentido).
export function DescargarApk() {
  if (Platform.OS !== 'web' || !APK_URL) return null;
  return (
    <Pressable onPress={() => Linking.openURL(APK_URL)} style={({ pressed }) => [s.caja, pressed && { opacity: 0.85 }]}>
      <Ionicons name="logo-android" size={26} color={C.turquesa} />
      <View style={{ flex: 1 }}>
        <Text style={s.tit}>Descargar la app (APK)</Text>
        <Text style={s.sub}>Solo disponible en Android</Text>
      </View>
      <Ionicons name="download-outline" size={22} color={C.tinta} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  caja: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  tit: { color: C.tinta, fontSize: 16, fontWeight: '800' },
  sub: { color: C.suave, fontSize: 13, marginTop: 2 },
});
