import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GraficoLinea } from '@/components/GraficoLinea';
import { fmtKg, seriesSesion, volumenSesion } from '@/lib/calculos';
import { C } from '@/lib/estilo';
import type { Sesion } from '@/lib/tipos';

type Metrica = 'volumen' | 'series' | 'minutos';
const METRICAS: { id: Metrica; nombre: string; unidad: string }[] = [
  { id: 'volumen', nombre: 'Volumen', unidad: 'kg' },
  { id: 'series', nombre: 'Series', unidad: 'series' },
  { id: 'minutos', nombre: 'Minutos', unidad: 'min' },
];
const RANGOS = [14, 30];

const DIA = 86400000;
const claveDia = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};
const fmtDia = (ms: number) => new Date(ms).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtCorto = (ms: number) => {
  const d = new Date(ms);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

// Gráfico de líneas y puntos: cuánto entrenaste cada día (volumen = kg × reps, series o minutos).
export function GraficoDiario({ sesiones }: { sesiones: Sesion[] }) {
  const [metrica, setMetrica] = useState<Metrica>('volumen');
  const [rango, setRango] = useState(14);
  const [sel, setSel] = useState<number | null>(null);
  const [modo, setModo] = useState<'linea' | 'dispersion'>('linea');

  const dias = useMemo(() => {
    const porDia: Record<string, number> = {};
    for (const s of sesiones) {
      const v = metrica === 'volumen' ? volumenSesion(s) : metrica === 'series' ? seriesSesion(s) : (s.fin - s.inicio) / 60000;
      const k = claveDia(s.inicio);
      porDia[k] = (porDia[k] ?? 0) + v;
    }
    const hoy = new Date();
    hoy.setHours(12, 0, 0, 0);
    return Array.from({ length: rango }, (_, i) => {
      const ms = hoy.getTime() - (rango - 1 - i) * DIA;
      return { ms, v: Math.round(porDia[claveDia(ms)] ?? 0) };
    });
  }, [sesiones, metrica, rango]);

  const m = METRICAS.find((x) => x.id === metrica)!;
  const conEntreno = dias.filter((d) => d.v > 0);
  const puntos = conEntreno;
  const total = conEntreno.reduce((t, d) => t + d.v, 0);
  const promedio = conEntreno.length ? total / conEntreno.length : 0;
  const elegido = sel != null ? dias[sel] : null;
  const fmt = (n: number) => (metrica === 'volumen' ? fmtKg(n) : String(Math.round(n)));

  return (
    <View style={s.caja}>
      <View style={s.fila}>
        <Text style={s.titulo}>Progreso por día</Text>
        <View style={s.segmento}>
          {RANGOS.map((r) => (
            <Pressable key={r} onPress={() => { setRango(r); setSel(null); }} style={[s.seg, rango === r && s.segOn]}>
              <Text style={[s.segTxt, rango === r && s.segTxtOn]}>{r} días</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={s.segmento}>
        {METRICAS.map((x) => (
          <Pressable key={x.id} onPress={() => { setMetrica(x.id); setSel(null); }} style={[s.seg, { flex: 1 }, metrica === x.id && s.segOn]}>
            <Text style={[s.segTxt, metrica === x.id && s.segTxtOn]}>{x.nombre}</Text>
          </Pressable>
        ))}
      </View>

      {/* Dato principal: el día tocado, o el resumen del período */}
      <View style={s.resumen}>
        {elegido ? (
          <>
            <Text style={s.grande}>{fmt(elegido.v)} <Text style={s.unidad}>{m.unidad}</Text></Text>
            <Text style={s.sub}>{fmtDia(elegido.ms)}{elegido.v === 0 ? ' · descanso' : ''}</Text>
          </>
        ) : (
          <>
            <Text style={s.grande}>{fmt(total)} <Text style={s.unidad}>{m.unidad}</Text></Text>
            <Text style={s.sub}>
              {conEntreno.length} {conEntreno.length === 1 ? 'día' : 'días'} entrenados · promedio {fmt(promedio)} {m.unidad} por día
            </Text>
          </>
        )}
      </View>

      <GraficoLinea
        series={[{ puntos: puntos.map((p) => ({ x: p.ms, y: p.v })), color: C.acento }]}
        modo={modo}
        xMin={dias[0].ms}
        xMax={dias[dias.length - 1].ms}
        desdeCero
        elegido={elegido ? puntos.indexOf(elegido) : null}
        onElegir={(i) => setSel(i == null ? null : dias.indexOf(puntos[i]))}
        fmtY={(n) => (metrica === 'volumen' && n >= 1000 ? `${Math.round(n / 1000)}k` : String(Math.round(n)))}
        etiquetasX={[fmtCorto(dias[0].ms), fmtCorto(dias[Math.floor(dias.length / 2)].ms), 'Hoy']}
      />
      <View style={s.fila}>
        <Text style={[s.nota, { flex: 1, marginRight: 8 }]}>Cada punto es un día entrenado. Toca uno para ver su valor.</Text>
        <View style={s.segmento}>
          {(['linea', 'dispersion'] as const).map((x) => (
            <Pressable key={x} onPress={() => setModo(x)} style={[s.seg, modo === x && s.segOn]}>
              <Text style={[s.segTxt, modo === x && s.segTxtOn]}>{x === 'linea' ? 'Líneas' : 'Puntos'}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Text style={s.nota}>El volumen es la suma de kg × repeticiones de las series hechas.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  caja: { backgroundColor: C.panel, borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: C.linea },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titulo: { color: C.tinta, fontSize: 17, fontWeight: '800' },
  segmento: { flexDirection: 'row', backgroundColor: C.fondo, borderRadius: 10, padding: 3, gap: 3 },
  seg: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, alignItems: 'center' },
  segOn: { backgroundColor: C.acentoSuave },
  segTxt: { color: C.suave, fontSize: 13, fontWeight: '600' },
  segTxtOn: { color: C.tinta },
  resumen: { gap: 2 },
  grande: { color: C.turquesa, fontSize: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  unidad: { color: C.suave, fontSize: 15, fontWeight: '600' },
  sub: { color: C.suave, fontSize: 13, textTransform: 'none' },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17 },
});
