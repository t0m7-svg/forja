import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui';
import { nombreDe } from '@/lib/calculos';
import { C, centrado } from '@/lib/estilo';
import { iniciarEntrenamiento } from '@/lib/iniciar';
import type { hoyToca } from '@/lib/periodizacion';
import type { EntrenamientoEnCurso, Ejercicio, Macrociclo, Rutina } from '@/lib/tipos';

type Hoy = { p: Macrociclo; h: NonNullable<ReturnType<typeof hoyToca>>; r: Rutina; personas: (string | undefined)[] };

// Modo "Solo hoy": la app reducida a lo único que importa hoy, para registrar rápido.
export function SoloHoy({ hoy, rutinas, ejercicios, enCurso, onSalir }: {
  hoy: Hoy[];
  rutinas: Rutina[];
  ejercicios: Ejercicio[];
  enCurso: EntrenamientoEnCurso | null;
  onSalir: () => void;
}) {
  const arriba = useSafeAreaInsets().top;
  const fecha = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <ScrollView style={{ backgroundColor: C.fondo }} contentContainerStyle={[s.cont, centrado, { paddingTop: arriba + 24 }]}>
      <Text style={s.fecha}>{fecha}</Text>

      {enCurso ? (
        <Pressable onPress={() => router.push('/entrenar')} style={[s.tarjeta, { borderColor: C.acento }]}>
          <Text style={s.etq}>EN CURSO</Text>
          <Text style={s.rutina}>{enCurso.nombre}</Text>
          <View style={s.grande}><Ionicons name="play" size={26} color="#fff" /><Text style={s.grandeTxt}>Continuar</Text></View>
        </Pressable>
      ) : hoy.length > 0 ? (
        hoy.map(({ p, h, r, personas }) => (
          <View key={p.id} style={s.tarjeta}>
            <Text style={s.etq}>HOY TOCA</Text>
            <Text style={s.rutina}>{r.nombre}</Text>
            <Text style={s.info}>
              {p.nombre} · semana {h.semana.n + 1} · {h.semana.micro.tipo} · RPE objetivo {String(h.semana.micro.rpe).replace('.', ',')}
            </Text>
            <View style={s.lista}>
              {r.ejercicios.map((e, i) => (
                <Text key={i} style={s.ej} numberOfLines={1}>
                  <Text style={s.n}>{e.series}{e.reps ? `×${e.reps}` : ''}</Text>  {nombreDe(ejercicios, e.ejercicioId)}
                </Text>
              ))}
            </View>
            <Pressable onPress={() => iniciarEntrenamiento(r, personas)} style={s.grande}>
              <Ionicons name="play" size={26} color="#fff" />
              <Text style={s.grandeTxt}>Empezar</Text>
            </Pressable>
          </View>
        ))
      ) : (
        <View style={s.tarjeta}>
          <Ionicons name="bed-outline" size={34} color={C.turquesa} />
          <Text style={s.rutina}>Hoy no hay nada planificado</Text>
          <Text style={s.info}>Es día de descanso según tu plan. Si igual quieres entrenar, elige una rutina:</Text>
          {rutinas.slice(0, 6).map((r) => (
            <Pressable key={r.id} onPress={() => iniciarEntrenamiento(r)} style={s.fila}>
              <Text style={s.filaTxt} numberOfLines={1}>{r.nombre}</Text>
              <Ionicons name="play-circle" size={28} color={C.acentoClaro} />
            </Pressable>
          ))}
          <Boton titulo="Entrenamiento libre" icono="flash-outline" variante="secundario" onPress={() => iniciarEntrenamiento()} />
        </View>
      )}

      <Pressable onPress={onSalir} style={s.salir} hitSlop={8}>
        <Ionicons name="apps-outline" size={18} color={C.acentoClaro} />
        <Text style={s.salirTxt}>Ver la app completa</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  cont: { padding: 20, gap: 16, paddingTop: 28, paddingBottom: 40, flexGrow: 1 },
  fecha: { color: C.tinta, fontSize: 26, fontWeight: '800', textTransform: 'capitalize' },
  tarjeta: { backgroundColor: C.panel, borderRadius: 22, padding: 20, gap: 10, borderWidth: 2, borderColor: C.turquesa },
  etq: { color: C.turquesa, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  rutina: { color: C.tinta, fontSize: 26, fontWeight: '800' },
  info: { color: C.suave, fontSize: 14, lineHeight: 20 },
  lista: { gap: 6, paddingVertical: 6 },
  ej: { color: C.tinta, fontSize: 16 },
  n: { color: C.turquesa, fontWeight: '800', fontVariant: ['tabular-nums'] },
  grande: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.acento, borderRadius: 16, paddingVertical: 18, marginTop: 6 },
  grandeTxt: { color: '#fff', fontSize: 20, fontWeight: '800' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.linea },
  filaTxt: { flex: 1, color: C.tinta, fontSize: 16, fontWeight: '600' },
  salir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, marginTop: 'auto' },
  salirTxt: { color: C.acentoClaro, fontWeight: '700', fontSize: 15 },
});
