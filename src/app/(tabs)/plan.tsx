import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Boton, Tarjeta } from '@/components/ui';
import { atletas as atletasDB, grupos as gruposDB, leerRutinas, planes as planesDB } from '@/lib/almacen';
import { C, centrado } from '@/lib/estilo';
import { colorMeso, desdePlantilla, PLANTILLAS, semanaActual, semanas } from '@/lib/periodizacion';
import type { Atleta, GrupoAtletas, Macrociclo } from '@/lib/tipos';

// Periodización: lista de macrociclos.
export default function Planes() {
  const [planes, setPlanes] = useState<Macrociclo[]>([]);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);
  const [nuevo, setNuevo] = useState(false);

  useFocusEffect(useCallback(() => {
    planesDB.leer().then((l) => setPlanes(l.sort((a, b) => b.inicio - a.inicio)));
    atletasDB.leer().then(setAtletas);
    gruposDB.leer().then(setGrupos);
  }, []));

  async function crear(plantilla: string) {
    setNuevo(false);
    const m = desdePlantilla(plantilla, await leerRutinas());
    await planesDB.guardar(m);
    router.push(`/plan/${m.id}`);
  }

  const paraQuien = (m: Macrociclo) =>
    !m.para ? 'Para ti'
      : m.para.tipo === 'atleta' ? `Para ${atletas.find((a) => a.id === m.para!.id)?.nombre ?? 'atleta'}`
        : `Grupo ${grupos.find((g) => g.id === m.para!.id)?.nombre ?? ''}`;

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]}>
      <Tarjeta estilo={{ gap: 8 }}>
        <Text style={s.h3}>¿Cómo se organiza un plan?</Text>
        <Fila icono="planet-outline" t="Macrociclo" d="La temporada completa o la preparación para una meta (8 a 52 semanas)." />
        <Fila icono="albums-outline" t="Mesociclo" d="Bloques de 2 a 6 semanas con un objetivo: acumulación, transformación, realización o transición." />
        <Fila icono="calendar-outline" t="Microciclo" d="Una semana: qué rutina toca cada día, cuánto volumen y a qué RPE." />
      </Tarjeta>

      <Boton titulo="Nuevo macrociclo" icono="add" onPress={() => setNuevo(true)} />

      {planes.length === 0 && <Text style={s.vacio}>Todavía no tienes planes. Crea uno desde una plantilla y ajústalo.</Text>}

      {planes.map((m) => {
        const sem = semanas(m);
        const actual = semanaActual(m);
        return (
          <Pressable key={m.id} onPress={() => router.push(`/plan/${m.id}`)}>
            <Tarjeta estilo={{ gap: 10 }}>
              <View style={s.cab}>
                <Text style={s.nombre}>{m.nombre}</Text>
                <Ionicons name="chevron-forward" size={20} color={C.suave} />
              </View>
              <Text style={s.sub}>
                {paraQuien(m)} · {sem.length} semanas
                {actual != null ? ` · vas en la semana ${actual + 1}` : Date.now() < m.inicio ? ' · aún no empieza' : ' · terminado'}
              </Text>
              <View style={s.barra}>
                {sem.map((w) => (
                  <View key={w.n} style={[s.seg, { backgroundColor: colorMeso(w.meso.tipo), opacity: actual === w.n ? 1 : 0.55 }, actual === w.n && s.segHoy]} />
                ))}
              </View>
              {actual != null && (
                <Text style={s.hoy}>
                  {sem[actual].meso.nombre} ({sem[actual].meso.tipo}) · microciclo de {sem[actual].micro.tipo.toLowerCase()} · RPE {sem[actual].micro.rpe}
                </Text>
              )}
            </Tarjeta>
          </Pressable>
        );
      })}

      <Modal visible={nuevo} transparent animationType="fade" onRequestClose={() => setNuevo(false)}>
        <Pressable style={s.fondo} onPress={() => setNuevo(false)}>
          <Pressable style={s.modal} onPress={() => {}}>
            <Text style={s.h3}>Elige una plantilla</Text>
            <Text style={s.sub}>Después puedes cambiar todo: semanas, tipos, volumen, RPE y rutinas de cada día.</Text>
            {PLANTILLAS.map((p) => (
              <Pressable key={p.id} onPress={() => crear(p.id)} style={s.op}>
                <Text style={s.opTit}>{p.nombre}</Text>
                <Text style={s.sub}>{p.texto}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function Fila({ icono, t, d }: { icono: 'planet-outline' | 'albums-outline' | 'calendar-outline'; t: string; d: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Ionicons name={icono} size={18} color={C.turquesa} style={{ marginTop: 1 }} />
      <Text style={[s.sub, { flex: 1 }]}><Text style={{ color: C.tinta, fontWeight: '700' }}>{t}: </Text>{d}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  h3: { color: C.tinta, fontSize: 17, fontWeight: '800' },
  vacio: { color: C.suave, fontSize: 14, textAlign: 'center', marginTop: 8 },
  cab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nombre: { color: C.tinta, fontSize: 18, fontWeight: '700', flex: 1 },
  sub: { color: C.suave, fontSize: 13, lineHeight: 18 },
  barra: { flexDirection: 'row', gap: 2, height: 10 },
  seg: { flex: 1, borderRadius: 3 },
  segHoy: { borderWidth: 2, borderColor: '#fff' },
  hoy: { color: C.turquesa, fontSize: 13, fontWeight: '700' },
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 10, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 480, alignSelf: 'center' },
  op: { padding: 12, borderRadius: 12, backgroundColor: C.panel2, gap: 4, borderWidth: 1, borderColor: C.linea },
  opTit: { color: C.acentoClaro, fontSize: 16, fontWeight: '700' },
});
