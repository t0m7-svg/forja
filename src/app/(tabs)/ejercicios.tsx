import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { FiltroCategoria } from '@/components/FiltroCategoria';
import { leerEjercicios, leerSesiones } from '@/lib/almacen';
import { C, centrado } from '@/lib/estilo';
import { GRUPOS, MUSCULOS, type Categoria, type Ejercicio, type Musculo , FASES_RAMP } from '@/lib/tipos';
import { NOMBRE_FASE } from '@/lib/calentamiento';

const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Ejercicios() {
  const [lista, setLista] = useState<Ejercicio[]>([]);
  const [veces, setVeces] = useState<Record<string, number>>({});
  const [busqueda, setBusqueda] = useState('');
  const [musculo, setMusculo] = useState<Musculo | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);

  useFocusEffect(useCallback(() => {
    leerEjercicios().then(setLista);
    leerSesiones().then((ss) => {
      const v: Record<string, number> = {};
      ss.forEach((x) => x.ejercicios.forEach((e) => { v[e.ejercicioId] = (v[e.ejercicioId] ?? 0) + 1; }));
      setVeces(v);
    });
  }, []));

  const secciones = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    const coincide = (e: Ejercicio) => (!categoria || e.categorias.includes(categoria)) && (!q || sinTildes(e.nombre).includes(q));
    if (musculo) {
      // Filtrando por músculo: primero donde trabaja como principal, luego donde ayuda.
      return [
        { title: `${musculo}: principal`, data: lista.filter((e) => coincide(e) && e.primarios.includes(musculo)) },
        { title: `${musculo}: secundario`, data: lista.filter((e) => coincide(e) && e.secundarios.includes(musculo)) },
      ].filter((x) => x.data.length > 0);
    }
    // El calentamiento se separa por fase RAMP (en el orden en que se hace).
    return [
      ...GRUPOS.filter((g) => g !== 'Calentamiento').map((g) => ({ title: g, data: lista.filter((e) => e.grupo === g && coincide(e)) })),
      ...FASES_RAMP.map((f) => ({ title: `Calentamiento · ${NOMBRE_FASE[f]}`, data: lista.filter((e) => e.fase === f && coincide(e)) })),
    ].filter((x) => x.data.length > 0);
  }, [lista, busqueda, musculo, categoria]);

  return (
    <SectionList
      sections={secciones}
      keyExtractor={(e) => e.id}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={[{ paddingBottom: 30 }, centrado]}
      ListHeaderComponent={
        <View>
          <View style={s.buscador}>
            <Ionicons name="search" size={18} color={C.suave} />
            <TextInput style={s.input} placeholder="Buscar ejercicio" placeholderTextColor={C.suave} value={busqueda} onChangeText={setBusqueda} />
          </View>
          <FiltroCategoria valor={categoria} onCambio={setCategoria} />
          <Text style={s.filtroTit}>Filtrar por músculo</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
            {[null, ...MUSCULOS].map((m) => (
              <Pressable key={m ?? 'todos'} onPress={() => setMusculo(m)} style={[s.chip, musculo === m && s.chipOn]}>
                <Text style={[s.chipTxt, musculo === m && s.chipTxtOn]}>{m ?? 'Todos'}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      }
      renderSectionHeader={({ section }) => <Text style={s.grupo}>{section.title}</Text>}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push(`/ejercicio/${item.id}`)} style={s.fila}>
          <View style={{ flex: 1 }}>
            <Text style={s.nombre}>{item.nombre}</Text>
            <Text style={s.meta} numberOfLines={1}>
              {item.primarios.length ? item.primarios.join(', ') : item.grupo} · {item.equipo}{item.propio ? ' · propio' : ''}
            </Text>
          </View>
          {veces[item.id] ? <Text style={s.veces}>{veces[item.id]}×</Text> : null}
          <Ionicons name="chevron-forward" size={18} color={C.linea} />
        </Pressable>
      )}
    />
  );
}

const s = StyleSheet.create({
  buscador: { flexDirection: 'row', alignItems: 'center', gap: 8, margin: 16, marginBottom: 4, paddingHorizontal: 12, backgroundColor: C.panel, borderRadius: 12 },
  input: { flex: 1, color: C.tinta, fontSize: 16, paddingVertical: 12 },
  filtroTit: { color: C.suave, fontSize: 12, fontWeight: '700', paddingHorizontal: 16, textTransform: 'uppercase' },
  chips: { gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  chipOn: { backgroundColor: C.acentoSuave, borderColor: C.acento },
  chipTxt: { color: C.suave, fontSize: 14 },
  chipTxtOn: { color: C.acentoClaro, fontWeight: '700' },
  grupo: { color: C.turquesa, fontSize: 13, fontWeight: '800', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6, textTransform: 'uppercase' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.panel },
  nombre: { color: C.tinta, fontSize: 16, fontWeight: '600' },
  meta: { color: C.suave, fontSize: 13, marginTop: 2 },
  veces: { color: C.suave, fontSize: 13 },
});
