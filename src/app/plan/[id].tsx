import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { GraficoLinea } from '@/components/GraficoLinea';
import { SelectorRutina } from '@/components/Selectores';
import { Boton, Tarjeta } from '@/components/ui';
import { atletas as atletasDB, grupos as gruposDB, leerRutinas, leerSesiones, planes as planesDB } from '@/lib/almacen';
import { CompartirModal } from '@/components/Compartir';
import { type Compartible, prepararPlan } from '@/lib/compartir';
import { confirmar } from '@/lib/confirmar';
import { C, centrado } from '@/lib/estilo';
import { iniciarEntrenamiento } from '@/lib/iniciar';
import {
  colorMeso, DIAS_CORTOS, diasHechos, nuevoMicro, personasDe, semanaActual, semanas, TIPOS_MESO, TIPOS_MICRO,
} from '@/lib/periodizacion';
import type { Atleta, GrupoAtletas, Macrociclo, Mesociclo, Microciclo, Rutina, Sesion } from '@/lib/tipos';

const fmtSem = (ms: number) => new Date(ms).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });

// Editor de un macrociclo con sus mesociclos y microciclos.
export default function EditarPlan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [plan, setPlan] = useState<Macrociclo | null>(null);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [abierto, setAbierto] = useState<string | null>(null); // microciclo expandido
  const [compartir, setCompartir] = useState<Compartible | null>(null);
  const [dia, setDia] = useState<{ microId: string; d: number } | null>(null); // día a elegir rutina

  useEffect(() => {
    planesDB.leer().then((l) => {
      const p = l.find((x) => x.id === id) ?? null;
      setPlan(p);
      const n = p ? semanaActual(p) : null;
      if (p && n != null) setAbierto(semanas(p)[n].micro.id);
    });
    leerRutinas().then(setRutinas);
    atletasDB.leer().then(setAtletas);
    gruposDB.leer().then(setGrupos);
    leerSesiones().then(setSesiones);
  }, [id]);

  if (!plan) return <View style={{ flex: 1, backgroundColor: C.fondo }} />;

  // Cada cambio se guarda de inmediato.
  function cambiar(f: (p: Macrociclo) => Macrociclo) {
    setPlan((p) => {
      if (!p) return p;
      const n = f(p);
      planesDB.guardar(n);
      return n;
    });
  }
  const cambiarMeso = (mid: string, f: (m: Mesociclo) => Mesociclo) =>
    cambiar((p) => ({ ...p, mesociclos: p.mesociclos.map((m) => (m.id === mid ? f(m) : m)) }));
  const cambiarMicro = (uid: string, f: (u: Microciclo) => Microciclo) =>
    cambiar((p) => ({ ...p, mesociclos: p.mesociclos.map((m) => ({ ...m, microciclos: m.microciclos.map((u) => (u.id === uid ? f(u) : u)) })) }));

  const sem = semanas(plan);
  const actual = semanaActual(plan);
  const personas = personasDe(plan, grupos);
  // Nombre corto para la casilla del día ("Plan de prueba · Torso" → "Torso").
  const nombreRutina = (rid: string | null) => (rid ? (rutinas.find((r) => r.id === rid)?.nombre ?? '?').split(' · ').pop()! : null);

  async function borrarPlan() {
    if (await confirmar('Borrar plan', `¿Borrar "${plan!.nombre}"? Tus entrenamientos no se borran.`, 'Borrar')) {
      await planesDB.borrar(plan!.id);
      router.back();
    }
  }

  function moverInicio(semanasDelta: number) {
    cambiar((p) => {
      const d = new Date(p.inicio);
      d.setDate(d.getDate() + semanasDelta * 7);
      return { ...p, inicio: d.getTime() };
    });
  }

  const opcionesPara: { clave: string; nombre: string; para?: Macrociclo['para'] }[] = [
    { clave: 'yo', nombre: 'Yo' },
    ...grupos.map((g) => ({ clave: 'g' + g.id, nombre: `👥 ${g.nombre}`, para: { tipo: 'grupo' as const, id: g.id } })),
    ...atletas.map((a) => ({ clave: 'a' + a.id, nombre: a.nombre, para: { tipo: 'atleta' as const, id: a.id } })),
  ];
  const claveActual = !plan.para ? 'yo' : (plan.para.tipo === 'grupo' ? 'g' : 'a') + plan.para.id;

  return (
    <>
      <Stack.Screen options={{ title: 'Macrociclo' }} />
      <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
        <TextInput style={s.titulo} value={plan.nombre} onChangeText={(t) => cambiar((p) => ({ ...p, nombre: t }))} />
        <TextInput
          style={s.objetivo}
          value={plan.objetivo}
          onChangeText={(t) => cambiar((p) => ({ ...p, objetivo: t }))}
          placeholder="Objetivo del macrociclo (ej: competir el 15 de marzo)"
          placeholderTextColor={C.suave}
          multiline
        />

        {opcionesPara.length > 1 && (
          <View style={{ gap: 6 }}>
            <Text style={s.etq}>PARA QUIÉN</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 8 }}>
              {opcionesPara.map((o) => (
                <Pressable key={o.clave} onPress={() => cambiar((p) => ({ ...p, para: o.para }))} style={[s.chip, claveActual === o.clave && s.chipOn]}>
                  <Text style={[s.chipTxt, claveActual === o.clave && { color: '#fff' }]}>{o.nombre}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={s.inicio}>
          <Pressable onPress={() => moverInicio(-1)} hitSlop={8} style={s.flecha}><Ionicons name="chevron-back" size={20} color={C.tinta} /></Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={s.etq}>EMPIEZA EL LUNES</Text>
            <Text style={s.fecha}>{new Date(plan.inicio).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
            <Text style={s.sub}>{sem.length} semanas · termina {sem.length ? fmtSem(sem[sem.length - 1].inicio + 6 * 86400000) : '—'}</Text>
          </View>
          <Pressable onPress={() => moverInicio(1)} hitSlop={8} style={s.flecha}><Ionicons name="chevron-forward" size={20} color={C.tinta} /></Pressable>
        </View>

        {/* Línea de tiempo: un bloque por mesociclo, del ancho de sus semanas */}
        <View style={s.linea}>
          {plan.mesociclos.map((m) => (
            <View key={m.id} style={[s.bloque, { flex: Math.max(1, m.microciclos.length), backgroundColor: colorMeso(m.tipo) }]}>
              <Text style={s.bloqueTxt} numberOfLines={1}>{m.nombre}</Text>
            </View>
          ))}
        </View>

        {/* Curvas de carga planificada (dos gráficos, cada uno con su escala) */}
        {sem.length > 1 && (
          <Tarjeta estilo={{ gap: 6 }}>
            <Text style={s.h3}>Volumen planificado (% de lo habitual)</Text>
            <GraficoLinea
              alto={120}
              series={[{ puntos: sem.map((w) => ({ x: w.n, y: w.micro.volumen })), color: C.acento }]}
              elegido={actual}
              fmtY={(n) => `${Math.round(n)}%`}
              etiquetasX={['S1', `S${Math.ceil(sem.length / 2)}`, `S${sem.length}`]}
            />
            <Text style={[s.h3, { marginTop: 8 }]}>Intensidad objetivo (RPE)</Text>
            <GraficoLinea
              alto={110}
              series={[{ puntos: sem.map((w) => ({ x: w.n, y: w.micro.rpe })), color: C.turquesa }]}
              elegido={actual}
              fmtY={(n) => n.toFixed(1).replace('.', ',')}
              etiquetasX={['S1', `S${Math.ceil(sem.length / 2)}`, `S${sem.length}`]}
            />
            <Text style={s.sub}>
              Lo típico: el volumen sube dentro de cada bloque y cae en la descarga; la intensidad sube de un bloque a otro
              mientras el volumen baja. {actual != null ? 'El punto turquesa es esta semana.' : ''}
            </Text>
          </Tarjeta>
        )}

        {plan.mesociclos.map((m, mi) => {
          const info = TIPOS_MESO.find((t) => t.id === m.tipo)!;
          return (
            <Tarjeta key={m.id} estilo={{ gap: 10, borderLeftWidth: 4, borderLeftColor: colorMeso(m.tipo) }}>
              <View style={s.cab}>
                <Text style={s.mesoN}>M{mi + 1}</Text>
                <TextInput style={s.mesoNombre} value={m.nombre} onChangeText={(t) => cambiarMeso(m.id, (x) => ({ ...x, nombre: t }))} />
                <Pressable
                  hitSlop={8}
                  onPress={async () => {
                    if (await confirmar('Quitar mesociclo', `¿Quitar "${m.nombre}" y sus ${m.microciclos.length} semanas?`, 'Quitar')) {
                      cambiar((p) => ({ ...p, mesociclos: p.mesociclos.filter((x) => x.id !== m.id) }));
                    }
                  }}>
                  <Ionicons name="trash-outline" size={18} color={C.peligro} />
                </Pressable>
              </View>
              <View style={s.chips}>
                {TIPOS_MESO.map((t) => (
                  <Pressable key={t.id} onPress={() => cambiarMeso(m.id, (x) => ({ ...x, tipo: t.id }))}
                    style={[s.chip, m.tipo === t.id && { backgroundColor: t.color, borderColor: t.color }]}>
                    <Text style={[s.chipTxt, m.tipo === t.id && { color: '#0b0712' }]}>{t.id}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={s.sub}>{info.texto}</Text>
              <TextInput
                style={s.objetivoMeso}
                value={m.objetivo ?? ''}
                onChangeText={(t) => cambiarMeso(m.id, (x) => ({ ...x, objetivo: t }))}
                placeholder="Objetivo del bloque (ej: fuerza máxima, 3-6 reps)"
                placeholderTextColor={C.suave}
              />

              {m.microciclos.map((u, wi) => {
                const w = sem.find((x) => x.micro.id === u.id)!;
                const abiertoEste = abierto === u.id;
                const planificados = u.dias.filter(Boolean).length;
                const hechos = diasHechos(w.inicio, sesiones, personas);
                const pasada = w.inicio + 7 * 86400000 <= Date.now();
                const esHoy = actual === w.n;
                return (
                  <View key={u.id} style={[s.micro, esHoy && s.microHoy]}>
                    <Pressable onPress={() => setAbierto(abiertoEste ? null : u.id)} style={s.microCab}>
                      <View style={{ width: 54 }}>
                        <Text style={s.microN}>S{w.n + 1}</Text>
                        <Text style={s.microF}>{fmtSem(w.inicio)}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.microTipo}>{u.tipo}{esHoy && <Text style={s.hoyTag}>  ESTA SEMANA</Text>}</Text>
                        <Text style={s.sub}>Vol {u.volumen}% · RPE {String(u.rpe).replace('.', ',')} · {planificados} días</Text>
                      </View>
                      {(pasada || esHoy) && planificados > 0 && (
                        <Text style={[s.cumple, { color: hechos >= planificados ? C.turquesa : C.suave }]}>{hechos}/{planificados}</Text>
                      )}
                      <Ionicons name={abiertoEste ? 'chevron-up' : 'chevron-down'} size={18} color={C.suave} />
                    </Pressable>

                    {abiertoEste && (
                      <View style={{ gap: 10, marginTop: 8 }}>
                        <View style={s.chips}>
                          {TIPOS_MICRO.map((t) => (
                            <Pressable key={t.id} onPress={() => cambiarMicro(u.id, (x) => ({ ...x, tipo: t.id }))} style={[s.chipS, u.tipo === t.id && s.chipOn]}>
                              <Text style={[s.chipTxtS, u.tipo === t.id && { color: '#fff' }]}>{t.id}</Text>
                            </Pressable>
                          ))}
                        </View>
                        <Text style={s.sub}>{TIPOS_MICRO.find((t) => t.id === u.tipo)?.texto}</Text>
                        <Paso etq="Volumen" valor={`${u.volumen}%`}
                          menos={() => cambiarMicro(u.id, (x) => ({ ...x, volumen: Math.max(10, x.volumen - 5) }))}
                          mas={() => cambiarMicro(u.id, (x) => ({ ...x, volumen: Math.min(200, x.volumen + 5) }))} />
                        <Paso etq="RPE objetivo" valor={String(u.rpe).replace('.', ',')}
                          menos={() => cambiarMicro(u.id, (x) => ({ ...x, rpe: Math.max(4, x.rpe - 0.5) }))}
                          mas={() => cambiarMicro(u.id, (x) => ({ ...x, rpe: Math.min(10, x.rpe + 0.5) }))} />
                        <View style={s.dias}>
                          {DIAS_CORTOS.map((dc, d) => {
                            const r = nombreRutina(u.dias[d]);
                            return (
                              <Pressable key={d} onPress={() => setDia({ microId: u.id, d })} style={[s.dia, r && s.diaOn]}>
                                <Text style={s.diaL}>{dc}</Text>
                                <Text style={[s.diaR, r && { color: C.tinta }]} numberOfLines={2}>{r ?? 'Desc.'}</Text>
                              </Pressable>
                            );
                          })}
                        </View>
                        <Text style={s.sub}>Toca un día para elegir su rutina. El volumen es una guía: con 60% haz más o menos 60% de las series habituales.</Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <Boton titulo="Duplicar" icono="copy-outline" variante="secundario" estilo={{ flex: 1, paddingVertical: 10 }}
                            onPress={() => cambiarMeso(m.id, (x) => {
                              const l = [...x.microciclos];
                              l.splice(wi + 1, 0, { ...nuevoMicro(u.tipo, u.volumen, u.rpe, [...u.dias]) });
                              return { ...x, microciclos: l };
                            })} />
                          <Boton titulo="Quitar" icono="trash-outline" variante="peligro" estilo={{ paddingVertical: 10 }}
                            onPress={() => cambiarMeso(m.id, (x) => ({ ...x, microciclos: x.microciclos.filter((y) => y.id !== u.id) }))} />
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
              <Pressable
                onPress={() => cambiarMeso(m.id, (x) => {
                  const ult = x.microciclos[x.microciclos.length - 1];
                  return { ...x, microciclos: [...x.microciclos, nuevoMicro('Carga', ult?.volumen ?? 100, ult?.rpe ?? 7.5, ult ? [...ult.dias] : undefined)] };
                })}
                style={s.masSemana}>
                <Text style={s.masTxt}>+ Agregar semana</Text>
              </Pressable>
            </Tarjeta>
          );
        })}

        <Boton titulo="Agregar mesociclo" icono="add" variante="secundario"
          onPress={() => cambiar((p) => {
            const ult = p.mesociclos[p.mesociclos.length - 1]?.microciclos.slice(-1)[0];
            const dias = ult ? [...ult.dias] : undefined;
            return {
              ...p,
              mesociclos: [...p.mesociclos, {
                id: nuevoMicro().id, nombre: `Mesociclo ${p.mesociclos.length + 1}`, tipo: 'Acumulación', objetivo: '',
                microciclos: [nuevoMicro('Introductorio', 90, 7, dias), nuevoMicro('Carga', 100, 7.5, dias), nuevoMicro('Carga', 110, 8, dias), nuevoMicro('Descarga', 60, 6, dias)],
              }],
            };
          })} />

        {actual != null && (() => {
          const hoy = (new Date().getDay() + 6) % 7;
          const rid = sem[actual].micro.dias[hoy];
          const r = rutinas.find((x) => x.id === rid);
          return r ? (
            <Boton titulo={`Hoy toca: ${r.nombre}`} icono="play" onPress={() => iniciarEntrenamiento(r, personas)} />
          ) : null;
        })()}
        <Boton titulo="Compartir con alumnos" icono="share-social-outline" variante="secundario" onPress={async () => setCompartir(await prepararPlan(plan, rutinas))} />
        <Text style={s.sub}>Muestra un QR para escanear en persona, o lo envía por WhatsApp/correo: el alumno copia el mensaje y abre Forja.</Text>
        <Boton titulo="Borrar macrociclo" variante="peligro" onPress={borrarPlan} />
      </ScrollView>

      <SelectorRutina
        visible={!!dia}
        rutinas={rutinas}
        titulo={dia ? `Día ${['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'][dia.d]}` : ''}
        libre="Descanso"
        onCerrar={() => setDia(null)}
        onElegir={(r) => {
          const { microId, d } = dia!;
          setDia(null);
          cambiarMicro(microId, (x) => ({ ...x, dias: x.dias.map((v, i) => (i === d ? r?.id ?? null : v)) }));
        }}
      />
      <CompartirModal datos={compartir} onCerrar={() => setCompartir(null)} />
    </>
  );
}

function Paso({ etq, valor, menos, mas }: { etq: string; valor: string; menos: () => void; mas: () => void }) {
  return (
    <View style={s.paso}>
      <Text style={[s.sub, { flex: 1 }]}>{etq}</Text>
      <Pressable onPress={menos} style={s.pasoBtn} hitSlop={6}><Ionicons name="remove" size={18} color={C.tinta} /></Pressable>
      <Text style={s.pasoVal}>{valor}</Text>
      <Pressable onPress={mas} style={s.pasoBtn} hitSlop={6}><Ionicons name="add" size={18} color={C.tinta} /></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 12, paddingBottom: 48 },
  titulo: { color: C.tinta, fontSize: 24, fontWeight: '800', padding: 0 },
  objetivo: { color: C.tinta, fontSize: 15, backgroundColor: C.panel, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.linea },
  etq: { color: C.suave, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  h3: { color: C.tinta, fontSize: 15, fontWeight: '700' },
  sub: { color: C.suave, fontSize: 13, lineHeight: 18 },
  inicio: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.panel, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: C.linea },
  flecha: { padding: 8, backgroundColor: C.panel2, borderRadius: 10 },
  fecha: { color: C.turquesa, fontSize: 17, fontWeight: '800', marginVertical: 2 },
  linea: { flexDirection: 'row', gap: 3, height: 30 },
  bloque: { borderRadius: 6, justifyContent: 'center', paddingHorizontal: 6 },
  bloqueTxt: { color: '#0b0712', fontSize: 11, fontWeight: '800' },
  cab: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mesoN: { color: C.suave, fontSize: 13, fontWeight: '800' },
  mesoNombre: { flex: 1, minWidth: 0, color: C.tinta, fontSize: 18, fontWeight: '800', padding: 0 },
  objetivoMeso: { color: C.tinta, fontSize: 14, backgroundColor: C.panel2, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.linea },
  chipOn: { backgroundColor: C.acento, borderColor: C.acentoClaro },
  chipTxt: { color: C.tinta, fontSize: 13, fontWeight: '600' },
  chipS: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  chipTxtS: { color: C.tinta, fontSize: 12, fontWeight: '600' },
  micro: { backgroundColor: C.panel2, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: 'transparent' },
  microHoy: { borderColor: C.turquesa },
  microCab: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  microN: { color: C.acentoClaro, fontSize: 15, fontWeight: '800' },
  microF: { color: C.suave, fontSize: 11 },
  microTipo: { color: C.tinta, fontSize: 15, fontWeight: '700' },
  hoyTag: { color: C.turquesa, fontSize: 11, fontWeight: '800' },
  cumple: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  paso: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pasoBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center' },
  pasoVal: { color: C.turquesa, fontSize: 16, fontWeight: '800', minWidth: 48, textAlign: 'center', fontVariant: ['tabular-nums'] },
  dias: { flexDirection: 'row', gap: 4 },
  dia: { flex: 1, minWidth: 0, backgroundColor: C.panel, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 2, alignItems: 'center', gap: 2, minHeight: 58, borderWidth: 1, borderColor: C.linea },
  diaOn: { borderColor: C.acento, backgroundColor: C.acentoSuave },
  diaL: { color: C.acentoClaro, fontSize: 12, fontWeight: '800' },
  diaR: { color: C.suave, fontSize: 9, textAlign: 'center' },
  masSemana: { paddingVertical: 10, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: C.linea },
  masTxt: { color: C.acentoClaro, fontWeight: '600' },
});
