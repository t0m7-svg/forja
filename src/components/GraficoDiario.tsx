import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
const ALTO = 150;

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

// Gráfico de barras: cuánto entrenaste cada día (volumen = kg × reps, series o minutos).
export function GraficoDiario({ sesiones }: { sesiones: Sesion[] }) {
  const [metrica, setMetrica] = useState<Metrica>('volumen');
  const [rango, setRango] = useState(14);
  const [sel, setSel] = useState<number | null>(null);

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
  const tope = Math.max(1, ...dias.map((d) => d.v));
  const conEntreno = dias.filter((d) => d.v > 0);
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

      <View style={s.grafico}>
        <View style={s.guia}>
          <Text style={s.guiaTxt}>{fmt(tope)}</Text>
        </View>
        <View style={s.barras}>
          {dias.map((d, i) => {
            const on = sel === i;
            return (
              <Pressable key={d.ms} onPress={() => setSel(on ? null : i)} style={s.col} hitSlop={2}>
                {d.v > 0 ? (
                  <View style={[s.barra, { height: Math.max(4, (d.v / tope) * ALTO) }, on && s.barraOn]} />
                ) : (
                  <View style={[s.vacio, on && { backgroundColor: C.suave }]} />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={s.eje}>
        <Text style={s.ejeTxt}>{fmtCorto(dias[0].ms)}</Text>
        <Text style={s.ejeTxt}>{fmtCorto(dias[Math.floor(dias.length / 2)].ms)}</Text>
        <Text style={s.ejeTxt}>Hoy</Text>
      </View>
      <Text style={s.nota}>Toca una barra para ver ese día. El volumen es la suma de kg × repeticiones de las series hechas.</Text>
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
  grafico: { height: ALTO + 18, justifyContent: 'flex-end' },
  guia: { position: 'absolute', top: 18, left: 0, right: 0, borderTopWidth: 1, borderTopColor: C.linea, borderStyle: 'dashed' },
  guiaTxt: { position: 'absolute', right: 0, top: -16, color: C.suave, fontSize: 10 },
  barras: { flexDirection: 'row', alignItems: 'flex-end', height: ALTO, gap: 2, borderBottomWidth: 1, borderBottomColor: C.linea },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  barra: { width: '100%', maxWidth: 22, backgroundColor: C.acento, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  barraOn: { backgroundColor: C.turquesa },
  vacio: { width: 4, height: 2, borderRadius: 1, backgroundColor: C.linea },
  eje: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
  ejeTxt: { color: C.suave, fontSize: 11 },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17 },
});
