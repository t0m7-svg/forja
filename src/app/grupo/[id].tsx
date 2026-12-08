import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui';
import { atletas as atletasDB, grupos as gruposDB, nuevoId } from '@/lib/almacen';
import { avisar, confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import type { Atleta, GrupoAtletas } from '@/lib/tipos';

// Crear (id = "nuevo") o editar un grupo de atletas.
export default function EditarGrupo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const esNuevo = id === 'nuevo';
  const [grupo, setGrupo] = useState<GrupoAtletas>({ id: nuevoId(), nombre: '', atletaIds: [] });
  const [atletas, setAtletas] = useState<Atleta[]>([]);

  useEffect(() => {
    atletasDB.leer().then((a) => setAtletas(a.sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'))));
    if (!esNuevo) gruposDB.leer().then((l) => { const g = l.find((x) => x.id === id); if (g) setGrupo(g); });
  }, [id, esNuevo]);

  function alternar(aid: string) {
    setGrupo((g) => ({ ...g, atletaIds: g.atletaIds.includes(aid) ? g.atletaIds.filter((x) => x !== aid) : [...g.atletaIds, aid] }));
  }

  async function guardar() {
    if (!grupo.nombre.trim()) return avisar('Falta el nombre', 'Ponle un nombre al grupo.');
    await gruposDB.guardar({ ...grupo, nombre: grupo.nombre.trim() });
    router.back();
  }

  async function borrar() {
    if (await confirmar('Borrar grupo', `¿Borrar "${grupo.nombre}"? Los atletas y sus entrenamientos no se borran.`, 'Borrar')) {
      await gruposDB.borrar(grupo.id);
      router.back();
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: esNuevo ? 'Nuevo grupo' : 'Editar grupo' }} />
      <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
        <TextInput
          style={s.input}
          value={grupo.nombre}
          onChangeText={(t) => setGrupo((g) => ({ ...g, nombre: t }))}
          placeholder="Nombre del grupo (ej: Equipo de la mañana)"
          placeholderTextColor={C.suave}
        />
        <Text style={s.h3}>Integrantes ({grupo.atletaIds.length})</Text>
        {atletas.length === 0 && <Text style={s.nota}>Primero agrega atletas en la pestaña Atletas.</Text>}
        {atletas.map((a) => {
          const on = grupo.atletaIds.includes(a.id);
          return (
            <Pressable key={a.id} onPress={() => alternar(a.id)} style={[s.fila, on && s.filaOn]}>
              <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? C.turquesa : C.suave} />
              <Text style={s.nombre}>{a.nombre}</Text>
            </Pressable>
          );
        })}
        <Boton titulo="Guardar grupo" icono="checkmark" onPress={guardar} />
        {!esNuevo && <Boton titulo="Borrar grupo" variante="peligro" onPress={borrar} />}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 10, paddingBottom: 40 },
  input: { backgroundColor: C.panel, color: C.tinta, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, borderWidth: 1, borderColor: C.linea },
  h3: { color: C.tinta, fontSize: 17, fontWeight: '700', marginTop: 8 },
  nota: { color: C.suave, fontSize: 14 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  filaOn: { borderColor: C.turquesa },
  nombre: { color: C.tinta, fontSize: 16 },
});
