import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ImportarModal } from '@/components/Compartir';
import { Boton, Tarjeta } from '@/components/ui';
import { atletas as atletasDB, grupos as gruposDB, leerRutinas, planes as planesDB } from '@/lib/almacen';
import { avisar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { iniciarEntrenamiento } from '@/lib/iniciar';
import { colorMeso, desdePlantilla, GRUPOS_PLANTILLA, hoyToca, personasDe, PLANTILLAS, semanaActual, semanas } from '@/lib/periodizacion';
import type { Atleta, GrupoAtletas, Macrociclo, Rutina } from '@/lib/tipos';

// Pestaña "Avanzado": planificación del entrenamiento (macro, meso y microciclos),
// los métodos de periodización (Bompa) y la progresión de cargas.
// Inicio queda simple: solo crear rutinas y empezar a entrenar.
export default function Avanzado() {
  const [planes, setPlanes] = useState<Macrociclo[]>([]);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);
  const [nuevo, setNuevo] = useState(false);
  const [importar, setImportar] = useState(false);
  const [ayuda, setAyuda] = useState(false);
  const { height: alto } = useWindowDimensions();

  const cargar = useCallback(async () => {
    const [p, r, a, g] = await Promise.all([planesDB.leer(), leerRutinas(), atletasDB.leer(), gruposDB.leer()]);
    setPlanes(p.sort((x, y) => y.inicio - x.inicio));
    setRutinas(r);
    setAtletas(a);
    setGrupos(g);
  }, []);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  async function crearPlan(plantilla: string) {
    setNuevo(false);
    const m = desdePlantilla(plantilla, rutinas);
    await planesDB.guardar(m);
    router.push(`/plan/${m.id}`);
  }

  const paraQuien = (m: Macrociclo) =>
    !m.para ? 'Para ti'
      : m.para.tipo === 'atleta' ? `Para ${atletas.find((a) => a.id === m.para!.id)?.nombre ?? 'atleta'}`
        : `Grupo ${grupos.find((g) => g.id === m.para!.id)?.nombre ?? ''}`;

  const hoy = planes
    .map((p) => {
      const h = hoyToca(p);
      const r = h && rutinas.find((x) => x.id === h.rutinaId);
      return h && r ? { p, h, r, personas: personasDe(p, grupos) } : null;
    })
    .filter((x) => x != null);

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]}>
      <Text style={s.intro}>
        Planifica por etapas con macrociclos y métodos de periodización. Cuando entrenas con un plan, la app ajusta los kilos sugeridos según la semana (carga, choque o descarga).
      </Text>

      {/* Lo que toca hoy según los macrociclos */}
      {hoy.map(({ p, h, r, personas }) => (
        <Pressable key={p.id} onPress={() => iniciarEntrenamiento(r, personas)} style={s.hoy}>
          <Ionicons name="calendar" size={22} color={C.turquesa} />
          <View style={{ flex: 1 }}>
            <Text style={s.hoyEtq}>HOY TOCA · {p.nombre.toUpperCase()}</Text>
            <Text style={s.hoyTit}>{r.nombre}</Text>
            <Text style={s.sub}>Semana {h.semana.n + 1} · {h.semana.meso.tipo} · {h.semana.micro.tipo} · RPE {String(h.semana.micro.rpe).replace('.', ',')}</Text>
          </View>
          <Ionicons name="play-circle" size={30} color={C.turquesa} />
        </Pressable>
      ))}

      <View style={s.seccion}>
        <Text style={s.h2}>Macrociclos</Text>
        <Pressable onPress={() => setAyuda(!ayuda)} hitSlop={10}>
          <Ionicons name="help-circle-outline" size={22} color={C.suave} />
        </Pressable>
      </View>
      {(ayuda || planes.length === 0) && (
        <Tarjeta estilo={{ gap: 8 }}>
          <Fila icono="planet-outline" t="Macrociclo" d="La temporada completa o la preparación para una meta (8 a 52 semanas)." />
          <Fila icono="albums-outline" t="Mesociclo" d="Bloques de 2 a 6 semanas: acumulación, transformación, realización o transición." />
          <Fila icono="calendar-outline" t="Microciclo" d="Una semana: tipo, volumen, RPE objetivo y qué rutina (sesión) toca cada día." />
          <Fila icono="trending-up" t="Progresión de cargas" d="Al entrenar verás 'Sugerido hoy': los kilos según tu serie anterior y el RPE que marca la semana del plan." />
        </Tarjeta>
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Boton titulo="Crear macrociclo" icono="add" onPress={() => setNuevo(true)} estilo={{ flex: 1 }} />
        <Boton titulo="Importar" icono="download-outline" variante="secundario" onPress={() => setImportar(true)} />
      </View>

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
                {paraQuien(m)} · {m.mesociclos.length} mesociclos · {sem.length} microciclos
                {actual != null ? ` · semana ${actual + 1}` : Date.now() < m.inicio ? ' · aún no empieza' : ' · terminado'}
              </Text>
              <View style={s.barra}>
                {sem.map((w) => (
                  <View key={w.n} style={[s.seg, { backgroundColor: colorMeso(w.meso.tipo), opacity: actual === w.n ? 1 : 0.55 }, actual === w.n && s.segHoy]} />
                ))}
              </View>
              {actual != null && (
                <Text style={s.actual}>
                  {sem[actual].meso.nombre} ({sem[actual].meso.tipo}) · microciclo de {sem[actual].micro.tipo.toLowerCase()} · RPE {String(sem[actual].micro.rpe).replace('.', ',')}
                </Text>
              )}
            </Tarjeta>
          </Pressable>
        );
      })}

      <ImportarModal visible={importar} onCerrar={() => setImportar(false)} onListo={async (msj) => { await cargar(); avisar('Listo', msj); }} />

      <Modal visible={nuevo} transparent animationType="fade" onRequestClose={() => setNuevo(false)}>
        <Pressable style={s.fondo} onPress={() => setNuevo(false)}>
          <Pressable style={s.modal} onPress={() => {}}>
            <Text style={s.h3}>Elige una plantilla</Text>
            <Text style={s.sub}>Después puedes cambiar todo: mesociclos, microciclos, volumen, RPE y la rutina de cada día.</Text>
            <ScrollView style={{ maxHeight: alto * 0.7 }} contentContainerStyle={{ gap: 10 }}>
              {GRUPOS_PLANTILLA.map((g) => (
                <View key={g.id} style={{ gap: 8 }}>
                  <Text style={s.grupoTit}>{g.id.toUpperCase()}</Text>
                  <Text style={s.sub}>{g.texto}</Text>
                  {PLANTILLAS.filter((p) => p.grupo === g.id).map((p) => (
                    <Pressable key={p.id} onPress={() => crearPlan(p.id)} style={s.op}>
                      <View style={s.opCab}>
                        <Text style={[s.opTit, { flex: 1 }]}>{p.nombre}</Text>
                        {p.nivel && <Text style={s.nivel}>{p.nivel}</Text>}
                      </View>
                      <Text style={s.sub}>{p.texto}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function Fila({ icono, t, d }: { icono: 'planet-outline' | 'albums-outline' | 'calendar-outline' | 'trending-up'; t: string; d: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Ionicons name={icono} size={18} color={C.turquesa} style={{ marginTop: 1 }} />
      <Text style={[s.sub, { flex: 1 }]}><Text style={{ color: C.tinta, fontWeight: '700' }}>{t}: </Text>{d}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  intro: { color: C.suave, fontSize: 14, lineHeight: 20 },
  hoy: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.turquesa },
  hoyEtq: { color: C.turquesa, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  hoyTit: { color: C.tinta, fontSize: 18, fontWeight: '800', marginTop: 2 },
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  h2: { color: C.tinta, fontSize: 20, fontWeight: '800' },
  h3: { color: C.tinta, fontSize: 17, fontWeight: '800' },
  sub: { color: C.suave, fontSize: 13, lineHeight: 18 },
  cab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nombre: { color: C.tinta, fontSize: 18, fontWeight: '700', flex: 1 },
  barra: { flexDirection: 'row', gap: 2, height: 10 },
  seg: { flex: 1, borderRadius: 3 },
  segHoy: { borderWidth: 2, borderColor: '#fff' },
  actual: { color: C.turquesa, fontSize: 13, fontWeight: '700' },
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 10, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 480, alignSelf: 'center' },
  op: { padding: 12, borderRadius: 12, backgroundColor: C.panel2, gap: 4, borderWidth: 1, borderColor: C.linea },
  opTit: { color: C.acentoClaro, fontSize: 16, fontWeight: '700' },
  opCab: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nivel: { color: C.turquesa, fontSize: 11, fontWeight: '800', borderWidth: 1, borderColor: C.turquesa, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  grupoTit: { color: C.turquesa, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginTop: 6 },
});
