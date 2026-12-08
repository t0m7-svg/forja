import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, Vibration, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SelectorEjercicios } from '@/components/SelectorEjercicios';
import { SelectorRPE } from '@/components/SelectorRPE';
import { Boton } from '@/components/ui';
import {
  borrarEnCurso, guardarEnCurso, guardarPreguntarRpe, guardarSesion, leerEjercicios,
  leerEnCurso, leerPreguntarRpe, leerSesiones, nuevoId,
} from '@/lib/almacen';
import { fmtKg, fmtReloj, nombreDe, num, ultimasSeries } from '@/lib/calculos';
import { avisar, confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { colorRpe, fmtRpe } from '@/lib/rpe';
import type { EntrenamientoEnCurso, Ejercicio, Serie, Sesion } from '@/lib/tipos';

export default function PantallaEntrenar() {
  const [ent, setEnt] = useState<EntrenamientoEnCurso | null>(null);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [historial, setHistorial] = useState<Sesion[]>([]);
  const [selector, setSelector] = useState(false);
  const [ahora, setAhora] = useState(Date.now());
  // Descanso: parte solo al marcar ✓. Guarda cuándo termina (ms) y cuánto dura en total (s).
  const [finDescanso, setFinDescanso] = useState<number | null>(null);
  const [totalDescanso, setTotalDescanso] = useState(90);
  const vibro = useRef(false);
  // Serie cuyo RPE se está anotando.
  const [rpeSel, setRpeSel] = useState<{ ei: number; si: number } | null>(null);
  const [preguntarRpe, setPreguntarRpe] = useState(true);

  useEffect(() => {
    (async () => {
      const [e, ej, h, p] = await Promise.all([leerEnCurso(), leerEjercicios(), leerSesiones(), leerPreguntarRpe()]);
      setPreguntarRpe(p);
      if (!e) {
        router.back();
        return;
      }
      setEnt(e);
      setEjercicios(ej);
      setHistorial(h);
    })();
  }, []);

  // Reloj que se actualiza cada segundo.
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const restante = finDescanso ? Math.ceil((finDescanso - ahora) / 1000) : 0;
  useEffect(() => {
    if (finDescanso && restante <= 0 && !vibro.current) {
      vibro.current = true;
      Vibration.vibrate([0, 400, 200, 400]);
      setFinDescanso(null);
    }
  }, [finDescanso, restante]);

  // Cada cambio se guarda al tiro, así no pierdes nada si se cierra la app.
  function actualizar(cambio: (e: EntrenamientoEnCurso) => EntrenamientoEnCurso) {
    setEnt((prev) => {
      if (!prev) return prev;
      const sig = cambio(prev);
      guardarEnCurso(sig);
      return sig;
    });
  }

  function editarSerie(ei: number, si: number, campo: 'kg' | 'reps', valor: string) {
    actualizar((e) => ({
      ...e,
      ejercicios: e.ejercicios.map((x, i) => i !== ei ? x : {
        ...x,
        series: x.series.map((s, j) => (j !== si ? s : { ...s, [campo]: valor.replace(/[^0-9.,]/g, '') })),
      }),
    }));
  }

  function marcarSerie(ei: number, si: number) {
    const original = ent!.ejercicios[ei].series[si];
    const marcando = !original.hecha;
    // Si dejaste un campo vacío, se usa lo que hiciste la vez anterior (el texto gris).
    const ant = ultimasSeries(historial, ent!.ejercicios[ei].ejercicioId)[si];
    const serie = {
      ...original,
      kg: original.kg || (ant ? String(ant.kg).replace('.', ',') : ''),
      reps: original.reps || (ant ? String(ant.reps) : ''),
    };
    if (marcando && num(serie.reps) <= 0) {
      avisar('Faltan las repeticiones', 'Escribe cuántas repeticiones hiciste antes de marcar la serie.');
      return;
    }
    actualizar((e) => ({
      ...e,
      ejercicios: e.ejercicios.map((x, i) => i !== ei ? x : {
        ...x,
        series: x.series.map((s, j) => (j !== si ? s : { ...serie, hecha: marcando })),
      }),
    }));
    if (marcando) {
      vibro.current = false;
      // Descanso sugerido según el ejercicio (multiarticulares pesados: más largo).
      const seg = ejercicios.find((x) => x.id === ent!.ejercicios[ei].ejercicioId)?.descanso || 90;
      setTotalDescanso(seg);
      setFinDescanso(Date.now() + seg * 1000);
      if (preguntarRpe && serie.rpe == null) setRpeSel({ ei, si });
    }
  }

  function ponerRpe(rpe: number | undefined) {
    if (!rpeSel) return;
    const { ei, si } = rpeSel;
    actualizar((e) => ({
      ...e,
      ejercicios: e.ejercicios.map((x, i) => i !== ei ? x : {
        ...x,
        series: x.series.map((s, j) => (j !== si ? s : { ...s, rpe })),
      }),
    }));
    setRpeSel(null);
  }

  function agregarSerie(ei: number) {
    actualizar((e) => ({
      ...e,
      ejercicios: e.ejercicios.map((x, i) => {
        if (i !== ei) return x;
        const ult = x.series[x.series.length - 1];
        return { ...x, series: [...x.series, { kg: ult?.kg ?? '', reps: ult?.reps ?? '', hecha: false }] };
      }),
    }));
  }

  function quitarSerie(ei: number, si: number) {
    actualizar((e) => ({
      ...e,
      ejercicios: e.ejercicios.map((x, i) => (i !== ei ? x : { ...x, series: x.series.filter((_, j) => j !== si) })),
    }));
  }

  async function quitarEjercicio(ei: number) {
    if (!(await confirmar('Quitar ejercicio', `¿Quitar ${nombreDe(ejercicios, ent!.ejercicios[ei].ejercicioId)} de este entrenamiento?`, 'Quitar'))) return;
    actualizar((e) => ({ ...e, ejercicios: e.ejercicios.filter((_, i) => i !== ei) }));
  }

  function moverEjercicio(ei: number, dir: -1 | 1) {
    actualizar((e) => {
      const lista = [...e.ejercicios];
      const j = ei + dir;
      if (j < 0 || j >= lista.length) return e;
      [lista[ei], lista[j]] = [lista[j], lista[ei]];
      return { ...e, ejercicios: lista };
    });
  }

  function agregarEjercicios(ids: string[]) {
    setSelector(false);
    actualizar((e) => ({
      ...e,
      ejercicios: [
        ...e.ejercicios,
        ...ids.map((id) => {
          const u = ultimasSeries(historial, id)[0];
          return { ejercicioId: id, series: [{ kg: u ? String(u.kg).replace('.', ',') : '', reps: u ? String(u.reps) : '', hecha: false }] };
        }),
      ],
    }));
  }

  function cambiarDescanso(delta: number) {
    if (!finDescanso) return;
    setFinDescanso(Math.max(Date.now() + 1000, finDescanso + delta * 1000));
    setTotalDescanso((t) => Math.max(15, t + delta));
  }

  async function terminar() {
    if (!ent) return;
    const ejerciciosHechos = ent.ejercicios
      .map((x) => ({
        ejercicioId: x.ejercicioId,
        series: x.series.filter((s) => s.hecha).map<Serie>((s) => (s.rpe != null ? { kg: num(s.kg), reps: num(s.reps), rpe: s.rpe } : { kg: num(s.kg), reps: num(s.reps) })),
      }))
      .filter((x) => x.series.length > 0);
    const pendientes = ent.ejercicios.reduce((t, x) => t + x.series.filter((s) => !s.hecha).length, 0);

    if (ejerciciosHechos.length === 0) {
      if (await confirmar('No hay series marcadas', 'Marca con ✓ las series que hiciste. ¿Quieres descartar este entrenamiento?', 'Descartar')) {
        await borrarEnCurso();
        router.back();
      }
      return;
    }
    const msj = pendientes > 0
      ? `Hay ${pendientes} ${pendientes === 1 ? 'serie sin marcar que no se guardará' : 'series sin marcar que no se guardarán'}.`
      : '¡Buen trabajo! Se guardará en tu historial.';
    if (!(await confirmar('¿Terminar entrenamiento?', msj, 'Terminar'))) return;

    const sesion: Sesion = {
      id: nuevoId(),
      nombre: ent.nombre.trim() || 'Entrenamiento',
      rutinaId: ent.rutinaId,
      inicio: ent.inicio,
      fin: Date.now(),
      ejercicios: ejerciciosHechos,
    };
    await guardarSesion(sesion);
    await borrarEnCurso();
    router.replace(`/sesion/${sesion.id}`);
  }

  async function descartar() {
    if (await confirmar('Descartar entrenamiento', 'Se borrará todo lo que anotaste en este entrenamiento.', 'Descartar')) {
      await borrarEnCurso();
      router.back();
    }
  }

  if (!ent) return <View style={s.raiz} />;

  const hechas = ent.ejercicios.reduce((t, x) => t + x.series.filter((z) => z.hecha).length, 0);
  const vol = ent.ejercicios.reduce((t, x) => t + x.series.filter((z) => z.hecha).reduce((a, z) => a + num(z.kg) * num(z.reps), 0), 0);

  return (
    <SafeAreaView style={s.raiz} edges={['top', 'bottom']}>
      <View style={[s.cabecera, centrado]}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="chevron-down" size={26} color={C.suave} />
        </Pressable>
        <Text style={s.reloj}>{fmtReloj((ahora - ent.inicio) / 1000)}</Text>
        <Boton titulo="Terminar" onPress={terminar} estilo={{ paddingVertical: 8 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
          <TextInput
            style={s.nombre}
            value={ent.nombre}
            onChangeText={(t) => actualizar((e) => ({ ...e, nombre: t }))}
            placeholder="Nombre del entrenamiento"
            placeholderTextColor={C.suave}
          />
          <Text style={s.resumen}>{hechas} series · {fmtKg(vol)} kg de volumen</Text>

          {ent.ejercicios.map((x, ei) => {
            const anteriores = ultimasSeries(historial, x.ejercicioId);
            return (
              <View key={`${x.ejercicioId}-${ei}`} style={s.bloque}>
                <View style={s.ejCab}>
                  <Pressable style={{ flex: 1 }} onPress={() => router.push(`/ejercicio/${x.ejercicioId}`)}>
                    <Text style={s.ejNombre}>{nombreDe(ejercicios, x.ejercicioId)}</Text>
                  </Pressable>
                  <Pressable onPress={() => moverEjercicio(ei, -1)} hitSlop={6}><Ionicons name="arrow-up" size={18} color={C.suave} /></Pressable>
                  <Pressable onPress={() => moverEjercicio(ei, 1)} hitSlop={6}><Ionicons name="arrow-down" size={18} color={C.suave} /></Pressable>
                  <Pressable onPress={() => quitarEjercicio(ei)} hitSlop={6}><Ionicons name="trash-outline" size={18} color={C.peligro} /></Pressable>
                </View>

                <View style={s.filaTit}>
                  <Text style={[s.th, s.cSerie]}>#</Text>
                  <Text style={[s.th, s.cAnt]}>ANTERIOR</Text>
                  <Text style={[s.th, s.cNum]}>KG</Text>
                  <Text style={[s.th, s.cNum]}>REPS</Text>
                  <Text style={[s.th, s.cRpe]}>RPE</Text>
                  <View style={s.cOk} />
                </View>

                {x.series.map((z, si) => {
                  const ant = anteriores[si];
                  return (
                    <View key={si} style={[s.fila, z.hecha && s.filaHecha]}>
                      <Pressable
                        style={s.cSerie}
                        onLongPress={() => quitarSerie(ei, si)}
                        delayLongPress={400}>
                        <Text style={s.nSerie}>{si + 1}</Text>
                      </Pressable>
                      <Text style={[s.ant, s.cAnt]} numberOfLines={2}>
                        {ant ? `${fmtKg(ant.kg)}×${ant.reps}${ant.rpe != null ? `\n@${fmtRpe(ant.rpe)}` : ''}` : '—'}
                      </Text>
                      <TextInput
                        style={[s.input, s.cNum, z.hecha && s.inputHecho]}
                        value={z.kg}
                        onChangeText={(t) => editarSerie(ei, si, 'kg', t)}
                        keyboardType="decimal-pad"
                        placeholder={ant ? String(ant.kg) : '0'}
                        placeholderTextColor={C.linea}
                        selectTextOnFocus
                      />
                      <TextInput
                        style={[s.input, s.cNum, z.hecha && s.inputHecho]}
                        value={z.reps}
                        onChangeText={(t) => editarSerie(ei, si, 'reps', t)}
                        keyboardType="number-pad"
                        placeholder={ant ? String(ant.reps) : '0'}
                        placeholderTextColor={C.linea}
                        selectTextOnFocus
                      />
                      <Pressable onPress={() => setRpeSel({ ei, si })} style={[s.cRpe, s.rpeBtn]} hitSlop={4}>
                        <Text style={[s.rpeTxt, { color: colorRpe(z.rpe) ?? C.suave }]}>{z.rpe != null ? fmtRpe(z.rpe) : '–'}</Text>
                      </Pressable>
                      <Pressable onPress={() => marcarSerie(ei, si)} style={[s.cOk, s.ok, z.hecha && s.okOn]} hitSlop={4}>
                        <Ionicons name="checkmark" size={20} color={z.hecha ? '#03201d' : C.suave} />
                      </Pressable>
                    </View>
                  );
                })}
                <Pressable onPress={() => agregarSerie(ei)} style={s.masSerie}>
                  <Text style={s.masSerieTxt}>+ Agregar serie</Text>
                </Pressable>
              </View>
            );
          })}

          {ent.ejercicios.length > 0 && (
            <Text style={s.ayuda}>Consejo: mantén presionado el número de una serie para borrarla.</Text>
          )}

          <Boton titulo="Agregar ejercicio" icono="add" variante="secundario" onPress={() => setSelector(true)} />
          <Boton titulo="Descartar entrenamiento" variante="peligro" onPress={descartar} />
        </ScrollView>
      </KeyboardAvoidingView>

      {finDescanso ? (
        <View style={s.descansoOn}>
          <View style={[s.barra, { width: `${Math.max(0, Math.min(100, (restante / totalDescanso) * 100))}%` }]} />
          <View style={[centrado, s.descansoFila]}>
            <View style={{ flex: 1 }}>
              <Text style={s.descansoEtq}>DESCANSO</Text>
              <Text style={s.descansoReloj}>{fmtReloj(restante)}</Text>
            </View>
            <Pressable onPress={() => cambiarDescanso(-15)} style={s.dBtn}><Text style={s.dBtnTxt}>−15</Text></Pressable>
            <Pressable onPress={() => cambiarDescanso(15)} style={s.dBtn}><Text style={s.dBtnTxt}>+15</Text></Pressable>
            <Pressable onPress={() => setFinDescanso(null)} style={[s.dBtn, s.dBtnSaltar]}><Text style={s.dBtnTxt}>Saltar</Text></Pressable>
          </View>
        </View>
      ) : (
        <View style={s.descanso}>
          <View style={[centrado, s.descansoFila]}>
            <Ionicons name="timer-outline" size={18} color={C.suave} />
            <Text style={s.descansoTxt}>El descanso parte solo al marcar ✓ una serie</Text>
          </View>
        </View>
      )}

      <SelectorRPE
        visible={rpeSel != null}
        valor={rpeSel ? ent.ejercicios[rpeSel.ei]?.series[rpeSel.si]?.rpe : undefined}
        titulo={rpeSel ? `${nombreDe(ejercicios, ent.ejercicios[rpeSel.ei]?.ejercicioId ?? '')} · serie ${rpeSel.si + 1}` : ''}
        preguntar={preguntarRpe}
        onPreguntar={(v) => { setPreguntarRpe(v); guardarPreguntarRpe(v); }}
        onElegir={ponerRpe}
        onCerrar={() => setRpeSel(null)}
        descanso={finDescanso ? fmtReloj(restante) : undefined}
      />
      <SelectorEjercicios visible={selector} onCerrar={() => setSelector(false)} onElegir={agregarEjercicios} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: C.fondo },
  cabecera: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  reloj: { color: C.turquesa, fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  cont: { padding: 16, gap: 14, paddingBottom: 60 },
  nombre: { color: C.tinta, fontSize: 24, fontWeight: '800', padding: 0 },
  resumen: { color: C.suave, fontSize: 14, marginTop: -6 },
  bloque: { backgroundColor: C.panel, borderRadius: 16, padding: 12, gap: 6, borderWidth: 1, borderColor: C.linea },
  ejCab: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 4 },
  ejNombre: { color: C.acentoClaro, fontSize: 17, fontWeight: '700' },
  filaTit: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  th: { color: C.suave, fontSize: 11, fontWeight: '700', textAlign: 'center' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, borderRadius: 8 },
  filaHecha: { backgroundColor: C.okSuave },
  cSerie: { width: 30, alignItems: 'center' },
  cRpe: { width: 40 },
  rpeBtn: { height: 34, borderRadius: 8, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
  rpeTxt: { fontSize: 15, fontWeight: '800' },
  cAnt: { flex: 1.2, minWidth: 0 },
  cNum: { flex: 1, minWidth: 0, width: 0 },
  cOk: { width: 34 },
  nSerie: { color: C.tinta, fontWeight: '700', fontSize: 15, textAlign: 'center' },
  ant: { color: C.suave, fontSize: 12, textAlign: 'center' },
  input: { backgroundColor: C.panel2, color: C.tinta, borderRadius: 8, paddingVertical: 8, textAlign: 'center', fontSize: 16, fontWeight: '600' },
  inputHecho: { backgroundColor: 'transparent' },
  ok: { height: 34, borderRadius: 8, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
  okOn: { backgroundColor: C.ok },
  masSerie: { paddingVertical: 10, alignItems: 'center', backgroundColor: C.panel2, borderRadius: 8, marginTop: 4 },
  masSerieTxt: { color: C.tinta, fontWeight: '600' },
  ayuda: { color: C.suave, fontSize: 12, textAlign: 'center' },
  descanso: { paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.linea, backgroundColor: C.panel },
  descansoFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  descansoTxt: { flex: 1, color: C.suave, fontSize: 14 },
  descansoOn: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: C.acentoSuave, borderTopWidth: 2, borderTopColor: C.turquesa, overflow: 'hidden' },
  barra: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: 'rgba(46,230,214,0.16)' },
  descansoEtq: { color: C.turquesa, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  descansoReloj: { color: C.turquesa, fontSize: 30, fontWeight: '800', fontVariant: ['tabular-nums'] },
  dBtnSaltar: { backgroundColor: C.acento },
  dBtn: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: C.panel2, borderRadius: 8 },
  dBtnTxt: { color: C.tinta, fontWeight: '600' },
});
