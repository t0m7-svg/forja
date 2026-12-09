import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { GraficoLinea } from '@/components/GraficoLinea';
import { ResumenAnamnesis } from '@/components/ResumenAnamnesis';
import { Boton, Tarjeta } from '@/components/ui';
import { guardarPerfil, leerEjercicios, leerPerfil, leerSesiones, PERFIL_VACIO } from '@/lib/almacen';
import { fmtKg, num } from '@/lib/calculos';
import { confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { sesionesDe } from '@/lib/iniciar';
import { estadoRitmo, imc, progresoFuerza, RANGOS, ritmoSemanal, semanaActividad, TEXTO_OBJETIVO } from '@/lib/progreso';
import { type Ejercicio, OBJETIVOS, type Perfil, type Sesion } from '@/lib/tipos';

const fmtCorto = (ms: number) => `${new Date(ms).getDate()}/${new Date(ms).getMonth() + 1}`;
const signo = (n: number) => (n > 0 ? '+' : '') + fmtKg(n);

// Perfil de quien usa la app: datos corporales y progreso según su objetivo.
export default function PantallaPerfil() {
  const [p, setP] = useState<Perfil>(PERFIL_VACIO);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [peso, setPeso] = useState('');
  const [cintura, setCintura] = useState('');
  const [grasa, setGrasa] = useState('');

  useFocusEffect(useCallback(() => {
    leerPerfil().then(setP);
    leerSesiones().then((s) => setSesiones(sesionesDe(s)));
    leerEjercicios().then(setEjercicios);
  }, []));

  function cambiar(c: Partial<Perfil>) {
    setP((x) => {
      const n = { ...x, ...c };
      guardarPerfil(n);
      return n;
    });
  }

  function registrar() {
    const kg = num(peso);
    if (kg <= 0) return;
    const hoy = new Date().toDateString();
    const reg = { fecha: Date.now(), peso: kg, ...(num(cintura) > 0 ? { cintura: num(cintura) } : {}), ...(num(grasa) > 0 ? { grasa: num(grasa) } : {}) };
    // Un registro por día: si ya anotaste hoy, se reemplaza.
    cambiar({ registros: [...p.registros.filter((r) => new Date(r.fecha).toDateString() !== hoy), reg].sort((a, b) => a.fecha - b.fecha) });
    setPeso(''); setCintura(''); setGrasa('');
  }

  const regs = [...p.registros].sort((a, b) => a.fecha - b.fecha);
  const ultimo = regs[regs.length - 1];
  const primero = regs[0];
  const ritmo = ritmoSemanal(regs);
  const estado = ritmo ? estadoRitmo(p.objetivo, ritmo.pct) : null;
  const rango = RANGOS[p.objetivo];
  const fuerza = progresoFuerza(sesiones);
  const act = semanaActividad(sesiones, (id) => ejercicios.find((e) => e.id === id)?.categorias ?? []);
  const indice = ultimo && p.estatura ? imc(ultimo.peso, p.estatura) : null;
  const conCintura = regs.filter((r) => r.cintura);
  const ejes = (l: { fecha: number }[]) => (l.length ? [fmtCorto(l[0].fecha), '', fmtCorto(l[l.length - 1].fecha)] : undefined);

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
      {/* ---------- Datos ---------- */}
      <View style={s.cabecera}>
        <View style={s.avatar}><Ionicons name="person" size={30} color={C.acentoClaro} /></View>
        <TextInput style={s.nombre} value={p.nombre} onChangeText={(t) => cambiar({ nombre: t })} placeholder="Tu nombre" placeholderTextColor={C.suave} />
      </View>
      <View style={s.datos}>
        <Campo etq="Estatura (cm)" valor={p.estatura} onCambio={(n) => cambiar({ estatura: n })} />
        <Campo etq="Edad" valor={p.edad} onCambio={(n) => cambiar({ edad: n })} />
        <Campo etq="Peso meta (kg)" valor={p.pesoMeta} onCambio={(n) => cambiar({ pesoMeta: n })} />
      </View>
      <View style={s.chips}>
        {(['Hombre', 'Mujer'] as const).map((x) => (
          <Pressable key={x} onPress={() => cambiar({ sexo: p.sexo === x ? undefined : x })} style={[s.chip, p.sexo === x && s.chipOn]}>
            <Text style={[s.chipTxt, p.sexo === x && { color: '#fff' }]}>{x}</Text>
          </Pressable>
        ))}
      </View>

      {/* ---------- Resumen corporal ---------- */}
      <View style={s.grid}>
        <Dato n={ultimo ? `${fmtKg(ultimo.peso)} kg` : '—'} t="Peso actual" />
        <Dato n={ultimo && primero && regs.length > 1 ? `${signo(ultimo.peso - primero.peso)} kg` : '—'} t="Desde el inicio" />
        <Dato n={indice ? fmtKg(indice.v) : '—'} t={indice ? `IMC · ${indice.cat}` : 'IMC (falta estatura)'} />
        <Dato n={ultimo && p.pesoMeta ? `${fmtKg(Math.abs(ultimo.peso - p.pesoMeta))} kg` : '—'} t="Para tu meta" />
      </View>
      {indice && <Text style={s.nota}>El IMC no distingue músculo de grasa: en personas musculosas puede marcar "sobrepeso" sin serlo. Mira también la cintura.</Text>}

      {/* ---------- Objetivo ---------- */}
      <Text style={s.h2}>Mi objetivo</Text>
      <View style={s.chips}>
        {OBJETIVOS.map((o) => (
          <Pressable key={o} onPress={() => cambiar({ objetivo: o })} style={[s.chip, p.objetivo === o && s.chipOn]}>
            <Text style={[s.chipTxt, p.objetivo === o && { color: '#fff' }]}>{o}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.nota}>{TEXTO_OBJETIVO[p.objetivo]}</Text>

      <ResumenAnamnesis a={p.anamnesis} />

      <Tarjeta estilo={{ gap: 10 }}>
        <Text style={s.h3}>¿Cómo voy?</Text>
        {(p.objetivo === 'Perder grasa' || p.objetivo === 'Ganar masa muscular') && (
          ritmo ? (
            <>
              <Text style={[s.grande, { color: estado?.ok ? C.turquesa : '#f5b544' }]}>
                {signo(Math.round(ritmo.pct * 100) / 100)}% <Text style={s.unidad}>por semana ({signo(Math.round(ritmo.kg * 100) / 100)} kg)</Text>
              </Text>
              {rango && <Text style={s.sub}>Rango recomendado: {signo(rango[0])}% a {signo(rango[1])}% por semana</Text>}
              {estado && <Text style={[s.estado, { color: estado.ok ? C.turquesa : '#f5b544' }]}>{estado.ok ? '✓ ' : '⚠ '}{estado.texto}</Text>}
            </>
          ) : <Text style={s.sub}>Anota tu peso 2-3 veces por semana (en ayunas, misma hora) durante al menos 10 días para ver tu ritmo.</Text>
        )}
        {(p.objetivo === 'Aumentar fuerza' || p.objetivo === 'Rendimiento deportivo' || p.objetivo === 'Ganar masa muscular' || p.objetivo === 'Perder grasa') && (
          fuerza.length > 0 ? (
            <View style={{ gap: 6 }}>
              <Text style={s.etq}>{p.objetivo === 'Perder grasa' ? 'MANTÉN TU FUERZA' : '1RM ESTIMADO · ÚLTIMAS 4 SEMANAS'}</Text>
              {fuerza.map((f) => (
                <View key={f.id} style={s.fila}>
                  <Text style={s.filaNom}>{f.nombre}</Text>
                  <Text style={s.filaVal}>{fmtKg(f.actual || f.total)} kg</Text>
                  {f.cambio != null && <Text style={[s.filaCambio, { color: f.cambio >= 0 ? C.turquesa : C.peligro }]}>{signo(Math.round(f.cambio * 10) / 10)}%</Text>}
                  {ultimo && <Text style={s.filaRel}>{fmtKg(Math.round(((f.actual || f.total) / ultimo.peso) * 100) / 100)}× peso</Text>}
                </View>
              ))}
              <Text style={s.nota}>El % compara con las 4 semanas anteriores. "× peso" es la fuerza relativa.</Text>
            </View>
          ) : <Text style={s.sub}>Haz sentadilla, press de banca, peso muerto o press militar para ver tu progreso de fuerza.</Text>
        )}
        <View style={s.grid}>
          <Dato n={String(act.sesiones)} t="Entrenamientos (7 días)" />
          <Dato n={`${act.minutos} min`} t={p.objetivo === 'Salud general' ? `de 150 min (OMS)` : 'Minutos (7 días)'} />
          {p.objetivo === 'Rendimiento deportivo' && <Dato n={String(act.potencia)} t="Sesiones de potencia" />}
          {p.objetivo === 'Ganar masa muscular' && <Dato n={String(act.series)} t="Series (7 días)" />}
          {p.objetivo === 'Salud general' && <Dato n={`${act.dias}/2`} t="Días de fuerza (OMS)" />}
        </View>
      </Tarjeta>

      {/* ---------- Registrar ---------- */}
      <Text style={s.h2}>Registrar medidas</Text>
      <View style={s.datos}>
        <Entrada etq="Peso (kg)" valor={peso} onCambio={setPeso} />
        <Entrada etq="Cintura (cm)" valor={cintura} onCambio={setCintura} />
        <Entrada etq="% grasa" valor={grasa} onCambio={setGrasa} />
      </View>
      <Boton titulo="Guardar medidas de hoy" icono="add" onPress={registrar} deshabilitado={num(peso) <= 0} />

      {regs.length > 1 && (
        <Tarjeta estilo={{ gap: 6 }}>
          <Text style={s.h3}>Peso</Text>
          <GraficoLinea
            series={[
              { puntos: regs.map((r) => ({ x: r.fecha, y: r.peso })), color: C.acento, nombre: 'Peso (kg)' },
              ...(p.pesoMeta ? [{ puntos: [{ x: regs[0].fecha, y: p.pesoMeta }, { x: regs[regs.length - 1].fecha, y: p.pesoMeta }], color: C.turquesa, nombre: 'Meta', punteada: true }] : []),
            ]}
            fmtY={(n) => fmtKg(Math.round(n * 10) / 10)}
            etiquetasX={ejes(regs)}
          />
        </Tarjeta>
      )}
      {conCintura.length > 1 && (
        <Tarjeta estilo={{ gap: 6 }}>
          <Text style={s.h3}>Cintura (cm)</Text>
          <GraficoLinea series={[{ puntos: conCintura.map((r) => ({ x: r.fecha, y: r.cintura! })), color: C.turquesa }]} etiquetasX={ejes(conCintura)} alto={130} />
        </Tarjeta>
      )}

      {regs.slice(-8).reverse().map((r) => (
        <View key={r.fecha} style={s.reg}>
          <Text style={s.regFecha}>{new Date(r.fecha).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}</Text>
          <Text style={s.regVal}>{fmtKg(r.peso)} kg{r.cintura ? ` · ${fmtKg(r.cintura)} cm` : ''}{r.grasa ? ` · ${fmtKg(r.grasa)}%` : ''}{r.demo ? ' · ejemplo' : ''}</Text>
          <Pressable hitSlop={8} onPress={async () => {
            if (await confirmar('Borrar registro', '¿Borrar esta medición?', 'Borrar')) cambiar({ registros: p.registros.filter((x) => x.fecha !== r.fecha) });
          }}>
            <Ionicons name="trash-outline" size={18} color={C.suave} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

function Campo({ etq, valor, onCambio }: { etq: string; valor?: number; onCambio: (n?: number) => void }) {
  const [txt, setTxt] = useState<string | null>(null);
  return (
    <View style={s.campo}>
      <Text style={s.etq}>{etq.toUpperCase()}</Text>
      <TextInput
        style={s.input}
        value={txt ?? (valor != null ? String(valor).replace('.', ',') : '')}
        onChangeText={setTxt}
        onEndEditing={() => { if (txt != null) { onCambio(num(txt) > 0 ? num(txt) : undefined); setTxt(null); } }}
        onBlur={() => { if (txt != null) { onCambio(num(txt) > 0 ? num(txt) : undefined); setTxt(null); } }}
        keyboardType="decimal-pad"
        placeholder="—"
        placeholderTextColor={C.suave}
      />
    </View>
  );
}

function Entrada({ etq, valor, onCambio }: { etq: string; valor: string; onCambio: (t: string) => void }) {
  return (
    <View style={s.campo}>
      <Text style={s.etq}>{etq.toUpperCase()}</Text>
      <TextInput style={s.input} value={valor} onChangeText={onCambio} keyboardType="decimal-pad" placeholder="—" placeholderTextColor={C.suave} />
    </View>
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
  cont: { padding: 16, gap: 12, paddingBottom: 48 },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.acentoSuave, borderWidth: 1, borderColor: C.acento, alignItems: 'center', justifyContent: 'center' },
  nombre: { flex: 1, minWidth: 0, color: C.tinta, fontSize: 24, fontWeight: '800', padding: 0 },
  datos: { flexDirection: 'row', gap: 8 },
  campo: { flex: 1, minWidth: 0, gap: 4 },
  etq: { color: C.suave, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  input: { backgroundColor: C.panel, color: C.tinta, borderRadius: 10, paddingVertical: 10, fontSize: 18, fontWeight: '700', textAlign: 'center', borderWidth: 1, borderColor: C.linea, width: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  chipOn: { backgroundColor: C.acento, borderColor: C.acentoClaro },
  chipTxt: { color: C.tinta, fontSize: 13, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dato: { width: '48%', flexGrow: 1, backgroundColor: C.panel, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.linea },
  datoN: { color: C.turquesa, fontSize: 20, fontWeight: '800' },
  datoT: { color: C.suave, fontSize: 12, marginTop: 2 },
  h2: { color: C.tinta, fontSize: 20, fontWeight: '800', marginTop: 8 },
  h3: { color: C.tinta, fontSize: 16, fontWeight: '800' },
  sub: { color: C.suave, fontSize: 13, lineHeight: 18 },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17 },
  grande: { fontSize: 26, fontWeight: '800' },
  unidad: { color: C.suave, fontSize: 14, fontWeight: '600' },
  estado: { fontSize: 14, fontWeight: '700' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  filaNom: { flex: 1, color: C.tinta, fontSize: 14 },
  filaVal: { color: C.tinta, fontWeight: '800', fontVariant: ['tabular-nums'] },
  filaCambio: { width: 56, textAlign: 'right', fontWeight: '700', fontVariant: ['tabular-nums'] },
  filaRel: { width: 70, textAlign: 'right', color: C.suave, fontSize: 12 },
  reg: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.linea },
  regFecha: { color: C.acentoClaro, width: 64, fontWeight: '700' },
  regVal: { flex: 1, color: C.tinta },
});
