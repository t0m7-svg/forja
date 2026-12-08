import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Boton, Tarjeta } from '@/components/ui';
import {
  guardarEnCurso, guardarRutina, leerEjercicios, leerEnCurso, leerRutinas, leerSesiones, nuevoId,
} from '@/lib/almacen';
import { fmtKg, inicioSemana, nombreDe, ultimasSeries, volumenSesion } from '@/lib/calculos';
import { confirmar } from '@/lib/confirmar';
import { RUTINAS_EJEMPLO } from '@/lib/ejercicios';
import { C, centrado } from '@/lib/estilo';
import type { EntrenamientoEnCurso, Ejercicio, Rutina, Sesion } from '@/lib/tipos';

export default function Entrenar() {
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [enCurso, setEnCurso] = useState<EntrenamientoEnCurso | null>(null);
  // En tablet o computador las rutinas se muestran en 2 columnas.
  const ancho = useWindowDimensions().width >= 700;

  const cargar = useCallback(async () => {
    const [r, s, e, c] = await Promise.all([leerRutinas(), leerSesiones(), leerEjercicios(), leerEnCurso()]);
    setRutinas(r);
    setSesiones(s);
    setEjercicios(e);
    setEnCurso(c);
  }, []);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const semana = sesiones.filter((s) => s.inicio >= inicioSemana());
  const volSemana = semana.reduce((t, s) => t + volumenSesion(s), 0);

  async function empezar(rutina?: Rutina) {
    if (enCurso) {
      const ok = await confirmar('Ya tienes un entrenamiento abierto', `"${enCurso.nombre}" sigue en curso. ¿Descartarlo y empezar otro?`, 'Descartar');
      if (!ok) return;
    }
    const nuevo: EntrenamientoEnCurso = {
      nombre: rutina?.nombre ?? 'Entrenamiento libre',
      rutinaId: rutina?.id,
      inicio: Date.now(),
      ejercicios: (rutina?.ejercicios ?? []).map((e) => {
        const ultimas = ultimasSeries(sesiones, e.ejercicioId);
        return {
          ejercicioId: e.ejercicioId,
          series: Array.from({ length: Math.max(1, e.series) }, (_, i) => {
            const u = ultimas[i] ?? ultimas[ultimas.length - 1];
            // Se propone el peso y reps de la última vez; puedes cambiarlos.
            return { kg: u ? String(u.kg).replace('.', ',') : '', reps: u ? String(u.reps) : '', hecha: false };
          }),
        };
      }),
    };
    await guardarEnCurso(nuevo);
    router.push('/entrenar');
  }

  async function crearEjemplos() {
    for (const r of RUTINAS_EJEMPLO) await guardarRutina({ id: nuevoId(), ...r });
    cargar();
  }

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]}>
      {enCurso && (
        <Pressable onPress={() => router.push('/entrenar')} style={s.enCurso}>
          <Ionicons name="flame" size={22} color={C.acentoClaro} />
          <View style={{ flex: 1 }}>
            <Text style={s.enCursoTit}>Entrenamiento en curso</Text>
            <Text style={s.enCursoSub}>{enCurso.nombre} · toca para continuar</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.acentoClaro} />
        </Pressable>
      )}

      <View style={s.resumen}>
        <Tarjeta estilo={s.dato}>
          <Text style={s.datoNum}>{semana.length}</Text>
          <Text style={s.datoTxt}>entrenamientos esta semana</Text>
        </Tarjeta>
        <Tarjeta estilo={s.dato}>
          <Text style={s.datoNum}>{fmtKg(volSemana)}</Text>
          <Text style={s.datoTxt}>kg levantados esta semana</Text>
        </Tarjeta>
      </View>

      <Boton titulo="Empezar entrenamiento libre" icono="add" onPress={() => empezar()} />

      <View style={s.seccion}>
        <Text style={s.h2}>Mis rutinas</Text>
        <Pressable onPress={() => router.push('/rutina/nueva')} hitSlop={10} style={s.nueva}>
          <Ionicons name="add-circle" size={20} color={C.acentoClaro} />
          <Text style={s.nuevaTxt}>Nueva</Text>
        </Pressable>
      </View>

      {rutinas.length === 0 && (
        <Tarjeta estilo={{ gap: 12 }}>
          <Text style={s.vacioTxt}>
            Una rutina es una plantilla con tus ejercicios y series, para no armarla cada vez que vas al gimnasio.
          </Text>
          <Boton titulo="Crear mi primera rutina" variante="secundario" onPress={() => router.push('/rutina/nueva')} />
          <Boton titulo="Usar rutinas de ejemplo (gimnasio, casa y funcional)" variante="texto" onPress={crearEjemplos} />
        </Tarjeta>
      )}

      <View style={s.grilla}>
      {rutinas.map((r) => (
        <Tarjeta key={r.id} estilo={{ gap: 10, width: ancho ? '48.5%' : '100%' }}>
          <Pressable onPress={() => router.push(`/rutina/${r.id}`)} style={s.rutinaCab}>
            <Text style={s.rutinaNom}>{r.nombre}</Text>
            <Ionicons name="create-outline" size={20} color={C.suave} />
          </Pressable>
          <Text style={s.rutinaEj} numberOfLines={2}>
            {r.ejercicios.map((e) => nombreDe(ejercicios, e.ejercicioId)).join(' · ') || 'Sin ejercicios'}
          </Text>
          <Boton titulo="Empezar" icono="play" onPress={() => empezar(r)} />
        </Tarjeta>
      ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 14, paddingBottom: 40 },
  enCurso: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.acentoSuave, borderWidth: 1, borderColor: C.acento },
  enCursoTit: { color: C.tinta, fontWeight: '700', fontSize: 15 },
  enCursoSub: { color: C.suave, fontSize: 13, marginTop: 2 },
  resumen: { flexDirection: 'row', gap: 12 },
  dato: { flex: 1, padding: 14 },
  datoNum: { color: C.tinta, fontSize: 26, fontWeight: '800' },
  datoTxt: { color: C.suave, fontSize: 13, marginTop: 2 },
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  h2: { color: C.tinta, fontSize: 20, fontWeight: '800' },
  nueva: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nuevaTxt: { color: C.acentoClaro, fontSize: 16, fontWeight: '600' },
  vacioTxt: { color: C.suave, fontSize: 14, lineHeight: 20 },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  rutinaCab: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rutinaNom: { color: C.tinta, fontSize: 18, fontWeight: '700' },
  rutinaEj: { color: C.suave, fontSize: 14, lineHeight: 20 },
});
