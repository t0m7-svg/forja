import { useState } from 'react';
import { type LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import { C } from '@/lib/estilo';

export type Punto = { x: number; y: number };
export type Serie = { puntos: Punto[]; color: string; nombre?: string; punteada?: boolean };

/**
 * Gráfico de líneas con puntos (o solo puntos = dispersión), dibujado con SVG.
 * - x puede ser una fecha en ms o un índice; se reparte proporcionalmente entre xMin y xMax.
 * - Se puede tocar cerca de un punto para elegirlo (onElegir devuelve el índice del punto de la 1ª serie).
 */
function escala(min: number, max: number): [number, number] {
  if (max <= min) { max = min + (min === 0 ? 1 : Math.abs(min) * 0.2); min = Math.max(0, min - (max - min)); }
  let paso = (max - min) / 2;
  const pot = 10 ** Math.floor(Math.log10(paso));
  for (;;) {
    const p = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((f) => f * pot).find((x) => x >= paso) ?? 10 * pot;
    const a = Math.floor(min / p) * p;
    if (a + 2 * p >= max) return [a, a + 2 * p];
    paso = p * 1.01;
  }
}

export function GraficoLinea({
  series, alto = 170, modo = 'linea', xMin, xMax, desdeCero = false, elegido, onElegir, fmtY = (n) => String(Math.round(n)), etiquetasX,
}: {
  series: Serie[];
  alto?: number;
  modo?: 'linea' | 'dispersion';
  xMin?: number;
  xMax?: number;
  desdeCero?: boolean;
  elegido?: number | null;
  onElegir?: (i: number | null) => void;
  fmtY?: (n: number) => string;
  etiquetasX?: string[]; // izquierda, centro, derecha
}) {
  const [ancho, setAncho] = useState(0);
  const todos = series.flatMap((s) => s.puntos);
  const IZQ = 40; // espacio para los números del eje Y
  const ARR = 10;
  const ABA = 8;

  const xs = todos.map((p) => p.x);
  const ys = todos.map((p) => p.y);
  const x0 = xMin ?? Math.min(...xs);
  const x1 = xMax ?? Math.max(...xs);
  // Escala con números "redondos": 3 líneas guía separadas por un paso bonito (1; 1,5; 2; 2,5; 3; 4; 5; 6 u 8 × 10ⁿ).
  const yMin = todos.length ? (desdeCero ? 0 : Math.min(...ys)) : 0;
  const yMax = todos.length ? Math.max(...ys) : 1;
  const [y0, y1] = escala(yMin, yMax);

  const w = Math.max(1, ancho - IZQ - 8);
  const h = alto - ARR - ABA;
  const px = (x: number) => IZQ + (x1 === x0 ? w / 2 : ((x - x0) / (x1 - x0)) * w);
  const py = (y: number) => ARR + h - ((y - y0) / (y1 - y0 || 1)) * h;
  const guias = [0, 0.5, 1].map((t) => y0 + (y1 - y0) * t);

  function tocar(lx: number) {
    if (!onElegir || !series[0]?.puntos.length) return;
    let mejor = 0;
    series[0].puntos.forEach((p, i) => {
      if (Math.abs(px(p.x) - lx) < Math.abs(px(series[0].puntos[mejor].x) - lx)) mejor = i;
    });
    onElegir(mejor === elegido ? null : mejor);
  }

  return (
    <View>
      <View
        style={{ height: alto }}
        onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)}>
        {ancho > 0 && (
          <Svg width={ancho} height={alto}>
            {guias.map((g, i) => (
              <Line key={i} x1={IZQ} x2={ancho - 4} y1={py(g)} y2={py(g)} stroke={C.linea} strokeWidth={1} strokeDasharray={i === 0 ? undefined : '4 4'} />
            ))}
            {guias.map((g, i) => (
              <SvgText key={`t${i}`} x={IZQ - 6} y={py(g) + 4} fill={C.suave} fontSize={10} textAnchor="end">{fmtY(g)}</SvgText>
            ))}
            {series.map((s, k) => {
              const ps = [...s.puntos].sort((a, b) => a.x - b.x);
              const d = ps.map((p, i) => `${i ? 'L' : 'M'}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(' ');
              return (
                <G key={k}>
                  {modo === 'linea' && ps.length > 1 && (
                    <Path d={d} stroke={s.color} strokeWidth={2} fill="none" strokeLinejoin="round" strokeDasharray={s.punteada ? '6 5' : undefined} />
                  )}
                  {s.puntos.map((p, i) => {
                    const on = k === 0 && elegido === i;
                    return (
                      <Circle key={i} cx={px(p.x)} cy={py(p.y)} r={on ? 7 : modo === 'dispersion' ? 5 : 4.5}
                        fill={on ? C.turquesa : s.color} stroke={C.panel} strokeWidth={2} />
                    );
                  })}
                </G>
              );
            })}
            {elegido != null && series[0]?.puntos[elegido] && (
              <Line x1={px(series[0].puntos[elegido].x)} x2={px(series[0].puntos[elegido].x)} y1={ARR} y2={ARR + h}
                stroke={C.turquesa} strokeWidth={1} strokeDasharray="3 3" />
            )}
          </Svg>
        )}
        {/* Capa transparente encima para detectar el toque */}
        {onElegir && <Pressable style={StyleSheet.absoluteFill} onPress={(e) => tocar(e.nativeEvent.locationX)} />}
      </View>
      {etiquetasX && (
        <View style={[s.eje, { paddingLeft: IZQ }]}>
          {etiquetasX.map((t, i) => <Text key={i} style={s.ejeTxt}>{t}</Text>)}
        </View>
      )}
      {series.length > 1 && (
        <View style={s.leyenda}>
          {series.filter((x) => x.nombre).map((x) => (
            <View key={x.nombre} style={s.ley}>
              <View style={[s.leyPunto, { backgroundColor: x.color }]} />
              <Text style={s.leyTxt}>{x.nombre}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  eje: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  ejeTxt: { color: C.suave, fontSize: 11 },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 8 },
  ley: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leyPunto: { width: 10, height: 10, borderRadius: 5 },
  leyTxt: { color: C.tinta, fontSize: 12 },
});
