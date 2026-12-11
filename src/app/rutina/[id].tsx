import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { SelectorEjercicios } from '@/components/SelectorEjercicios';
import { Boton } from '@/components/ui';
import { Miniatura } from '@/components/Miniatura';
import { Glosario } from '@/components/Glosario';
import { borrarRutina, guardarRutina, leerEjercicios, leerRutinas, nuevoId } from '@/lib/almacen';
import { nombreDe } from '@/lib/calculos';
import { repsPorDefecto } from '@/lib/ejercicios';
import { CompartirModal } from '@/components/Compartir';
import { type Compartible, prepararRutina } from '@/lib/compartir';
import { avisar, confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import type { Ejercicio, Rutina } from '@/lib/tipos';

// Crear (id = "nueva") o editar una rutina.
export default function EditarRutina() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const esNueva = id === 'nueva';
  const [rutina, setRutina] = useState<Rutina>({ id: nuevoId(), nombre: '', ejercicios: [] });
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [selector, setSelector] = useState(false);
  const [compartir, setCompartir] = useState<Compartible | null>(null);

  useEffect(() => {
    leerEjercicios().then(setEjercicios);
    if (!esNueva) leerRutinas().then((l) => { const r = l.find((x) => x.id === id); if (r) setRutina(r); });
  }, [id, esNueva]);

  function cambiarSeries(i: number, delta: number) {
    setRutina((r) => ({
      ...r,
      ejercicios: r.ejercicios.map((e, j) => (j !== i ? e : { ...e, series: Math.max(1, Math.min(10, e.series + delta)) })),
    }));
  }
  function mover(i: number, dir: -1 | 1) {
    setRutina((r) => {
      const l = [...r.ejercicios];
      const j = i + dir;
      if (j < 0 || j >= l.length) return r;
      [l[i], l[j]] = [l[j], l[i]];
      return { ...r, ejercicios: l };
    });
  }

  async function guardar() {
    if (!rutina.nombre.trim()) return avisar('Falta el nombre', 'Ponle un nombre a la rutina, por ejemplo "Pecho y tríceps".');
    if (rutina.ejercicios.length === 0) return avisar('Sin ejercicios', 'Agrega al menos un ejercicio.');
    await guardarRutina({ ...rutina, nombre: rutina.nombre.trim() });
    router.back();
  }

  async function borrar() {
    if (await confirmar('Borrar rutina', `¿Borrar "${rutina.nombre}"? Tu historial no se borra.`, 'Borrar')) {
      await borrarRutina(rutina.id);
      router.back();
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: esNueva ? 'Nueva rutina' : 'Editar rutina',
          headerRight: esNueva ? undefined : () => (
            <Pressable onPress={borrar} hitSlop={10} style={{ paddingHorizontal: 8 }}>
              <Ionicons name="trash-outline" size={22} color={C.peligro} />
            </Pressable>
          ),
        }}
      />
      <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
        <TextInput
          style={s.nombre}
          value={rutina.nombre}
          onChangeText={(t) => setRutina((r) => ({ ...r, nombre: t }))}
          placeholder="Nombre de la rutina"
          placeholderTextColor={C.suave}
          autoFocus={esNueva}
        />

        <TextInput
          style={s.notaInput}
          value={rutina.nota ?? ''}
          onChangeText={(t) => setRutina((r) => ({ ...r, nota: t || undefined }))}
          placeholder="Nota (descansos, indicaciones…) opcional"
          placeholderTextColor={C.suave}
          multiline
        />

        {rutina.ejercicios.map((e, i) => (
          <View key={`${e.ejercicioId}-${i}`} style={s.fila}>
            <View style={{ gap: 6 }}>
              <Pressable onPress={() => mover(i, -1)} hitSlop={6}><Ionicons name="chevron-up" size={18} color={C.suave} /></Pressable>
              <Pressable onPress={() => mover(i, 1)} hitSlop={6}><Ionicons name="chevron-down" size={18} color={C.suave} /></Pressable>
            </View>
            <Miniatura id={e.ejercicioId} tam={44} />
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Text style={s.ejNom}>{nombreDe(ejercicios, e.ejercicioId)}</Text>
              <Glosario texto={nombreDe(ejercicios, e.ejercicioId)} corto />
              <TextInput
                style={s.reps}
                value={e.reps ?? ''}
                onChangeText={(t) => setRutina((r) => ({ ...r, ejercicios: r.ejercicios.map((x, j) => (j !== i ? x : { ...x, reps: t || undefined })) }))}
                placeholder="Reps o tiempo (ej. 8-12, 30 s)"
                placeholderTextColor={C.suave}
              />
            </View>
            <View style={s.contador}>
              <Pressable onPress={() => cambiarSeries(i, -1)} style={s.cBtn}><Text style={s.cBtnTxt}>−</Text></Pressable>
              <Text style={s.cNum}>{e.series} {e.series === 1 ? 'serie' : 'series'}</Text>
              <Pressable onPress={() => cambiarSeries(i, 1)} style={s.cBtn}><Text style={s.cBtnTxt}>+</Text></Pressable>
            </View>
            <Pressable
              onPress={() => setRutina((r) => ({ ...r, ejercicios: r.ejercicios.filter((_, j) => j !== i) }))}
              hitSlop={6}>
              <Ionicons name="close-circle" size={22} color={C.suave} />
            </Pressable>
          </View>
        ))}

        <Boton titulo="Agregar ejercicios" icono="add" variante="secundario" onPress={() => setSelector(true)} />
        <Boton titulo="Guardar rutina" onPress={guardar} />
        {!esNueva && rutina.ejercicios.length > 0 && (
          <Boton titulo="Compartir con alumnos" icono="share-social-outline" variante="secundario" onPress={async () => setCompartir(await prepararRutina(rutina))} />
        )}
        {!esNueva && <Boton titulo="Borrar rutina" variante="peligro" onPress={borrar} />}
      </ScrollView>

      <SelectorEjercicios
        visible={selector}
        onCerrar={() => setSelector(false)}
        onElegir={(ids) => {
          setSelector(false);
          setRutina((r) => ({ ...r, ejercicios: [...r.ejercicios, ...ids.map((x) => {
            const reps = repsPorDefecto(ejercicios.find((e) => e.id === x));
            return reps ? { ejercicioId: x, series: 3, reps } : { ejercicioId: x, series: 3 };
          })] }));
        }}
      />
      <CompartirModal datos={compartir} onCerrar={() => setCompartir(null)} />
    </>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  nombre: { color: C.tinta, fontSize: 22, fontWeight: '800', borderBottomWidth: 1, borderBottomColor: C.linea, paddingVertical: 10 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.panel, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.linea },
  ejNom: { color: C.tinta, fontSize: 15, fontWeight: '600' },
  reps: { color: C.turquesa, fontSize: 13, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, backgroundColor: C.panel2, minWidth: 0 },
  notaInput: { color: C.tinta, fontSize: 14, lineHeight: 19, padding: 10, borderRadius: 10, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea, minHeight: 44 },
  contador: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cBtn: { width: 30, height: 30, borderRadius: 8, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
  cBtnTxt: { color: C.tinta, fontSize: 18, fontWeight: '700' },
  cNum: { color: C.tinta, fontSize: 13, minWidth: 56, textAlign: 'center' },
});
