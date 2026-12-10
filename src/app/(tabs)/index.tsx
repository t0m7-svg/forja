import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ImportarModal } from '@/components/Compartir';
import { DescargarApk } from '@/components/DescargarApk';
import { SoloHoy } from '@/components/SoloHoy';
import { Boton, Tarjeta } from '@/components/ui';
import {
  borrarRutina, leerPerfil, atletas as atletasDB, grupos as gruposDB, guardarRutina, leerEjercicios, leerEnCurso, leerRutinas, leerSesiones, nuevoId,
  planes as planesDB,
} from '@/lib/almacen';
import { inicioSemana, nombreDe, volumenSesion } from '@/lib/calculos';
import { importar as importarCodigo, tieneCodigo } from '@/lib/compartir';
import { avisar, confirmar } from '@/lib/confirmar';
import { cargarDemo } from '@/lib/demo';
import { RUTINAS_EJEMPLO } from '@/lib/ejercicios';
import { useBarraPestanas } from '@/lib/barraPestanas';
import { C, centrado, DEGRADADO } from '@/lib/estilo';
import { iniciarEntrenamiento } from '@/lib/iniciar';
import { colorMeso, desdePlantilla, GRUPOS_PLANTILLA, hoyToca, personasDe, PLANTILLAS, semanaActual, semanas } from '@/lib/periodizacion';
import type { Atleta, EntrenamientoEnCurso, Ejercicio, GrupoAtletas, Macrociclo, Rutina, Sesion } from '@/lib/tipos';

const K_SOLO_HOY = 'forja.solo-hoy.v1';
const K_GUIA = 'forja.guia-vista.v1';
// Recuadro que invita a responder la encuesta del Perfil (se puede quitar para siempre).
const K_AVISO_ENCUESTA = 'forja.aviso-encuesta.v1';

// Pantalla de inicio: la planificación (macro, meso y microciclos), lo que toca hoy y las rutinas (sesiones).
export default function Plan() {
  const [planes, setPlanes] = useState<Macrociclo[]>([]);
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [atletas, setAtletas] = useState<Atleta[]>([]);
  const [grupos, setGrupos] = useState<GrupoAtletas[]>([]);
  const [enCurso, setEnCurso] = useState<EntrenamientoEnCurso | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [ayuda, setAyuda] = useState(false);
  const [importar, setImportar] = useState(false);
  const [soloHoy, setSoloHoy] = useState(false);
  const [siempreHoy, setSiempreHoy] = useState(false);
  // Mensaje de Forja copiado en el portapapeles (solo Android; en iPhone pedir el portapapeles muestra un aviso cada vez).
  const [avisoEncuesta, setAvisoEncuesta] = useState(false);
  const [nombre, setNombre] = useState('');
  const [copiado, setCopiado] = useState<string | null>(null);
  const { width: anchoPx, height: alto } = useWindowDimensions();
  const ancho = anchoPx >= 700;

  const cargar = useCallback(async () => {
    const [p, r, s, e, a, g, c] = await Promise.all([
      planesDB.leer(), leerRutinas(), leerSesiones(), leerEjercicios(), atletasDB.leer(), gruposDB.leer(), leerEnCurso(),
    ]);
    setPlanes(p.sort((x, y) => y.inicio - x.inicio));
    setRutinas(r);
    setSesiones(s);
    setEjercicios(e);
    setAtletas(a);
    setGrupos(g);
    setEnCurso(c);
    // Guía de inicio: se abre sola UNA vez, la primera vez que se usa la app (sin entrenamientos ni guía hecha).
    const per = await leerPerfil();
    setNombre(per.nombre?.trim().split(' ')[0] ?? '');
    if (!(await AsyncStorage.getItem(K_GUIA))) {
      await AsyncStorage.setItem(K_GUIA, '1');
      if (!per.anamnesis && s.length === 0) router.push('/guia');
    }
    // El recuadro se ve mientras no hayas respondido la encuesta ni lo hayas quitado.
    setAvisoEncuesta(!per.anamnesis && (await AsyncStorage.getItem(K_AVISO_ENCUESTA)) !== 'oculto');
  }, []);
  useFocusEffect(useCallback(() => {
    cargar();
    if (Platform.OS !== 'android') return;
    (async () => {
      const t = await Clipboard.getStringAsync().catch(() => '');
      const visto = await AsyncStorage.getItem('forja.ultimo-codigo.v1');
      setCopiado(tieneCodigo(t) && t !== visto ? t : null);
    })();
  }, [cargar]));

  async function olvidarCopiado() {
    if (copiado) await AsyncStorage.setItem('forja.ultimo-codigo.v1', copiado);
    setCopiado(null);
  }

  async function crearPlan(plantilla: string) {
    setNuevo(false);
    const m = desdePlantilla(plantilla, rutinas);
    await planesDB.guardar(m);
    router.push(`/plan/${m.id}`);
  }

  async function crearEjemplos() {
    for (const r of RUTINAS_EJEMPLO) await guardarRutina({ id: nuevoId(), ...r });
    cargar();
  }

  const paraQuien = (m: Macrociclo) =>
    !m.para ? 'Para ti'
      : m.para.tipo === 'atleta' ? `Para ${atletas.find((a) => a.id === m.para!.id)?.nombre ?? 'atleta'}`
        : `Grupo ${grupos.find((g) => g.id === m.para!.id)?.nombre ?? ''}`;

  const hoy = planes
    .map((p) => {
      const h = hoyToca(p);
      const r = h && rutinas.find((x) => x.id === h.rutinaId);
      return h && r ? { p, h, r, personas: personasDe(p, grupos) } : null;
    })
    .filter((x) => x != null);

  // ---------- Modo "Solo hoy" ----------
  const navegacion = useNavigation();
  const { barra } = useBarraPestanas();
  useEffect(() => {
    AsyncStorage.getItem(K_SOLO_HOY).then((v) => { setSiempreHoy(v === '1'); if (v === '1') setSoloHoy(true); });
  }, []);
  useEffect(() => {
    // En modo "Solo hoy" se esconden las pestañas y el título: solo queda lo de hoy.
    navegacion.setOptions({ tabBarStyle: soloHoy ? { display: 'none' } : barra, headerShown: !soloHoy });
  }, [soloHoy, navegacion, barra]);

  // Borrar una rutina directo desde la lista (sin abrirla). Se quita de la pantalla al tiro.
  async function borrarRapido(r: Rutina) {
    if (!(await confirmar('Borrar rutina', `¿Borrar "${r.nombre}"? Tu historial no se borra.`, 'Borrar'))) return;
    setRutinas((l) => l.filter((x) => x.id !== r.id));
    await borrarRutina(r.id);
  }

  async function activarSoloHoy() {
    setSoloHoy(true);
    const siempre = await confirmar('¿Abrir siempre así?', 'Cada vez que abras Forja verás directo la rutina de hoy. Puedes cambiarlo cuando quieras desde Plan.', 'Sí, siempre');
    await AsyncStorage.setItem(K_SOLO_HOY, siempre ? '1' : '0');
    setSiempreHoy(siempre);
  }
  async function cambiarSiempre() {
    const nuevo = !siempreHoy;
    await AsyncStorage.setItem(K_SOLO_HOY, nuevo ? '1' : '0');
    setSiempreHoy(nuevo);
  }

  if (soloHoy) {
    return <SoloHoy hoy={hoy} rutinas={rutinas} ejercicios={ejercicios} enCurso={enCurso} onSalir={() => setSoloHoy(false)} />;
  }

  // Datos de la semana (solo tus entrenamientos, no los de tus atletas).
  const desde = +inicioSemana();
  const semana = sesiones.filter((x) => !x.atletaId && x.inicio >= desde);
  const volSemana = semana.reduce((t, x) => t + volumenSesion(x), 0);

  return (
    <ScrollView contentContainerStyle={[s.cont, centrado]}>
      {copiado && (
        <View style={s.copiado}>
          <Ionicons name="download" size={22} color={C.turquesa} />
          <View style={{ flex: 1 }}>
            <Text style={s.enCursoTit}>Copiaste una rutina o plan de Forja</Text>
            <Text style={s.sub}>¿Quieres agregarlo a tu app?</Text>
          </View>
          <Pressable onPress={olvidarCopiado} hitSlop={8}><Text style={s.ignorar}>No</Text></Pressable>
          <Pressable
            style={s.si}
            onPress={async () => {
              try {
                const msj = await importarCodigo(copiado);
                await olvidarCopiado();
                await cargar();
                avisar('Listo', msj);
              } catch (e) { avisar('No se pudo importar', (e as Error).message); }
            }}>
            <Text style={s.siTxt}>Importar</Text>
          </Pressable>
        </View>
      )}

      {avisoEncuesta && (
        <View style={s.aviso}>
          <View style={s.avisoCab}>
            <Ionicons name="clipboard-outline" size={22} color={C.turquesa} />
            <Text style={s.avisoTxt}>
              Si estás iniciando en el mundo del ejercicio y la actividad física, responde esta encuesta.
            </Text>
          </View>
          <View style={s.avisoBotones}>
            <Pressable
              hitSlop={6}
              onPress={async () => {
                const ok = await confirmar('¿Seguro?', 'El recuadro de la encuesta no volverá a aparecer. Si recién empiezas a entrenar, te recomendamos responderla primero.', 'Sí, quitar');
                if (!ok) return;
                await AsyncStorage.setItem(K_AVISO_ENCUESTA, 'oculto');
                setAvisoEncuesta(false);
              }}>
              <Text style={s.ignorar}>Ya entreno, quitar</Text>
            </Pressable>
            <Pressable style={s.si} onPress={() => router.push('/guia')}>
              <Text style={s.siTxt}>Responder encuesta</Text>
            </Pressable>
          </View>
        </View>
      )}

      {enCurso && (
        <Pressable onPress={() => router.push('/entrenar')} style={s.enCurso}>
          <Ionicons name="flame" size={22} color={C.acentoClaro} />
          <View style={{ flex: 1 }}>
            <Text style={s.enCursoTit}>Entrenamiento en curso</Text>
            <Text style={s.sub}>{enCurso.nombre} · toca para continuar</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.acentoClaro} />
        </Pressable>
      )}

      <DescargarApk />

      {/* Encabezado: saludo, dos datos de la semana y el botón grande para entrenar hoy */}
      <View style={s.saludoCaja}>
        <Text style={s.saludo}>¡Hola{nombre ? `, ${nombre}` : ''}!</Text>
        <Text style={s.saludoSub}>Cada serie cuenta. Hoy también.</Text>
      </View>
      <View style={s.datos}>
        <View style={s.dato}>
          <Text style={s.datoEtq}>Esta semana</Text>
          <Text style={s.datoNum}>{semana.length} <Text style={s.datoUni}>{semana.length === 1 ? 'entreno' : 'entrenos'}</Text></Text>
        </View>
        <View style={s.dato}>
          <Text style={s.datoEtq}>Volumen semanal</Text>
          <Text style={s.datoNum}>{volSemana >= 1000 ? `${(volSemana / 1000).toLocaleString('es-CL', { maximumFractionDigits: 1 })} t` : `${Math.round(volSemana)} kg`}</Text>
        </View>
      </View>
      <Pressable onPress={activarSoloHoy} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <LinearGradient colors={DEGRADADO.boton} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.entrenarHoy}>
          <Ionicons name="flash" size={20} color="#fff" />
          <Text style={s.entrenarHoyTxt}>Entrenar hoy</Text>
        </LinearGradient>
      </Pressable>
      <Pressable onPress={cambiarSiempre} hitSlop={6}>
        <Text style={s.siempre}>
          Solo la rutina de hoy y registro rápido · Al abrir la app: <Text style={{ color: C.acentoClaro, fontWeight: '700' }}>{siempreHoy ? 'modo Solo hoy' : 'Inicio completo'}</Text>
        </Text>
      </Pressable>

      {/* Lo que toca hoy según los macrociclos */}
      {hoy.map(({ p, h, r, personas }) => (
        <Pressable key={p.id} onPress={() => iniciarEntrenamiento(r, personas)} style={s.hoy}>
          <Ionicons name="calendar" size={22} color={C.turquesa} />
          <View style={{ flex: 1 }}>
            <Text style={s.hoyEtq}>HOY TOCA · {p.nombre.toUpperCase()}</Text>
            <Text style={s.hoyTit}>{r.nombre}</Text>
            <Text style={s.sub}>Semana {h.semana.n + 1} · {h.semana.meso.tipo} · {h.semana.micro.tipo} · RPE {String(h.semana.micro.rpe).replace('.', ',')}</Text>
          </View>
          <Ionicons name="play-circle" size={30} color={C.turquesa} />
        </Pressable>
      ))}

      {/* ---------- Macrociclos ---------- */}
      <View style={s.seccion}>
        <Text style={s.h2}>Macrociclos</Text>
        <Pressable onPress={() => setAyuda(!ayuda)} hitSlop={10}>
          <Ionicons name="help-circle-outline" size={22} color={C.suave} />
        </Pressable>
      </View>
      {(ayuda || planes.length === 0) && (
        <Tarjeta estilo={{ gap: 8 }}>
          <Fila icono="planet-outline" t="Macrociclo" d="La temporada completa o la preparación para una meta (8 a 52 semanas)." />
          <Fila icono="albums-outline" t="Mesociclo" d="Bloques de 2 a 6 semanas: acumulación, transformación, realización o transición." />
          <Fila icono="calendar-outline" t="Microciclo" d="Una semana: tipo, volumen, RPE objetivo y qué rutina (sesión) toca cada día." />
        </Tarjeta>
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Boton titulo="Crear macrociclo" icono="add" onPress={() => setNuevo(true)} estilo={{ flex: 1 }} />
        <Boton titulo="Importar" icono="download-outline" variante="secundario" onPress={() => setImportar(true)} />
      </View>

      {planes.map((m) => {
        const sem = semanas(m);
        const actual = semanaActual(m);
        return (
          <Pressable key={m.id} onPress={() => router.push(`/plan/${m.id}`)}>
            <Tarjeta estilo={{ gap: 10 }}>
              <View style={s.cab}>
                <Text style={s.nombre}>{m.nombre}</Text>
                <Ionicons name="chevron-forward" size={20} color={C.suave} />
              </View>
              <Text style={s.sub}>
                {paraQuien(m)} · {m.mesociclos.length} mesociclos · {sem.length} microciclos
                {actual != null ? ` · semana ${actual + 1}` : Date.now() < m.inicio ? ' · aún no empieza' : ' · terminado'}
              </Text>
              <View style={s.barra}>
                {sem.map((w) => (
                  <View key={w.n} style={[s.seg, { backgroundColor: colorMeso(w.meso.tipo), opacity: actual === w.n ? 1 : 0.55 }, actual === w.n && s.segHoy]} />
                ))}
              </View>
              {actual != null && (
                <Text style={s.actual}>
                  {sem[actual].meso.nombre} ({sem[actual].meso.tipo}) · microciclo de {sem[actual].micro.tipo.toLowerCase()} · RPE {String(sem[actual].micro.rpe).replace('.', ',')}
                </Text>
              )}
            </Tarjeta>
          </Pressable>
        );
      })}

      {/* ---------- Rutinas (las sesiones que se asignan a los días de cada microciclo) ---------- */}
      <View style={s.seccion}>
        <Text style={s.h2}>Rutinas</Text>
        <Pressable onPress={() => router.push('/rutina/nueva')} hitSlop={10} style={s.nueva}>
          <Ionicons name="add-circle" size={20} color={C.acentoClaro} />
          <Text style={s.nuevaTxt}>Nueva</Text>
        </Pressable>
      </View>
      <Text style={s.sub}>Las rutinas son las sesiones que asignas a cada día de un microciclo. También puedes empezarlas cuando quieras.</Text>
      <Boton titulo="Rutinas para principiantes (casa, gimnasio, aire libre)" icono="school-outline" variante="secundario" onPress={() => router.push('/principiantes')} />

      {rutinas.length === 0 && (
        <Tarjeta estilo={{ gap: 12 }}>
          <Boton titulo="Crear mi primera rutina" variante="secundario" onPress={() => router.push('/rutina/nueva')} />
          <Boton titulo="Usar rutinas de ejemplo (gimnasio, casa y funcional)" variante="texto" onPress={crearEjemplos} />
        </Tarjeta>
      )}

      <View style={s.grilla}>
        {rutinas.map((r) => (
          <View key={r.id} style={[s.rutina, { width: ancho ? '48.5%' : '100%' }]}>
            <Pressable onPress={() => router.push(`/rutina/${r.id}`)} onLongPress={() => borrarRapido(r)} delayLongPress={350} style={{ flex: 1 }}>
              <Text style={s.rutinaNom} numberOfLines={1}>{r.nombre}</Text>
              <Text style={s.sub} numberOfLines={1}>
                {r.ejercicios.map((e) => nombreDe(ejercicios, e.ejercicioId)).join(' · ') || 'Sin ejercicios'}
              </Text>
            </Pressable>
            <Pressable onPress={() => borrarRapido(r)} hitSlop={8} style={s.borrarBtn}>
              <Ionicons name="trash-outline" size={17} color={C.suave} />
            </Pressable>
            <Pressable onPress={() => iniciarEntrenamiento(r)} hitSlop={8} style={s.play}>
              <Ionicons name="play" size={18} color="#fff" />
            </Pressable>
          </View>
        ))}
      </View>

      <Boton titulo="Entrenamiento libre (sin rutina)" icono="flash-outline" variante="secundario" onPress={() => iniciarEntrenamiento()} />

      {sesiones.length === 0 && (
        <Boton
          titulo="Probar la app con datos de ejemplo"
          icono="flask-outline"
          variante="texto"
          onPress={async () => {
            const n = await cargarDemo();
            await cargar();
            avisar('Plan de prueba cargado', `Se agregaron un macrociclo de ejemplo, 3 rutinas, 2 atletas y ${n} entrenamientos. En Historial puedes borrarlos.`);
          }}
        />
      )}

      <ImportarModal visible={importar} onCerrar={() => setImportar(false)} onListo={async (msj) => { await cargar(); avisar('Listo', msj); }} />

      <Modal visible={nuevo} transparent animationType="fade" onRequestClose={() => setNuevo(false)}>
        <Pressable style={s.fondo} onPress={() => setNuevo(false)}>
          <Pressable style={s.modal} onPress={() => {}}>
            <Text style={s.h3}>Elige una plantilla</Text>
            <Text style={s.sub}>Después puedes cambiar todo: mesociclos, microciclos, volumen, RPE y la rutina de cada día.</Text>
            <ScrollView style={{ maxHeight: alto * 0.7 }} contentContainerStyle={{ gap: 10 }}>
              {GRUPOS_PLANTILLA.map((g) => (
                <View key={g.id} style={{ gap: 8 }}>
                  <Text style={s.grupoTit}>{g.id.toUpperCase()}</Text>
                  <Text style={s.sub}>{g.texto}</Text>
                  {PLANTILLAS.filter((p) => p.grupo === g.id).map((p) => (
                    <Pressable key={p.id} onPress={() => crearPlan(p.id)} style={s.op}>
                      <View style={s.opCab}>
                        <Text style={[s.opTit, { flex: 1 }]}>{p.nombre}</Text>
                        {p.nivel && <Text style={s.nivel}>{p.nivel}</Text>}
                      </View>
                      <Text style={s.sub}>{p.texto}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function Fila({ icono, t, d }: { icono: 'planet-outline' | 'albums-outline' | 'calendar-outline'; t: string; d: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <Ionicons name={icono} size={18} color={C.turquesa} style={{ marginTop: 1 }} />
      <Text style={[s.sub, { flex: 1 }]}><Text style={{ color: C.tinta, fontWeight: '700' }}>{t}: </Text>{d}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  saludoCaja: { alignItems: 'center', gap: 4, marginTop: 4 },
  saludo: { color: C.tinta, fontSize: 28, fontWeight: '800' },
  saludoSub: { color: C.suave, fontSize: 14 },
  datos: { flexDirection: 'row', gap: 10 },
  dato: { flex: 1, padding: 14, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea, alignItems: 'center', gap: 4 },
  datoEtq: { color: C.suave, fontSize: 12, fontWeight: '700' },
  datoNum: { color: C.tinta, fontSize: 24, fontWeight: '800' },
  datoUni: { color: C.turquesa, fontSize: 14, fontWeight: '700' },
  entrenarHoy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, borderRadius: 16 },
  entrenarHoyTxt: { color: '#fff', fontSize: 17, fontWeight: '800' },
  aviso: { gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.panel, borderWidth: 1, borderColor: C.turquesa },
  avisoCab: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  avisoTxt: { flex: 1, color: C.suave, fontSize: 14, lineHeight: 20 },
  avisoBotones: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 16 },
  cont: { padding: 16, gap: 12, paddingBottom: 40 },
  enCurso: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.acentoSuave, borderWidth: 1, borderColor: C.acento },
  enCursoTit: { color: C.tinta, fontWeight: '700', fontSize: 15 },
  hoy: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.turquesa },
  hoyEtq: { color: C.turquesa, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  hoyTit: { color: C.tinta, fontSize: 18, fontWeight: '800', marginTop: 2 },
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  h2: { color: C.tinta, fontSize: 20, fontWeight: '800' },
  h3: { color: C.tinta, fontSize: 17, fontWeight: '800' },
  nueva: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nuevaTxt: { color: C.acentoClaro, fontSize: 16, fontWeight: '600' },
  sub: { color: C.suave, fontSize: 13, lineHeight: 18 },
  cab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  nombre: { color: C.tinta, fontSize: 18, fontWeight: '700', flex: 1 },
  barra: { flexDirection: 'row', gap: 2, height: 10 },
  seg: { flex: 1, borderRadius: 3 },
  segHoy: { borderWidth: 2, borderColor: '#fff' },
  actual: { color: C.turquesa, fontSize: 13, fontWeight: '700' },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  rutina: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.linea },
  rutinaNom: { color: C.tinta, fontSize: 16, fontWeight: '700' },
  play: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.acento, alignItems: 'center', justifyContent: 'center' },
  borrarBtn: { padding: 8, marginRight: 4 },
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modal: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 10, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 480, alignSelf: 'center' },
  op: { padding: 12, borderRadius: 12, backgroundColor: C.panel2, gap: 4, borderWidth: 1, borderColor: C.linea },
  soloHoy: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: 14, borderRadius: 16, backgroundColor: C.turquesa },
  soloHoyTxt: { color: C.sobreTurquesa, fontSize: 17, fontWeight: '800' },
  soloHoySub: { color: C.sobreTurquesa, fontSize: 13, opacity: 0.8, flex: 1, minWidth: 160 },
  siempre: { color: C.suave, fontSize: 12, textAlign: 'center', marginTop: -4 },
  copiado: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, backgroundColor: C.panel, borderWidth: 1, borderColor: C.turquesa },
  ignorar: { color: C.suave, fontWeight: '700', paddingHorizontal: 6 },
  si: { backgroundColor: C.turquesa, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  siTxt: { color: C.sobreTurquesa, fontWeight: '800' },
  codigo: { backgroundColor: C.panel2, color: C.tinta, borderRadius: 12, padding: 12, minHeight: 140, maxHeight: 260, textAlignVertical: 'top', fontSize: 13, borderWidth: 1, borderColor: C.linea },
  opTit: { color: C.acentoClaro, fontSize: 16, fontWeight: '700' },
  opCab: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nivel: { color: C.turquesa, fontSize: 11, fontWeight: '800', borderWidth: 1, borderColor: C.turquesa, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  grupoTit: { color: C.turquesa, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginTop: 6 },
});
