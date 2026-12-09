import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FichaEjercicio } from '@/components/FichaEjercicio';
import { FiltroCategoria } from '@/components/FiltroCategoria';
import { Boton } from '@/components/ui';
import { crearEjercicio, leerEjercicios, leerSesiones } from '@/lib/almacen';
import { C, centrado } from '@/lib/estilo';
import { GRUPOS, MUSCULOS, type Categoria, type Ejercicio, type Grupo, type Musculo } from '@/lib/tipos';

// Ventana para buscar y elegir uno o varios ejercicios (o crear uno nuevo).
// Reemplaza a la antigua pestaña Ejercicios: filtros por categoría, grupo y músculo, veces que lo hiciste
// y el botón (i) que abre la ficha con técnica, fotos, video y récords.
export function SelectorEjercicios({ visible, onCerrar, onElegir }: {
  visible: boolean;
  onCerrar: () => void;
  onElegir: (ids: string[]) => void;
}) {
  const [lista, setLista] = useState<Ejercicio[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [grupo, setGrupo] = useState<Grupo | null>(null);
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [creando, setCreando] = useState(false);
  const [musculo, setMusculo] = useState<Musculo | null>(null);
  const [veces, setVeces] = useState<Record<string, number>>({});
  const [ficha, setFicha] = useState<Ejercicio | null>(null);

  useEffect(() => {
    if (visible) {
      leerEjercicios().then(setLista);
      // Cuántas veces hiciste cada ejercicio (se muestra como "3×").
      leerSesiones().then((ss) => {
        const v: Record<string, number> = {};
        ss.forEach((x) => x.ejercicios.forEach((e) => { v[e.ejercicioId] = (v[e.ejercicioId] ?? 0) + 1; }));
        setVeces(v);
      });
      setMusculo(null);
      setFicha(null);
      setElegidos([]);
      setBusqueda('');
      setGrupo(null);
      setCategoria(null);
      setCreando(false);
    }
  }, [visible]);

  const filtrados = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    const base = lista.filter((e) => (!grupo || e.grupo === grupo) && (!categoria || e.categorias.includes(categoria)) && (!q || sinTildes(e.nombre).includes(q)));
    if (!musculo) return base;
    // Por músculo: primero donde trabaja como principal, después donde ayuda.
    return [...base.filter((e) => e.primarios.includes(musculo)), ...base.filter((e) => e.secundarios.includes(musculo))];
  }, [lista, busqueda, grupo, categoria, musculo]);

  function alternar(id: string) {
    setElegidos((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  }

  async function crear() {
    const nombre = busqueda.trim();
    if (!nombre) return;
    const nuevo = await crearEjercicio({ nombre, grupo: grupo ?? 'Otro', equipo: 'Otro', primarios: [], secundarios: [], categorias: [categoria ?? 'Gimnasio'], descanso: 90 });
    setLista(await leerEjercicios());
    setElegidos((x) => [...x, nuevo.id]);
    setCreando(false);
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCerrar}>
      <SafeAreaView style={s.raiz} edges={['top', 'bottom']}>
        <View style={[{ flex: 1 }, centrado]}>
        <View style={[s.cabecera, { flexShrink: 0 }]}>
          <Pressable onPress={onCerrar} hitSlop={10}><Text style={s.cancelar}>Cancelar</Text></Pressable>
          <Text style={s.titulo}>Agregar ejercicios</Text>
          <View style={{ width: 70 }} />
        </View>

        <View style={[s.buscador, { flexShrink: 0 }]}>
          <Ionicons name="search" size={18} color={C.suave} />
          <TextInput
            style={s.input}
            placeholder="Buscar ejercicio"
            placeholderTextColor={C.suave}
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <FiltroCategoria valor={categoria} onCambio={setCategoria} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} style={{ flexGrow: 0, flexShrink: 0 }}>
          {[null, ...GRUPOS].map((g) => (
            <Pressable key={g ?? 'todos'} onPress={() => setGrupo(g)} style={[s.chip, grupo === g && s.chipOn]}>
              <Text style={[s.chipTxt, grupo === g && s.chipTxtOn]}>{g ?? 'Todos'}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.chips, { paddingTop: 0 }]} style={{ flexGrow: 0, flexShrink: 0 }}>
          <Text style={s.filtroTit}>Músculo:</Text>
          {[null, ...MUSCULOS].map((m) => (
            <Pressable key={m ?? 'todos'} onPress={() => setMusculo(m)} style={[s.chip, musculo === m && s.chipOn]}>
              <Text style={[s.chipTxt, musculo === m && s.chipTxtOn]}>{m ?? 'Todos'}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <FlatList
          initialNumToRender={14}
          windowSize={7}
          data={filtrados}
          keyExtractor={(e) => e.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 120 }}
          ListFooterComponent={
            busqueda.trim() ? (
              creando ? (
                <View style={s.crear}>
                  <Text style={s.crearTxt}>Crear «{busqueda.trim()}» en el grupo:</Text>
                  <View style={s.chipsWrap}>
                    {GRUPOS.map((g) => (
                      <Pressable key={g} onPress={() => setGrupo(g)} style={[s.chip, grupo === g && s.chipOn]}>
                        <Text style={[s.chipTxt, grupo === g && s.chipTxtOn]}>{g}</Text>
                      </Pressable>
                    ))}
                  </View>
                  <Boton titulo="Crear ejercicio" icono="add" onPress={crear} />
                </View>
              ) : (
                <Boton titulo={`Crear «${busqueda.trim()}»`} icono="add" variante="texto" onPress={() => setCreando(true)} />
              )
            ) : undefined
          }
          renderItem={({ item }) => {
            const on = elegidos.includes(item.id);
            return (
              <Pressable onPress={() => alternar(item.id)} style={[s.fila, on && s.filaOn]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.nombre}>{item.nombre}</Text>
                  <Text style={s.meta} numberOfLines={1}>
                    {musculo && !item.primarios.includes(musculo) ? 'Secundario · ' : ''}
                    {item.primarios.length ? item.primarios.join(', ') : item.grupo} · {item.equipo}{item.propio ? ' · propio' : ''}
                  </Text>
                </View>
                {veces[item.id] ? <Text style={s.veces}>{veces[item.id]}×</Text> : null}
                <Pressable onPress={() => setFicha(item)} hitSlop={10} style={{ paddingHorizontal: 6 }}>
                  <Ionicons name="information-circle-outline" size={24} color={C.turquesa} />
                </Pressable>
                <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? C.acentoClaro : C.linea} />
              </Pressable>
            );
          }}
        />

        {elegidos.length > 0 && (
          <View style={s.pie}>
            <Boton
              titulo={`Agregar ${elegidos.length} ${elegidos.length === 1 ? 'ejercicio' : 'ejercicios'}`}
              onPress={() => onElegir(elegidos)}
            />
          </View>
        )}
        </View>
      </SafeAreaView>

      {/* Ficha del ejercicio (técnica, fotos, video, récords) sin salir del selector. */}
      <Modal visible={ficha != null} animationType="slide" onRequestClose={() => setFicha(null)}>
        <SafeAreaView style={s.raiz} edges={['top', 'bottom']}>
          <View style={[s.cabecera, centrado]}>
            <Pressable onPress={() => setFicha(null)} hitSlop={10}><Text style={s.cancelar}>‹ Volver</Text></Pressable>
            <Text style={[s.titulo, { flex: 1, textAlign: 'center' }]} numberOfLines={1}>{ficha?.nombre}</Text>
            <Pressable
              onPress={() => { if (ficha && !elegidos.includes(ficha.id)) alternar(ficha.id); setFicha(null); }}
              hitSlop={10}>
              <Text style={[s.cancelar, { textAlign: 'right' }]}>{ficha && elegidos.includes(ficha.id) ? 'Elegido' : 'Elegir'}</Text>
            </Pressable>
          </View>
          {ficha && <FichaEjercicio id={ficha.id} />}
        </SafeAreaView>
      </Modal>
    </Modal>
  );
}

const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.fondo },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  cancelar: { color: C.acentoClaro, fontSize: 16, width: 70 },
  titulo: { color: C.tinta, fontSize: 17, fontWeight: '700' },
  buscador: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, paddingHorizontal: 12, backgroundColor: C.panel, borderRadius: 12 },
  input: { flex: 1, color: C.tinta, fontSize: 16, paddingVertical: 12 },
  chips: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  chipOn: { backgroundColor: C.acentoSuave, borderColor: C.acento },
  chipTxt: { color: C.suave, fontSize: 14 },
  chipTxtOn: { color: C.acentoClaro, fontWeight: '700' },
  fila: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.panel },
  filaOn: { backgroundColor: C.panel },
  nombre: { color: C.tinta, fontSize: 16, fontWeight: '600' },
  meta: { color: C.suave, fontSize: 13, marginTop: 2 },
  veces: { color: C.suave, fontSize: 13, marginRight: 4 },
  filtroTit: { color: C.suave, fontSize: 12, fontWeight: '700', alignSelf: 'center' },
  crear: { padding: 16, gap: 12 },
  crearTxt: { color: C.tinta, fontSize: 15 },
  pie: { position: 'absolute', left: 16, right: 16, bottom: 32 },
});
