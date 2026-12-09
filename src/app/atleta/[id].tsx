import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { GraficoDiario } from '@/components/GraficoDiario';
import { ResumenAnamnesis } from '@/components/ResumenAnamnesis';
import { SelectorRutina } from '@/components/Selectores';
import { Boton, Tarjeta } from '@/components/ui';
import { atletas as atletasDB, grupos as gruposDB, leerRutinas, leerSesiones } from '@/lib/almacen';
import { fmtDuracion, fmtFecha, fmtKg, seriesSesion, volumenSesion } from '@/lib/calculos';
import { confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { iniciarEntrenamiento, sesionesDe } from '@/lib/iniciar';
import type { Atleta, Rutina, Sesion } from '@/lib/tipos';

// Ficha de un atleta: datos, progreso y sus entrenamientos.
export default function FichaAtleta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [atleta, setAtleta] = useState<Atleta | null>(null);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [elegir, setElegir] = useState(false);

  useEffect(() => {
    atletasDB.leer().then((l) => setAtleta(l.find((a) => a.id === id) ?? null));
    leerSesiones().then((s) => setSesiones(sesionesDe(s, id)));
    leerRutinas().then(setRutinas);
  }, [id]);

  if (!atleta) return <View style={{ flex: 1, backgroundColor: C.fondo }} />;

  function cambiar(c: Partial<Atleta>) {
    const nuevo = { ...atleta!, ...c };
    setAtleta(nuevo);
    atletasDB.guardar(nuevo);
  }

  async function borrar() {
    const ok = await confirmar('Borrar atleta', `¿Borrar a ${atleta!.nombre}? Sus ${sesiones.length} entrenamientos quedarán en el historial sin nombre.`, 'Borrar');
    if (!ok) return;
    await atletasDB.borrar(atleta!.id);
    for (const g of await gruposDB.leer()) {
      if (g.atletaIds.includes(atleta!.id)) await gruposDB.guardar({ ...g, atletaIds: g.atletaIds.filter((x) => x !== atleta!.id) });
    }
    router.back();
  }

  return (
    <>
      <Stack.Screen options={{ title: atleta.nombre }} />
      <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
        <TextInput style={s.nombre} value={atleta.nombre} onChangeText={(t) => cambiar({ nombre: t })} placeholderTextColor={C.suave} />
        <TextInput
          style={s.notas}
          value={atleta.notas ?? ''}
          onChangeText={(t) => cambiar({ notas: t })}
          placeholder="Notas: objetivo, lesiones, disponibilidad…"
          placeholderTextColor={C.suave}
          multiline
        />
        <ResumenAnamnesis a={atleta.anamnesis} atletaId={atleta.id} />
        <Boton titulo={`Entrenar a ${atleta.nombre}`} icono="play" onPress={() => setElegir(true)} />

        {sesiones.length > 0 ? <GraficoDiario sesiones={sesiones} /> : (
          <Text style={s.nota}>Aún no tiene entrenamientos. Cuando entrenes con este atleta, su progreso aparecerá aquí.</Text>
        )}

        {sesiones.map((x) => (
          <Pressable key={x.id} onPress={() => router.push(`/sesion/${x.id}`)}>
            <Tarjeta estilo={{ gap: 4 }}>
              <Text style={s.fecha}>{fmtFecha(x.inicio)}</Text>
              <Text style={s.tit}>{x.nombre}</Text>
              <Text style={s.nota}>⏱ {fmtDuracion(x.fin - x.inicio)} · {fmtKg(volumenSesion(x))} kg · {seriesSesion(x)} series</Text>
            </Tarjeta>
          </Pressable>
        ))}

        <Boton titulo="Borrar atleta" variante="peligro" onPress={borrar} />
      </ScrollView>
      <SelectorRutina
        visible={elegir}
        rutinas={rutinas}
        titulo={`Entrenar a ${atleta.nombre}`}
        onCerrar={() => setElegir(false)}
        onElegir={(r) => { setElegir(false); iniciarEntrenamiento(r ?? undefined, [atleta.id]); }}
      />
    </>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  nombre: { color: C.tinta, fontSize: 24, fontWeight: '800', padding: 0 },
  notas: { backgroundColor: C.panel, color: C.tinta, borderRadius: 12, padding: 12, fontSize: 15, minHeight: 70, textAlignVertical: 'top', borderWidth: 1, borderColor: C.linea },
  nota: { color: C.suave, fontSize: 13 },
  fecha: { color: C.turquesa, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  tit: { color: C.tinta, fontSize: 17, fontWeight: '700' },
});
