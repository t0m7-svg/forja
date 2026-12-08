import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { GraficoDiario } from '@/components/GraficoDiario';
import { Boton, Vacio } from '@/components/ui';
import { leerEjercicios, leerSesiones } from '@/lib/almacen';
import { fmtDuracion, fmtFecha, fmtKg, nombreDe, seriesSesion, volumenSesion } from '@/lib/calculos';
import { avisar, confirmar } from '@/lib/confirmar';
import { borrarDemo, cargarDemo } from '@/lib/demo';
import { C, centrado } from '@/lib/estilo';
import type { Ejercicio, Sesion } from '@/lib/tipos';

export default function Historial() {
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);

  const recargar = useCallback(() => {
    leerSesiones().then(setSesiones);
    leerEjercicios().then(setEjercicios);
  }, []);
  useFocusEffect(recargar);

  const conDemo = sesiones.some((x) => x.id.startsWith('demo-'));

  async function cargarPrueba() {
    const n = await cargarDemo();
    recargar();
    avisar('Plan de prueba cargado', `Se agregaron ${n} entrenamientos de ejemplo (4 semanas) y 3 rutinas "Plan de prueba". Puedes borrarlos cuando quieras al final del Historial.`);
  }
  async function borrarPrueba() {
    const ok = await confirmar('Borrar datos de prueba', 'Se borran solo los entrenamientos y rutinas de ejemplo. Tus datos reales no se tocan.', 'Borrar');
    if (!ok) return;
    await borrarDemo();
    recargar();
  }

  return (
    <FlatList
      data={sesiones}
      keyExtractor={(x) => x.id}
      contentContainerStyle={[{ padding: 16, gap: 12 }, centrado]}
      ListHeaderComponent={sesiones.length > 0 ? <GraficoDiario sesiones={sesiones} /> : undefined}
      ListEmptyComponent={
        <View style={{ gap: 12 }}>
          <Vacio icono="calendar-outline" titulo="Aún no hay entrenamientos" texto="Cuando termines tu primer entrenamiento aparecerá aquí. ¿Quieres probar la app con un plan de 4 semanas de ejemplo?" />
          <Boton titulo="Cargar plan de prueba" icono="flask-outline" onPress={cargarPrueba} />
        </View>
      }
      ListFooterComponent={conDemo ? <Boton titulo="Borrar datos de prueba" icono="trash-outline" variante="peligro" onPress={borrarPrueba} /> : undefined}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push(`/sesion/${item.id}`)} style={s.tarjeta}>
          <Text style={s.fecha}>{fmtFecha(item.inicio)}</Text>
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
  nombre: { color: C.tinta, fontSize: 18, fontWeight: '700' },
  datos: { flexDirection: 'row', gap: 14, marginVertical: 6 },
  dato: { color: C.suave, fontSize: 13 },
  linea: { color: C.tinta, fontSize: 14, opacity: 0.85 },
});
