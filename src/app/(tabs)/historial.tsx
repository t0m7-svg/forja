import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { GraficoDiario } from '@/components/GraficoDiario';
import { FiltroAtleta } from '@/components/Selectores';
import { Boton, Vacio } from '@/components/ui';
import { atletas as atletasDB, leerEjercicios, leerSesiones } from '@/lib/almacen';
import { fmtDuracion, fmtFecha, fmtKg, nombreDe, seriesSesion, volumenSesion } from '@/lib/calculos';
import { avisar, confirmar } from '@/lib/confirmar';
import { borrarDemo, cargarDemo } from '@/lib/demo';
import { C, centrado } from '@/lib/estilo';
import { sesionesDe } from '@/lib/iniciar';
import type { Atleta, Ejercicio, Sesion } from '@/lib/tipos';

export default function Historial() {
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [quien, setQuien] = useState<string | undefined | 'todos'>('todos');

  const recargar = useCallback(() => {
    leerSesiones().then(setSesiones);
    leerEjercicios().then(setEjercicios);
    atletasDB.leer().then(setAtletas);
  }, []);
  useFocusEffect(recargar);

  const lista = quien === 'todos' ? sesiones : sesionesDe(sesiones, quien);
  const nombreAtleta = (id?: string) => (id ? atletas.find((a) => a.id === id)?.nombre ?? 'Atleta' : null);
  const conDemo = sesiones.some((x) => x.id.startsWith('demo-'));

  async function cargarPrueba() {
    const n = await cargarDemo();
    recargar();
    avisar('Plan de prueba cargado', `Se agregaron ${n} entrenamientos tuyos de ejemplo (4 semanas), 3 rutinas, 2 atletas con su grupo y un macrociclo de fuerza (pestaña Inicio). Puedes borrarlos al final del Historial.`);
  }
  async function borrarPrueba() {
    const ok = await confirmar('Borrar datos de prueba', 'Se borran solo los entrenamientos, rutinas, atletas y planes de ejemplo. Tus datos reales no se tocan.', 'Borrar');
    if (!ok) return;
    await borrarDemo();
    recargar();
  }

  return (
    <FlatList
      data={lista}
      keyExtractor={(x) => x.id}
      contentContainerStyle={[{ padding: 16, gap: 12 }, centrado]}
      ListHeaderComponent={sesiones.length > 0 ? (
        <View style={{ gap: 12 }}>
          {atletas.length > 0 && <FiltroAtleta atletas={atletas} valor={quien} onCambiar={setQuien} />}
          {lista.length > 0 ? <GraficoDiario sesiones={lista} /> : <Text style={s.dato}>No hay entrenamientos de este atleta.</Text>}
        </View>
      ) : undefined}
      ListEmptyComponent={sesiones.length > 0 ? undefined : (
        <View style={{ gap: 12 }}>
          <Vacio icono="calendar-outline" titulo="Aún no hay entrenamientos" texto="Cuando termines tu primer entrenamiento aparecerá aquí. ¿Quieres probar la app con un plan de 4 semanas de ejemplo?" />
          <Boton titulo="Cargar plan de prueba" icono="flask-outline" onPress={cargarPrueba} />
        </View>
      )}
      ListFooterComponent={conDemo ? (
        <View style={{ gap: 10 }}>
          <Boton titulo="Recargar datos de prueba (con fechas de hoy)" icono="refresh" variante="secundario" onPress={cargarPrueba} />
          <Boton titulo="Borrar datos de prueba" icono="trash-outline" variante="peligro" onPress={borrarPrueba} />
        </View>
      ) : undefined}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push(`/sesion/${item.id}`)} style={s.tarjeta}>
          <Text style={s.fecha}>
            {fmtFecha(item.inicio)}
            {nombreAtleta(item.atletaId) && <Text style={s.atleta}>{`  ·  ${nombreAtleta(item.atletaId)}`}</Text>}
          </Text>
          <Text style={s.nombre}>{item.nombre}</Text>
          <View style={s.datos}>
            <Text style={s.dato}>⏱ {fmtDuracion(item.fin - item.inicio)}</Text>
            <Text style={s.dato}>🏋 {fmtKg(volumenSesion(item))} kg</Text>
            <Text style={s.dato}>{seriesSesion(item)} series</Text>
          </View>
          {item.ejercicios.slice(0, 4).map((e) => (
            <Text key={e.ejercicioId} style={s.linea} numberOfLines={1}>
              {e.series.length} × {nombreDe(ejercicios, e.ejercicioId)}
            </Text>
          ))}
          {item.ejercicios.length > 4 && <Text style={s.linea}>y {item.ejercicios.length - 4} más…</Text>}
        </Pressable>
      )}
    />
  );
}

const s = StyleSheet.create({
  tarjeta: { backgroundColor: C.panel, borderRadius: 16, padding: 16, gap: 4, borderWidth: 1, borderColor: C.linea },
  fecha: { color: C.turquesa, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  atleta: { color: C.acentoClaro, textTransform: 'none' },
  nombre: { color: C.tinta, fontSize: 18, fontWeight: '700' },
  datos: { flexDirection: 'row', gap: 14, marginVertical: 6 },
  dato: { color: C.suave, fontSize: 13 },
  linea: { color: C.tinta, fontSize: 14, opacity: 0.85 },
});
