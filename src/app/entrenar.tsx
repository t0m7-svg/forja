import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, Vibration, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DescansoPantalla, type Siguiente } from '@/components/DescansoPantalla';
import { EditorDescanso } from '@/components/EditorDescanso';
import { Herramientas } from '@/components/Herramientas';
import { SelectorEjercicios } from '@/components/SelectorEjercicios';
import { SelectorRPE } from '@/components/SelectorRPE';
import { Boton } from '@/components/ui';
import {
  atletas as atletasDB, grupos as gruposDB, planes as planesDB, borrarEnCurso, type DescansoEjercicio, guardarDescansoEjercicio, guardarEnCurso, leerDescansos, guardarPreguntarRpe, guardarSesion, leerEjercicios,
  leerEnCurso, leerPreguntarRpe, leerSesiones, nuevoId,
} from '@/lib/almacen';
import { Miniatura } from '@/components/Miniatura';
import { Glosario } from '@/components/Glosario';
import { fmtKg, fmtReloj, nombreDe, num, ultimasSeries } from '@/lib/calculos';
import { avisar, confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { contextoPlan, RPE_SIN_PLAN, sugerirSerie, textoSemana } from '@/lib/progresion';
import { colorRpe, fmtRpe } from '@/lib/rpe';
import { sesionesDe } from '@/lib/iniciar';
import type { Atleta, EjercicioEnCurso, EntrenamientoEnCurso, Ejercicio, GrupoAtletas, Macrociclo, Serie, Sesion } from '@/lib/tipos';

export default function PantallaEntrenar() {
  const [ent, setEnt] = useState<EntrenamientoEnCurso | null>(null);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [historial, setHistorial] = useState<Sesion[]>([]);
  const [selector, setSelector] = useState(false);
  const [ahora, setAhora] = useState(Date.now());
  // Descanso: parte solo al marcar ✓. Guarda cuándo termina (ms) y cuánto dura en total (s).
  const [finDescanso, setFinDescanso] = useState<number | null>(null);
  const [totalDescanso, setTotalDescanso] = useState(90);
  // Qué descanso corre: entre series o cambio de ejercicio, y de qué ejercicio.
  const [infoDescanso, setInfoDescanso] = useState<{ ei: number; tipo: 'serie' | 'cambio' } | null>(null);
  const [prefDescanso, setPrefDescanso] = useState<Record<string, DescansoEjercicio>>({});
  const [minimizado, setMinimizado] = useState(false);
  const [editarDescanso, setEditarDescanso] = useState<{ ei: number; foco?: 'serie' | 'cambio' } | null>(null);
  const vibro = useRef(false);
  // Serie cuyo RPE se está anotando.
  const [rpeSel, setRpeSel] = useState<{ ei: number; si: number } | null>(null);
  const [preguntarRpe, setPreguntarRpe] = useState(true);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [elegirAtleta, setElegirAtleta] = useState(false);
  const [herramientas, setHerramientas] = useState(false);
  const [planes, setPlanes] = useState<Macrociclo[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);

  useEffect(() => {
    (async () => {
      const [e, ej, h, p, a, d, pl, g] = await Promise.all([leerEnCurso(), leerEjercicios(), leerSesiones(), leerPreguntarRpe(), atletasDB.leer(), leerDescansos(), planesDB.leer(), gruposDB.leer()]);
      setPlanes(pl);
      setGrupos(g);
      setPreguntarRpe(p);
      setPrefDescanso(d);
      setAtletas(a);
      if (!e) {
        salir();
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

  // Descanso de un ejercicio: lo editado en este entrenamiento > lo recordado > el sugerido del ejercicio.
  function descansosDe(x: EjercicioEnCurso) {
    const pref = prefDescanso[x.ejercicioId] ?? {};
    const serie = x.descanso ?? pref.serie ?? ejercicios.find((e) => e.id === x.ejercicioId)?.descanso ?? 90;
    const cambio = x.descansoCambio ?? pref.cambio ?? (serie === 0 ? 0 : Math.max(serie, 120));
    return { serie, cambio };
  }

  function guardarDescansos(ei: number, serie: number, cambio: number) {
    const id = ent!.ejercicios[ei].ejercicioId;
    const poner = (l: EjercicioEnCurso[]) => l.map((x) => (x.ejercicioId === id ? { ...x, descanso: serie, descansoCambio: cambio } : x));
    actualizar((e) => ({ ...e, ejercicios: poner(e.ejercicios), otros: e.otros?.map((o) => ({ ...o, ejercicios: poner(o.ejercicios) })) }));
    setPrefDescanso((m) => ({ ...m, [id]: { serie, cambio } }));
    guardarDescansoEjercicio(id, { serie, cambio });
    // Si está corriendo el descanso de este ejercicio, se ajusta al nuevo tiempo.
    if (finDescanso && infoDescanso?.ei === ei) {
      const nuevo = infoDescanso.tipo === 'serie' ? serie : cambio;
      const inicio = finDescanso - totalDescanso * 1000;
      if (nuevo === 0 || inicio + nuevo * 1000 <= Date.now()) setFinDescanso(null);
      else { setTotalDescanso(nuevo); setFinDescanso(inicio + nuevo * 1000); }
    }
    setEditarDescanso(null);
  }

  // Qué viene después del descanso: la próxima serie sin marcar (o el primer ejercicio que sigue).
  function siguienteTras(ei: number, tipo: 'serie' | 'cambio'): Siguiente | undefined {
    if (!ent) return undefined;
    const carga = (x: EjercicioEnCurso, si: number) => {
      const z = x.series[si];
      const ant = ultimasSeries(hist, x.ejercicioId)[si];
      const sug = sugerido(x, si);
      const kg = z?.kg || (sug ? String(sug.kg).replace('.', ',') : ant ? String(ant.kg) : '');
      const reps = z?.reps || (ant ? String(ant.reps) : '');
      return kg && num(kg) > 0 ? `${kg} kg × ${reps || '?'}` : reps ? `${reps} reps` : undefined;
    };
    if (tipo === 'serie') {
      const x = ent.ejercicios[ei];
      const si = x?.series.findIndex((z) => !z.hecha) ?? -1;
      if (!x || si < 0) return undefined;
      return { etiqueta: 'Siguiente serie', titulo: nombreDe(ejercicios, x.ejercicioId), carga: carga(x, si) };
    }
    const x = ent.ejercicios.slice(ei + 1).find((y) => y.series.some((z) => !z.hecha));
    if (!x) return undefined;
    const si = x.series.findIndex((z) => !z.hecha);
    return { etiqueta: 'Siguiente ejercicio', titulo: nombreDe(ejercicios, x.ejercicioId), carga: carga(x, si) };
  }

  // Historial del atleta que se está mostrando (para la columna Anterior).
  const hist = sesionesDe(historial, ent?.atletaId);
  // Progresión de cargas: qué semana del plan toca y cuántos kg se sugieren en cada serie.
  const semanaPlan = ent ? contextoPlan(planes, grupos, ent.atletaId, ent.rutinaId) : null;
  const rpeObjetivo = semanaPlan?.rpe ?? RPE_SIN_PLAN;
  const sugerido = (x: EjercicioEnCurso, si: number) => {
    const ants = ultimasSeries(hist, x.ejercicioId);
    return sugerirSerie(ants[si] ?? ants[ants.length - 1], rpeObjetivo, x.meta, semanaPlan?.tipo === 'Descarga' || semanaPlan?.tipo === 'Recuperación');
  };
  const nombreAtleta = (id?: string) => (id ? atletas.find((a) => a.id === id)?.nombre ?? 'Atleta' : 'Yo');
  // Todos los que entrenan juntos, en orden fijo (Yo primero, después por nombre).
  const participantes = ent
    ? [{ atletaId: ent.atletaId, ejercicios: ent.ejercicios }, ...(ent.otros ?? [])].sort((a, b) =>
      a.atletaId == null ? -1 : b.atletaId == null ? 1 : nombreAtleta(a.atletaId).localeCompare(nombreAtleta(b.atletaId), 'es'))
    : [];

  // Cambia el atleta que se ve en pantalla (los datos de los demás quedan guardados en "otros").
  function cambiarAtleta(id?: string) {
    setRpeSel(null);
    actualizar((e) => {
      if (e.atletaId === id) return e;
      const otros = [...(e.otros ?? [])];
      const i = otros.findIndex((o) => o.atletaId === id);
      if (i < 0) return e;
      const elegido = otros[i];
      otros[i] = { atletaId: e.atletaId, ejercicios: e.ejercicios };
      return { ...e, atletaId: elegido.atletaId, ejercicios: elegido.ejercicios, otros };
    });
  }

  // Suma un atleta al entrenamiento con los mismos ejercicios y series, usando SUS pesos anteriores.
  function sumarAtleta(id?: string) {
    setElegirAtleta(false);
    const suyo = sesionesDe(historial, id);
    actualizar((e) => ({
      ...e,
      otros: [...(e.otros ?? []), {
        atletaId: id,
        ejercicios: e.ejercicios.map((x) => {
          const ult = ultimasSeries(suyo, x.ejercicioId);
          return {
            ejercicioId: x.ejercicioId,
            meta: x.meta,
            series: x.series.map((s0, i) => {
              const u = ult[i] ?? ult[ult.length - 1];
              return { kg: u ? String(u.kg).replace('.', ',') : '', reps: u ? String(u.reps) : (x.meta ? s0.reps : ''), hecha: false };
            }),
          };
        }),
      }],
    }));
  }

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
    const ant = ultimasSeries(hist, ent!.ejercicios[ei].ejercicioId)[si];
    const sug = sugerido(ent!.ejercicios[ei], si);
    const serie = {
      ...original,
      kg: original.kg || (sug ? String(sug.kg).replace('.', ',') : ant ? String(ant.kg).replace('.', ',') : ''),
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
      // Si con esta serie se terminó el ejercicio y viene otro, corre el descanso de "cambio de ejercicio".
      // Calentamiento y movilidad no tienen descanso (0): se pasa directo al siguiente.
      const x = ent!.ejercicios[ei];
      const ultima = x.series.every((z, j) => j === si || z.hecha) && ei < ent!.ejercicios.length - 1;
      const d = descansosDe(x);
      const seg = ultima ? d.cambio : d.serie;
      if (seg > 0) {
        setTotalDescanso(seg);
        setFinDescanso(Date.now() + seg * 1000);
        setInfoDescanso({ ei, tipo: ultima ? 'cambio' : 'serie' });
        setMinimizado(false);
      } else setFinDescanso(null);
      if (preguntarRpe && serie.rpe == null) setRpeSel({ ei, si });
    }
  }

  function explicarSugerido() {
    avisar(
      'Kilos sugeridos',
      `Se calculan con tu serie de la vez anterior (kg, reps y RPE): con eso se estima tu 1RM de hoy y se busca el peso que te deje ${10 - rpeObjetivo} repeticiones en reserva (RPE ${fmtRpe(rpeObjetivo)}).\n\n`
      + (semanaPlan
        ? `El RPE lo marca tu macrociclo: semana ${semanaPlan.semana}, tipo ${semanaPlan.tipo}. En semanas de carga sube; en descarga baja para recuperar.`
        : 'No tienes un macrociclo activo, así que el objetivo es RPE 8 (exigente, sin llegar al fallo).')
      + '\n\nAnota el RPE de cada serie para que la sugerencia sea más precisa. Si el número gris te sirve, marca ✓ sin escribir nada y se usa ese peso.',
    );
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

  // En grupo, el ejercicio nuevo se agrega a todos los atletas.
  function agregarEjercicios(ids: string[]) {
    setSelector(false);
    const nuevos = (atletaId?: string): EjercicioEnCurso[] => ids.map((id) => {
      const u = ultimasSeries(sesionesDe(historial, atletaId), id)[0];
      return { ejercicioId: id, series: [{ kg: u ? String(u.kg).replace('.', ',') : '', reps: u ? String(u.reps) : '', hecha: false }] };
    });
    actualizar((e) => ({
      ...e,
      ejercicios: [...e.ejercicios, ...nuevos(e.atletaId)],
      otros: e.otros?.map((o) => ({ ...o, ejercicios: [...o.ejercicios, ...nuevos(o.atletaId)] })),
    }));
  }

  function cambiarDescanso(delta: number) {
    if (!finDescanso) return;
    setFinDescanso(Math.max(Date.now() + 1000, finDescanso + delta * 1000));
    setTotalDescanso((t) => Math.max(15, t + delta));
  }

  async function terminar() {
    if (!ent) return;
    const hechosDe = (lista: EjercicioEnCurso[]) => lista
      .map((x) => ({
        ejercicioId: x.ejercicioId,
        series: x.series.filter((s) => s.hecha).map<Serie>((s) => (s.rpe != null ? { kg: num(s.kg), reps: num(s.reps), rpe: s.rpe } : { kg: num(s.kg), reps: num(s.reps) })),
      }))
      .filter((x) => x.series.length > 0);
    const resultados = participantes.map((p) => ({ atletaId: p.atletaId, hechos: hechosDe(p.ejercicios) })).filter((r) => r.hechos.length > 0);
    const pendientes = participantes.reduce((t, p) => t + p.ejercicios.reduce((a, x) => a + x.series.filter((s) => !s.hecha).length, 0), 0);

    if (resultados.length === 0) {
      if (await confirmar('No hay series marcadas', 'Marca con ✓ las series que hiciste. ¿Quieres descartar este entrenamiento?', 'Descartar')) {
        await borrarEnCurso();
        salir();
      }
      return;
    }
    const grupo = participantes.length > 1 ? ` Se guardará un registro para cada atleta (${resultados.map((r) => nombreAtleta(r.atletaId)).join(', ')}).` : '';
    const msj = (pendientes > 0
      ? `Hay ${pendientes} ${pendientes === 1 ? 'serie sin marcar que no se guardará' : 'series sin marcar que no se guardarán'}.`
      : '¡Buen trabajo! Se guardará en el historial.') + grupo;
    if (!(await confirmar('¿Terminar entrenamiento?', msj, 'Terminar'))) return;

    const fin = Date.now();
    const sesiones: Sesion[] = resultados.map((r) => ({
      id: nuevoId(),
      nombre: ent.nombre.trim() || 'Entrenamiento',
      rutinaId: ent.rutinaId,
      ...(r.atletaId ? { atletaId: r.atletaId } : {}),
      inicio: ent.inicio,
      fin,
      ejercicios: r.hechos,
    }));
    for (const s of sesiones) await guardarSesion(s);
    await borrarEnCurso();
    if (sesiones.length === 1) router.replace(`/sesion/${sesiones[0].id}`);
    else router.replace('/historial');
  }

  // Volver a la pantalla anterior. Si no hay "anterior" (por ejemplo, la app se abrió directo
  // en el entrenamiento), router.back() no hace nada y el botón parecía no funcionar:
  // en ese caso vamos al Inicio.
  function salir() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  async function descartar() {
    if (await confirmar('Descartar entrenamiento', 'Se borrará todo lo que anotaste en este entrenamiento.', 'Descartar')) {
      await borrarEnCurso();
      salir();
    }
  }

  if (!ent) return <View style={s.raiz} />;

  const hechas = ent.ejercicios.reduce((t, x) => t + x.series.filter((z) => z.hecha).length, 0);
  const vol = ent.ejercicios.reduce((t, x) => t + x.series.filter((z) => z.hecha).reduce((a, z) => a + num(z.kg) * num(z.reps), 0), 0);

  return (
    <SafeAreaView style={s.raiz} edges={['top', 'bottom']}>
      <View style={[s.cabecera, centrado]}>
        <Pressable onPress={salir} hitSlop={10}>
          <Ionicons name="chevron-down" size={26} color={C.suave} />
        </Pressable>
        <Text style={s.reloj}>{fmtReloj((ahora - ent.inicio) / 1000)}</Text>
        <Pressable onPress={() => setHerramientas(true)} hitSlop={8} style={s.herr}>
          <Ionicons name="calculator" size={18} color={C.turquesa} />
          <Text style={s.herrTxt}>kg↔lb · 1RM</Text>
        </Pressable>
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

          {/* Quién está entrenando: toca un nombre para anotar sus series */}
          {(participantes.length > 1 || atletas.length > 0) && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={s.atletas}>
              {participantes.map((p) => {
                const on = p.atletaId === ent.atletaId;
                const n = p.ejercicios.reduce((t, x) => t + x.series.filter((z) => z.hecha).length, 0);
                const total = p.ejercicios.reduce((t, x) => t + x.series.length, 0);
                return (
                  <Pressable key={p.atletaId ?? 'yo'} onPress={() => cambiarAtleta(p.atletaId)} style={[s.atleta, on && s.atletaOn]}>
                    <Ionicons name={p.atletaId ? 'person' : 'person-circle'} size={16} color={on ? '#fff' : C.suave} />
                    <Text style={[s.atletaTxt, on && { color: '#fff' }]}>{nombreAtleta(p.atletaId)}</Text>
                    <Text style={[s.atletaN, on && { color: C.turquesa }]}>{n}/{total}</Text>
                  </Pressable>
                );
              })}
              {[undefined, ...atletas.map((a) => a.id)].some((id) => !participantes.some((p) => p.atletaId === id)) && (
                <Pressable onPress={() => setElegirAtleta(true)} style={s.atleta}>
                  <Ionicons name="person-add" size={16} color={C.acentoClaro} />
                  <Text style={[s.atletaTxt, { color: C.acentoClaro }]}>Sumar</Text>
                </Pressable>
              )}
            </ScrollView>
          )}

          {ent.ejercicios.map((x, ei) => {
            const anteriores = ultimasSeries(hist, x.ejercicioId);
            return (
              <View key={`${x.ejercicioId}-${ei}`} style={s.bloque}>
                <View style={s.ejCab}>
                  <Pressable onPress={() => router.push(`/ejercicio/${x.ejercicioId}`)}>
                    <Miniatura id={x.ejercicioId} tam={48} />
                  </Pressable>
                  <Pressable style={{ flex: 1 }} onPress={() => router.push(`/ejercicio/${x.ejercicioId}`)}>
                    <Text style={s.ejNombre}>{nombreDe(ejercicios, x.ejercicioId)}</Text>
                    {x.meta ? <Text style={s.meta}>Objetivo: {x.meta}</Text> : null}
                    <Glosario texto={nombreDe(ejercicios, x.ejercicioId)} corto />
                  </Pressable>
                  <Pressable onPress={() => moverEjercicio(ei, -1)} hitSlop={6}><Ionicons name="arrow-up" size={18} color={C.suave} /></Pressable>
                  <Pressable onPress={() => moverEjercicio(ei, 1)} hitSlop={6}><Ionicons name="arrow-down" size={18} color={C.suave} /></Pressable>
                  <Pressable onPress={() => quitarEjercicio(ei)} hitSlop={6}><Ionicons name="trash-outline" size={18} color={C.peligro} /></Pressable>
                </View>

                {(() => {
                  const si = Math.max(0, x.series.findIndex((z) => !z.hecha));
                  const sug = sugerido(x, si);
                  if (!sug || x.series.every((z) => z.hecha)) return null;
                  return (
                    <Pressable onPress={explicarSugerido} style={s.sugerido} hitSlop={4}>
                      <Ionicons name="trending-up" size={15} color={C.acentoClaro} />
                      <Text style={s.sugeridoTxt}>
                        Sugerido hoy <Text style={s.sugeridoNum}>{fmtKg(sug.kg)} kg × {sug.reps}</Text> a RPE {fmtRpe(sug.rpe)}
                        {semanaPlan ? `\n${textoSemana(semanaPlan)}` : ''}
                      </Text>
                      <Ionicons name="help-circle-outline" size={15} color={C.suave} />
                    </Pressable>
                  );
                })()}

                <Pressable onPress={() => setEditarDescanso({ ei })} style={s.descEj} hitSlop={4}>
                  <Ionicons name="timer-outline" size={15} color={C.turquesa} />
                  <Text style={s.descEjTxt}>
                    Entre series <Text style={s.descEjNum}>{descansosDe(x).serie ? fmtReloj(descansosDe(x).serie) : 'sin'}</Text>
                    {'  ·  '}Al cambiar <Text style={s.descEjNum}>{descansosDe(x).cambio ? fmtReloj(descansosDe(x).cambio) : 'sin'}</Text>
                  </Text>
                  <Ionicons name="pencil" size={13} color={C.suave} />
                </Pressable>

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
                        placeholder={sugerido(x, si) ? fmtKg(sugerido(x, si)!.kg) : ant ? String(ant.kg) : '0'}
                        placeholderTextColor={sugerido(x, si) ? '#6f5a99' : C.linea}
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
                        <Ionicons name="checkmark" size={20} color={z.hecha ? C.sobreTurquesa : C.suave} />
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

      {finDescanso && !minimizado && infoDescanso && (
        <DescansoPantalla
          restante={restante}
          total={totalDescanso}
          tipo={infoDescanso.tipo}
          siguiente={siguienteTras(infoDescanso.ei, infoDescanso.tipo)}
          onMenos={() => cambiarDescanso(-15)}
          onMas={() => cambiarDescanso(15)}
          onSaltar={() => setFinDescanso(null)}
          onEditar={() => setEditarDescanso({ ei: infoDescanso.ei, foco: infoDescanso.tipo })}
          onMinimizar={() => setMinimizado(true)}
        />
      )}

      {finDescanso ? (
        <Pressable style={s.descansoOn} onPress={() => setMinimizado(false)}>
          <View style={[s.barra, { width: `${Math.max(0, Math.min(100, (restante / totalDescanso) * 100))}%` }]} />
          <View style={[centrado, s.descansoFila]}>
            <Pressable style={{ flex: 1 }} onPress={() => setMinimizado(false)}>
              <Text style={s.descansoEtq} numberOfLines={1}>
                {infoDescanso?.tipo === 'cambio' ? `CAMBIO → ${nombreDe(ejercicios, ent.ejercicios[infoDescanso.ei + 1]?.ejercicioId ?? '').toUpperCase()}` : 'DESCANSO'}
              </Text>
              <Text style={s.descansoReloj}>{fmtReloj(restante)} <Ionicons name="expand" size={14} color={C.suave} /></Text>
            </Pressable>
            <Pressable onPress={() => cambiarDescanso(-15)} style={s.dBtn}><Text style={s.dBtnTxt}>−15</Text></Pressable>
            <Pressable onPress={() => cambiarDescanso(15)} style={s.dBtn}><Text style={s.dBtnTxt}>+15</Text></Pressable>
            <Pressable onPress={() => setFinDescanso(null)} style={[s.dBtn, s.dBtnSaltar]}><Text style={s.dBtnTxt}>Saltar</Text></Pressable>
          </View>
        </Pressable>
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
      <Modal visible={elegirAtleta} transparent animationType="fade" onRequestClose={() => setElegirAtleta(false)}>
        <Pressable style={s.fondoModal} onPress={() => setElegirAtleta(false)}>
          <View style={s.modal}>
            <Text style={s.modalTit}>Sumar al entrenamiento</Text>
            {[undefined, ...atletas.map((a) => a.id)].filter((id) => !participantes.some((p) => p.atletaId === id)).map((id) => (
              <Pressable key={id ?? 'yo'} onPress={() => sumarAtleta(id)} style={s.modalFila}>
                <Ionicons name="person-add-outline" size={18} color={C.acentoClaro} />
                <Text style={s.modalTxt}>{nombreAtleta(id)}</Text>
              </Pressable>
            ))}
            <Text style={s.ayuda}>Cada atleta anota sus propios kg, reps y RPE. Crea atletas en la pestaña Atletas.</Text>
          </View>
        </Pressable>
      </Modal>
      <EditorDescanso
        visible={editarDescanso != null}
        nombre={editarDescanso ? nombreDe(ejercicios, ent.ejercicios[editarDescanso.ei]?.ejercicioId ?? '') : ''}
        serie={editarDescanso && ent.ejercicios[editarDescanso.ei] ? descansosDe(ent.ejercicios[editarDescanso.ei]).serie : 90}
        cambio={editarDescanso && ent.ejercicios[editarDescanso.ei] ? descansosDe(ent.ejercicios[editarDescanso.ei]).cambio : 120}
        foco={editarDescanso?.foco}
        onCerrar={() => setEditarDescanso(null)}
        onGuardar={(a, b) => editarDescanso && guardarDescansos(editarDescanso.ei, a, b)}
      />
      <Herramientas visible={herramientas} onCerrar={() => setHerramientas(false)} />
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
  sugerido: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: C.acentoSuave, marginBottom: 6 },
  sugeridoTxt: { flex: 1, color: C.suave, fontSize: 13, lineHeight: 18 },
  sugeridoNum: { color: C.tinta, fontWeight: '800' },
  meta: { color: C.turquesa, fontSize: 13, fontWeight: '700', marginTop: 2 },
  descEj: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 12, backgroundColor: C.panel2 },
  descEjTxt: { color: C.suave, fontSize: 12 },
  descEjNum: { color: C.turquesa, fontWeight: '800' },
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
  herr: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  herrTxt: { color: C.tinta, fontSize: 12, fontWeight: '700' },
  atletas: { gap: 8 },
  ayuda2: { color: C.suave, fontSize: 12, marginTop: 2 },
  atleta: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  atletaOn: { backgroundColor: C.acento, borderColor: C.acentoClaro },
  atletaTxt: { color: C.tinta, fontWeight: '700', fontSize: 14 },
  atletaN: { color: C.suave, fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  fondoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 6, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 420, alignSelf: 'center' },
  modalTit: { color: C.tinta, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  modalFila: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.linea },
  modalTxt: { color: C.tinta, fontSize: 16 },
});
