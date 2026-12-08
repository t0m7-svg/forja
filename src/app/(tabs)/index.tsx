import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Boton, Tarjeta } from '@/components/ui';
import {
  grupos as gruposDB, guardarRutina, leerEjercicios, leerEnCurso, leerRutinas, leerSesiones, nuevoId, planes as planesDB,
} from '@/lib/almacen';
import { fmtKg, inicioSemana, nombreDe, volumenSesion } from '@/lib/calculos';
import { avisar, confirmar } from '@/lib/confirmar';
import { cargarDemo } from '@/lib/demo';
import { RUTINAS_EJEMPLO } from '@/lib/ejercicios';
import { iniciarEntrenamiento, sesionesDe } from '@/lib/iniciar';
import { hoyToca, personasDe } from '@/lib/periodizacion';
import { C, centrado, DEGRADADO } from '@/lib/estilo';
import type { EntrenamientoEnCurso, Ejercicio, GrupoAtletas, Macrociclo, Rutina, Sesion } from '@/lib/tipos';

export default function Entrenar() {
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [enCurso, setEnCurso] = useState<EntrenamientoEnCurso | null>(null);
  const [planes, setPlanes] = useState<Macrociclo[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);
  // En tablet o computador las rutinas se muestran en 2 columnas.
  const ancho = useWindowDimensions().width >= 700;

  const cargar = useCallback(async () => {
    const [r, s, e, c] = await Promise.all([leerRutinas(), leerSesiones(), leerEjercicios(), leerEnCurso()]);
    setRutinas(r);
    setSesiones(s);
    setEjercicios(e);
    setEnCurso(c);
    setPlanes(await planesDB.leer());
    setGrupos(await gruposDB.leer());
  }, []);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const semana = sesionesDe(sesiones).filter((s) => s.inicio >= inicioSemana());
  const volSemana = semana.reduce((t, s) => t + volumenSesion(s), 0);

  const empezar = (rutina?: Rutina) => iniciarEntrenamiento(rutina);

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

      <LinearGradient colors={DEGRADADO.tarjeta} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.hero}>
        <View style={s.heroCab}>
          <Text style={s.heroTit}>Esta semana</Text>
          <Ionicons name="pulse" size={20} color={C.turquesa} />
        </View>
        <View style={s.resumen}>
          <View style={s.dato}>
            <Text style={s.datoNum}>{semana.length}</Text>
            <Text style={s.datoTxt}>entrenamientos</Text>
          </View>
          <View style={s.separador} />
          <View style={s.dato}>
            <Text style={s.datoNum}>{fmtKg(volSemana)}</Text>
            <Text style={s.datoTxt}>kg levantados</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Lo que toca hoy según tus macrociclos (pestaña Plan) */}
      {planes.map((p) => {
        const h = hoyToca(p);
        const r = h && rutinas.find((x) => x.id === h.rutinaId);
        if (!h || !r) return null;
        return (
          <Pressable key={p.id} onPress={() => iniciarEntrenamiento(r, personasDe(p, grupos))} style={s.hoy}>
            <Ionicons name="calendar" size={22} color={C.turquesa} />
            <View style={{ flex: 1 }}>
              <Text style={s.hoyEtq}>HOY TOCA · {p.nombre.toUpperCase()}</Text>
              <Text style={s.hoyTit}>{r.nombre}</Text>
              <Text style={s.enCursoSub}>Semana {h.semana.n + 1} · {h.semana.meso.tipo} · {h.semana.micro.tipo} · RPE {String(h.semana.micro.rpe).replace('.', ',')}</Text>
            </View>
            <Ionicons name="play-circle" size={30} color={C.turquesa} />
          </Pressable>
        );
      })}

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

      {sesiones.length === 0 && (
        <Boton
          titulo="Probar la app con un plan de prueba de 4 semanas"
          icono="flask-outline"
          variante="texto"
          onPress={async () => {
            const n = await cargarDemo();
            await cargar();
            avisar('Plan de prueba cargado', `Se agregaron ${n} entrenamientos de ejemplo, 2 atletas y un macrociclo. Míralos en Historial, Atletas y Plan; en Historial también puedes borrarlos.`);
          }}
        />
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
  hoy: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.turquesa },
  hoyEtq: { color: C.turquesa, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  hoyTit: { color: C.tinta, fontSize: 18, fontWeight: '800', marginTop: 2 },
  hero: { borderRadius: 20, padding: 18, gap: 12, borderWidth: 1, borderColor: '#3a2a5e' },
  heroCab: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroTit: { color: C.tinta, fontSize: 16, fontWeight: '800' },
  resumen: { flexDirection: 'row', alignItems: 'center' },
  dato: { flex: 1 },
  separador: { width: 1, alignSelf: 'stretch', backgroundColor: '#3a2a5e', marginHorizontal: 12 },
  datoNum: { color: C.turquesa, fontSize: 32, fontWeight: '800' },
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
