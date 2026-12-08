import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Boton, Tarjeta } from '@/components/ui';
import { atletas as atletasDB, borrarSesion, leerEjercicios, leerSesiones } from '@/lib/almacen';
import { fmtDuracion, fmtFecha, fmtKg, nombreDe, seriesSesion, unoRM, volumenSesion } from '@/lib/calculos';
import { confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { colorRpe, fmtRpe, rirDe } from '@/lib/rpe';
import { sesionesDe } from '@/lib/iniciar';
import type { Ejercicio, Sesion } from '@/lib/tipos';

export default function DetalleSesion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [todas, setTodas] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [atleta, setAtleta] = useState<string | null>(null);

  useEffect(() => {
    leerSesiones().then((l) => { setTodas(l); setSesion(l.find((x) => x.id === id) ?? null); });
    leerEjercicios().then(setEjercicios);
    Promise.all([leerSesiones(), atletasDB.leer()]).then(([l, a]) => {
      const aid = l.find((x) => x.id === id)?.atletaId;
      setAtleta(aid ? a.find((x) => x.id === aid)?.nombre ?? 'Atleta' : null);
    });
  }, [id]);

  if (!sesion) return null;

  // ¿Es récord? Comparamos el mejor 1RM estimado con todas las sesiones anteriores.
  function esRecord(ejercicioId: string, valor: number) {
    // Solo se compara con el mismo atleta.
    const previos = sesionesDe(todas, sesion!.atletaId)
      .filter((x) => x.inicio < sesion!.inicio)
      .flatMap((x) => x.ejercicios.filter((e) => e.ejercicioId === ejercicioId).flatMap((e) => e.series));
    return previos.length > 0 && valor > Math.max(...previos.map(unoRM));
  }

  async function borrar() {
    if (await confirmar('Borrar entrenamiento', 'Se quitará de tu historial. No se puede deshacer.', 'Borrar')) {
      await borrarSesion(sesion!.id);
      router.back();
    }
  }

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]}>
      <Text style={s.fecha}>{fmtFecha(sesion.inicio)}{atleta ? `  ·  ${atleta}` : ''}</Text>
      <Text style={s.nombre}>{sesion.nombre}</Text>
      <View style={s.datos}>
        <Dato n={fmtDuracion(sesion.fin - sesion.inicio)} t="Duración" />
        <Dato n={`${fmtKg(volumenSesion(sesion))} kg`} t="Volumen" />
        <Dato n={String(seriesSesion(sesion))} t="Series" />
      </View>

      {sesion.ejercicios.map((e) => {
        const mejor = Math.max(...e.series.map(unoRM));
        const record = esRecord(e.ejercicioId, mejor);
        return (
          <Tarjeta key={e.ejercicioId} estilo={{ gap: 6 }}>
            <View style={s.ejCab}>
              <Text style={s.ejNom} onPress={() => router.push(`/ejercicio/${e.ejercicioId}`)}>{nombreDe(ejercicios, e.ejercicioId)}</Text>
              {record && <Text style={s.record}>🏆 Récord</Text>}
            </View>
            {e.series.map((x, i) => (
              <View key={i} style={s.filaSerie}>
                <Text style={s.serie}>{i + 1}.  {fmtKg(x.kg)} kg × {x.reps}</Text>
                {x.rpe != null && (
                  <Text style={[s.rpe, { color: colorRpe(x.rpe) }]}>RPE {fmtRpe(x.rpe)} · RIR {rirDe(x.rpe)}</Text>
                )}
              </View>
            ))}
          </Tarjeta>
        );
      })}

      <Boton titulo="Borrar entrenamiento" variante="peligro" onPress={borrar} />
    </ScrollView>
  );
}

function Dato({ n, t }: { n: string; t: string }) {
  return (
    <View style={s.dato}>
      <Text style={s.datoN}>{n}</Text>
      <Text style={s.datoT}>{t}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  fecha: { color: C.turquesa, fontSize: 14, fontWeight: '700', textTransform: 'capitalize' },
  nombre: { color: C.tinta, fontSize: 26, fontWeight: '800' },
  datos: { flexDirection: 'row', gap: 10 },
  dato: { flex: 1, backgroundColor: C.panel, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.linea },
  datoN: { color: C.turquesa, fontSize: 17, fontWeight: '800' },
  datoT: { color: C.suave, fontSize: 12, marginTop: 2 },
  ejCab: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ejNom: { color: C.acentoClaro, fontSize: 17, fontWeight: '700', flexShrink: 1 },
  record: { color: '#ffd166', fontSize: 13, fontWeight: '700' },
  serie: { color: C.tinta, fontSize: 15, fontVariant: ['tabular-nums'] },
  filaSerie: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rpe: { fontSize: 13, fontWeight: '700' },
});
