import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { C } from '@/lib/estilo';
import { terminosEn } from '@/lib/glosario';

// Muestra qué significan los términos técnicos de un nombre (HIIT, Tabata…).
// corto = una sola línea con el primer término (para listas); si no, todas las explicaciones.
export function Glosario({ texto, corto }: { texto?: string; corto?: boolean }) {
  const lista = terminosEn(texto);
  if (!lista.length) return null;
  if (corto) {
    const t = lista[0];
    return (
      <Text style={s.corto} numberOfLines={3}>
        <Text style={s.termino}>{t.termino}: </Text>{t.simple}
      </Text>
    );
  }
  return (
    <View style={s.caja}>
      <View style={s.cabeza}>
        <Ionicons name="help-circle-outline" size={18} color={C.acentoClaro} />
        <Text style={s.titulo}>¿Qué significa?</Text>
      </View>
      {lista.map((t) => (
        <Text key={t.termino} style={s.linea}>
          <Text style={s.termino}>{t.termino}: </Text>{t.simple}
        </Text>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { backgroundColor: C.acentoSuave, borderRadius: 12, padding: 12, gap: 6 },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  titulo: { color: C.acentoClaro, fontWeight: '700', fontSize: 14 },
  linea: { color: C.tinta, fontSize: 13, lineHeight: 19 },
  termino: { color: C.acentoClaro, fontWeight: '700' },
  corto: { color: C.suave, fontSize: 12, lineHeight: 17, marginTop: 3 },
});
