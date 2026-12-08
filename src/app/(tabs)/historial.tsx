import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { GraficoDiario } from '@/components/GraficoDiario';
import { Vacio } from '@/components/ui';
import { leerEjercicios, leerSesiones } from '@/lib/almacen';
import { fmtDuracion, fmtFecha, fmtKg, nombreDe, seriesSesion, volumenSesion } from '@/lib/calculos';
import { C, centrado } from '@/lib/estilo';
import type { Ejercicio, Sesion } from '@/lib/tipos';

export default function Historial() {
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);

  useFocusEffect(useCallback(() => {
    leerSesiones().then(setSesiones);
    leerEjercicios().then(setEjercicios);
  }, []));

  return (
    <FlatList
      data={sesiones}
      keyExtractor={(x) => x.id}
      contentContainerStyle={[{ padding: 16, gap: 12 }, centrado]}
      ListHeaderComponent={sesiones.length > 0 ? <GraficoDiario sesiones={sesiones} /> : undefined}
      ListEmptyComponent={<Vacio icono="calendar-outline" titulo="Aún no hay entrenamientos" texto="Cuando termines tu primer entrenamiento aparecerá aquí." />}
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
