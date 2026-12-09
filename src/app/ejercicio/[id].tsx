import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GraficoLinea } from '@/components/GraficoLinea';
import { Boton, Tarjeta } from '@/components/ui';
import { FiltroAtleta } from '@/components/Selectores';
import { atletas as atletasDB, leerEjercicios, leerSesiones } from '@/lib/almacen';
import { fmtFecha, fmtKg, fmtReloj, unoRM, volumen } from '@/lib/calculos';
import { C, centrado } from '@/lib/estilo';
import { IMAGENES } from '@/lib/imagenes';
import { NOMBRE_FASE, TEXTO_FASE } from '@/lib/calentamiento';
import { colorRpe, fmtRpe } from '@/lib/rpe';
import { sesionesDe } from '@/lib/iniciar';
import { type Atleta, CATEGORIAS, type Ejercicio, type Serie, type Sesion } from '@/lib/tipos';

type Registro = { fecha: number; series: Serie[] };

// Técnica, músculos, récords y progreso de un ejercicio.
export default function DetalleEjercicio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ej, setEj] = useState<Ejercicio | null>(null);
  const [regs, setRegs] = useState<Registro[]>([]);
  const [todas, setTodas] = useState<Sesion[]>([]);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [quien, setQuien] = useState<string | undefined | 'todos'>(undefined);
  const [foto, setFoto] = useState(0);
  const [sel, setSel] = useState<number | null>(null);

  useEffect(() => {
    leerEjercicios().then((l) => setEj(l.find((e) => e.id === id) ?? null));
    leerSesiones().then(setTodas);
    atletasDB.leer().then(setAtletas);
  }, [id]);

  // Récords del atleta elegido (por defecto, tú).
  useEffect(() => {
    const ss = sesionesDe(todas, quien === 'todos' ? undefined : quien);
    setRegs(ss.flatMap((x) => x.ejercicios.filter((e) => e.ejercicioId === id).map((e) => ({ fecha: x.inicio, series: e.series }))));
    setSel(null);
  }, [todas, quien, id]);

  // Alterna entre la foto inicial y la final, como una animación simple.
  const imgs = id ? IMAGENES[id] : undefined;
  useEffect(() => {
    if (!imgs) return;
    const t = setInterval(() => setFoto((f) => 1 - f), 1200);
    return () => clearInterval(t);
  }, [imgs]);

  // Abre el video de técnica elegido para este ejercicio (o una búsqueda si es un ejercicio propio).
  function verVideo() {
    if (ej?.video) return Linking.openURL(`https://www.youtube.com/watch?v=${ej.video}`);
    const q = encodeURIComponent(`${ej?.nombre ?? ''} técnica correcta`);
    Linking.openURL(`https://www.youtube.com/results?search_query=${q}`);
  }

  const series = regs.flatMap((r) => r.series);
  const maxPeso = series.length ? Math.max(...series.map((x) => x.kg)) : 0;
  const max1RM = series.length ? Math.max(...series.map(unoRM)) : 0;
  const maxReps = series.length ? Math.max(...series.map((x) => x.reps)) : 0;
  const maxVol = regs.length ? Math.max(...regs.map((r) => volumen(r.series))) : 0;

  // Gráfico de líneas: mejor 1RM estimado y peso máximo de las últimas 20 sesiones (de más antigua a más reciente).
  const puntos = regs.slice(0, 20).reverse().map((r) => ({
    fecha: r.fecha, v: Math.max(...r.series.map(unoRM)), kg: Math.max(...r.series.map((x) => x.kg)),
  }));
  const fmtCorto = (ms: number) => `${new Date(ms).getDate()}/${new Date(ms).getMonth() + 1}`;

  return (
    <>
      <Stack.Screen options={{ title: ej?.nombre ?? 'Ejercicio' }} />
      <ScrollView contentContainerStyle={[s.cont, centrado]}>
        {imgs && (
          <Pressable onPress={() => setFoto((f) => 1 - f)} style={s.fotoCaja}>
            <Image source={imgs[foto]} style={s.foto} contentFit="contain" transition={250} />
            <Text style={s.fotoEtq}>{foto === 0 ? 'Inicio' : 'Final'}</Text>
          </Pressable>
        )}

        {ej && (
          <Tarjeta estilo={{ gap: 10 }}>
            <Text style={s.meta}>{ej.grupo} · {ej.equipo}{ej.descanso ? ` · descanso sugerido ${fmtReloj(ej.descanso)}` : ''}</Text>
            {ej.fase && (
              <View style={s.fase}>
                <Text style={s.faseTit}>{NOMBRE_FASE[ej.fase]}</Text>
                <Text style={s.nota}>{TEXTO_FASE[ej.fase]}</Text>
              </View>
            )}
            <View style={s.chips}>
              {ej.categorias.map((c) => <Text key={c} style={s.chip}>{CATEGORIAS.find((x) => x.id === c)?.nombre ?? c}</Text>)}
            </View>
            {ej.primarios.length > 0 && (
              <View style={{ gap: 6 }}>
                <Text style={s.etq}>Músculos principales</Text>
                <View style={s.chips}>
                  {ej.primarios.map((m) => <Text key={m} style={[s.chip, s.chipPri]}>{m}</Text>)}
                </View>
              </View>
            )}
            {ej.secundarios.length > 0 && (
              <View style={{ gap: 6 }}>
                <Text style={s.etq}>Músculos secundarios</Text>
                <View style={s.chips}>
                  {ej.secundarios.map((m) => <Text key={m} style={s.chip}>{m}</Text>)}
                </View>
              </View>
            )}
          </Tarjeta>
        )}

        {ej?.tecnica && (
          <Tarjeta estilo={{ gap: 8 }}>
            <Text style={s.h3}>Cómo hacerlo</Text>
            {ej.tecnica.map((t, i) => (
              <View key={i} style={s.paso}>
                <Text style={s.pasoN}>{i + 1}</Text>
                <Text style={s.pasoTxt}>{t}</Text>
              </View>
            ))}
          </Tarjeta>
        )}

        {ej && <Boton titulo={ej.video ? 'Ver video de técnica' : 'Buscar videos de técnica'} icono="logo-youtube" variante="secundario" onPress={verVideo} />}

        <Text style={s.h3}>{quien ? `Récords de ${atletas.find((a) => a.id === quien)?.nombre ?? ''}` : 'Tus récords'}</Text>
        {atletas.length > 0 && <FiltroAtleta atletas={atletas} valor={quien} onCambiar={setQuien} conTodos={false} />}
        {regs.length === 0 ? (
          <Text style={s.nota}>Cuando hagas este ejercicio verás aquí tus récords y tu progreso.</Text>
        ) : (
          <>
            <View style={s.grid}>
              <Dato n={`${fmtKg(maxPeso)} kg`} t="Mayor peso" />
              <Dato n={`${fmtKg(max1RM)} kg`} t="1RM estimado" />
              <Dato n={String(maxReps)} t="Más reps" />
              <Dato n={`${fmtKg(maxVol)} kg`} t="Mejor volumen" />
            </View>

            <Tarjeta estilo={{ gap: 10 }}>
              <Text style={s.h3}>Progreso (1RM estimado)</Text>
              <GraficoLinea
                series={[
                  { puntos: puntos.map((p, k) => ({ x: k, y: p.v })), color: C.acento, nombre: '1RM estimado' },
                  { puntos: puntos.map((p, k) => ({ x: k, y: p.kg })), color: C.turquesa, nombre: 'Peso máximo', punteada: true },
                ]}
                elegido={sel}
                onElegir={setSel}
                etiquetasX={puntos.length ? [fmtCorto(puntos[0].fecha), '', fmtCorto(puntos[puntos.length - 1].fecha)] : undefined}
              />
              {sel != null && puntos[sel] && (
                <Text style={s.sel}>
                  {fmtFecha(puntos[sel].fecha)}: 1RM {fmtKg(puntos[sel].v)} kg · peso máximo {fmtKg(puntos[sel].kg)} kg
                </Text>
              )}
              <Text style={s.nota}>
                El 1RM estimado es el peso que podrías levantar una sola vez (fórmula de Epley). Si anotas el RPE, se suman
                las repeticiones en reserva y la estimación es más precisa.
              </Text>
            </Tarjeta>

            <Text style={s.h3}>Historial</Text>
            {regs.map((r, i) => (
              <Tarjeta key={i} estilo={{ gap: 4, padding: 12 }}>
                <Text style={s.fecha}>{fmtFecha(r.fecha)}</Text>
                <View style={s.chips}>
                  {r.series.map((x, j) => (
                    <Text key={j} style={s.series}>
                      {fmtKg(x.kg)}×{x.reps}
                      {x.rpe != null && <Text style={{ color: colorRpe(x.rpe), fontSize: 13 }}> @{fmtRpe(x.rpe)}</Text>}
                    </Text>
                  ))}
                </View>
              </Tarjeta>
            ))}
          </>
        )}
        {imgs && <Text style={s.credito}>Imágenes: Free Exercise DB (dominio público).</Text>}
      </ScrollView>
    </>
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
  fotoCaja: { borderRadius: 16, overflow: 'hidden', backgroundColor: C.panel },
  foto: { width: '100%', aspectRatio: 3 / 2, maxHeight: 420 },
  fotoEtq: { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  meta: { color: C.suave, fontSize: 14 },
  etq: { color: C.suave, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { color: C.tinta, fontSize: 13, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.linea, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, overflow: 'hidden' },
  chipPri: { backgroundColor: C.acento, color: '#ffffff', fontWeight: '700' },
  paso: { flexDirection: 'row', gap: 10 },
  pasoN: { color: C.turquesa, fontWeight: '800', fontSize: 15, width: 16 },
  pasoTxt: { flex: 1, color: C.tinta, fontSize: 14, lineHeight: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  dato: { width: '48%', flexGrow: 1, backgroundColor: C.panel, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.linea },
  datoN: { color: C.turquesa, fontSize: 20, fontWeight: '800' },
  datoT: { color: C.suave, fontSize: 12, marginTop: 2 },
  h3: { color: C.tinta, fontSize: 17, fontWeight: '700' },
  fase: { backgroundColor: C.acentoSuave, borderRadius: 10, padding: 10, gap: 4, borderWidth: 1, borderColor: C.acento },
  faseTit: { color: C.turquesa, fontSize: 14, fontWeight: '800' },
  sel: { color: C.turquesa, fontSize: 13, fontWeight: '700' },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17 },
  fecha: { color: C.acentoClaro, fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
  series: { color: C.tinta, fontSize: 15, fontVariant: ['tabular-nums'] },
  credito: { color: C.suave, fontSize: 11, textAlign: 'center', marginTop: 8 },
});
