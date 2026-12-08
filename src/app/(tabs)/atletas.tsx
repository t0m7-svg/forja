import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { SelectorRutina } from '@/components/Selectores';
import { Boton, Tarjeta } from '@/components/ui';
import { atletas as atletasDB, grupos as gruposDB, leerRutinas, leerSesiones, nuevoId } from '@/lib/almacen';
import { fmtFecha } from '@/lib/calculos';
import { C, centrado } from '@/lib/estilo';
import { iniciarEntrenamiento, sesionesDe } from '@/lib/iniciar';
import type { Atleta, GrupoAtletas, Rutina, Sesion } from '@/lib/tipos';

// Modo entrenador: tus atletas o clientes, y grupos para entrenar juntos en un solo teléfono.
export default function Atletas() {
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [nombre, setNombre] = useState('');
  const [entrenarGrupo, setEntrenarGrupo] = useState<GrupoAtletas | null>(null);

  const cargar = useCallback(async () => {
    const [a, g, r, s] = await Promise.all([atletasDB.leer(), gruposDB.leer(), leerRutinas(), leerSesiones()]);
    setAtletas(a.sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')));
    setGrupos(g);
    setRutinas(r);
    setSesiones(s);
  }, []);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  async function agregar() {
    const n = nombre.trim();
    if (!n) return;
    await atletasDB.guardar({ id: nuevoId(), nombre: n });
    setNombre('');
    cargar();
  }

  const nombreDe = (id: string) => atletas.find((a) => a.id === id)?.nombre ?? '—';

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
      <Text style={s.intro}>
        Registra a tus atletas o clientes y entrena con varios a la vez en este mismo teléfono: cada uno anota sus propios
        kg, reps y RPE, y su historial queda separado.
      </Text>

      <View style={s.seccion}>
        <Text style={s.h2}>Grupos</Text>
        <Pressable onPress={() => router.push('/grupo/nuevo')} hitSlop={10} style={s.nueva}>
          <Ionicons name="add-circle" size={20} color={C.acentoClaro} />
          <Text style={s.nuevaTxt}>Nuevo</Text>
        </Pressable>
      </View>
      {grupos.length === 0 && (
        <Text style={s.vacio}>Crea un grupo (por ejemplo "Equipo de la mañana") para iniciar un entrenamiento con todos sus integrantes.</Text>
      )}
      {grupos.map((g) => (
        <Tarjeta key={g.id} estilo={{ gap: 10 }}>
          <Pressable onPress={() => router.push(`/grupo/${g.id}`)} style={s.cab}>
            <Ionicons name="people" size={20} color={C.turquesa} />
            <Text style={s.nombreG}>{g.nombre}</Text>
            <Ionicons name="create-outline" size={20} color={C.suave} />
          </Pressable>
          <Text style={s.miembros} numberOfLines={2}>
            {g.atletaIds.length ? g.atletaIds.map(nombreDe).join(' · ') : 'Sin integrantes'}
          </Text>
          <Boton titulo="Entrenar juntos" icono="play" onPress={() => setEntrenarGrupo(g)} deshabilitado={!g.atletaIds.length} />
        </Tarjeta>
      ))}

      <View style={s.seccion}>
        <Text style={s.h2}>Atletas</Text>
        <Text style={s.cuenta}>{atletas.length}</Text>
      </View>
      <View style={s.agregar}>
        <TextInput
          style={s.input}
          value={nombre}
          onChangeText={setNombre}
          placeholder="Nombre del atleta o cliente"
          placeholderTextColor={C.suave}
          onSubmitEditing={agregar}
          returnKeyType="done"
        />
        <Boton titulo="Agregar" icono="person-add" onPress={agregar} deshabilitado={!nombre.trim()} />
      </View>
      {atletas.map((a) => {
        const suyas = sesionesDe(sesiones, a.id);
        return (
          <Pressable key={a.id} onPress={() => router.push(`/atleta/${a.id}`)} style={s.fila}>
            <View style={s.avatar}><Text style={s.avatarTxt}>{a.nombre.slice(0, 1).toUpperCase()}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={s.nombreA}>{a.nombre}</Text>
              <Text style={s.sub}>
                {suyas.length} {suyas.length === 1 ? 'entrenamiento' : 'entrenamientos'}
                {suyas[0] ? ` · último ${fmtFecha(suyas[0].inicio)}` : ''}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={C.suave} />
          </Pressable>
        );
      })}

      <SelectorRutina
        visible={!!entrenarGrupo}
        rutinas={rutinas}
        titulo={`Entrenar con ${entrenarGrupo?.nombre ?? ''}`}
        onCerrar={() => setEntrenarGrupo(null)}
        onElegir={(r) => {
          const g = entrenarGrupo!;
          setEntrenarGrupo(null);
          iniciarEntrenamiento(r ?? undefined, g.atletaIds, `${r?.nombre ?? 'Entrenamiento'} · ${g.nombre}`);
        }}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  intro: { color: C.suave, fontSize: 14, lineHeight: 20 },
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  h2: { color: C.tinta, fontSize: 20, fontWeight: '800' },
  cuenta: { color: C.turquesa, fontSize: 16, fontWeight: '800' },
  nueva: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nuevaTxt: { color: C.acentoClaro, fontSize: 16, fontWeight: '600' },
  vacio: { color: C.suave, fontSize: 14, lineHeight: 20 },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nombreG: { flex: 1, color: C.tinta, fontSize: 18, fontWeight: '700' },
  miembros: { color: C.suave, fontSize: 14 },
  agregar: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, minWidth: 0, backgroundColor: C.panel, color: C.tinta, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, borderWidth: 1, borderColor: C.linea },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.linea },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.acentoSuave, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.acento },
  avatarTxt: { color: C.acentoClaro, fontSize: 18, fontWeight: '800' },
  nombreA: { color: C.tinta, fontSize: 16, fontWeight: '700' },
  sub: { color: C.suave, fontSize: 13, marginTop: 2 },
});
