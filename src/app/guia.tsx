import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Chips } from '@/components/Chips';
import { Boton } from '@/components/ui';
import {
  ANAMNESIS_VACIA, type Anamnesis, CALIDAD_SUENO, CIGARROS, DESDE_CUANDO, DIA_A_DIA, DIAS_SEMANA, EQUIPOS, FRECUENCIA_ALCOHOL,
  HORAS_SUENO, LUGARES, MINUTOS, MOTIVACIONES, NIVELES, PARQ, recomendaciones, requiereConsulta, type SiNo, TEXTO_NIVEL, TRANSPORTE,
} from '@/lib/anamnesis';
import { atletas as atletasDB, guardarPerfil, leerPerfil } from '@/lib/almacen';
import { C, centrado } from '@/lib/estilo';
import { OBJETIVOS } from '@/lib/tipos';

const PASOS = ['Tu día a día', 'Descanso y actividad', 'Metas y tiempo', 'Hábitos', 'Salud (PAR-Q+)', 'Dónde entrenas', 'Resultado'];

// Guía de inicio para personas nuevas: anamnesis + PAR-Q+ en pasos cortos con respuestas de un toque.
// ?atleta=<id> la guarda en la ficha de ese atleta (modo entrenador); si no, en tu perfil.
export default function Guia() {
  const { atleta } = useLocalSearchParams<{ atleta?: string }>();
  const [a, setA] = useState<Anamnesis>(ANAMNESIS_VACIA());
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    if (atleta) atletasDB.leer().then((l) => { const x = l.find((y) => y.id === atleta); if (x) { setNombre(x.nombre); if (x.anamnesis) setA(x.anamnesis); } });
    else leerPerfil().then((p) => { if (p.anamnesis) setA(p.anamnesis); else setA((x) => ({ ...x, objetivo: p.objetivo })); });
  }, [atleta]);

  const cambiar = (c: Partial<Anamnesis>) => setA((x) => ({ ...x, ...c }));

  async function guardar() {
    const fin = { ...a, fecha: Date.now() };
    if (atleta) {
      const l = await atletasDB.leer();
      const x = l.find((y) => y.id === atleta);
      if (x) await atletasDB.guardar({ ...x, anamnesis: fin });
    } else {
      const p = await leerPerfil();
      await guardarPerfil({ ...p, anamnesis: fin, objetivo: a.objetivo });
    }
  }

  async function siguiente() {
    if (paso === PASOS.length - 2) await guardar();
    setPaso((n) => Math.min(PASOS.length - 1, n + 1));
  }

  const consulta = requiereConsulta(a);

  return (
    <>
      <Stack.Screen
        options={{
          title: nombre ? `Guía · ${nombre}` : 'Guía de inicio',
          headerRight: paso < PASOS.length - 1 ? () => (
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} hitSlop={10} style={{ paddingHorizontal: 8 }}>
              <Text style={{ color: C.acentoClaro, fontSize: 16, fontWeight: '700' }}>Omitir</Text>
            </Pressable>
          ) : undefined,
        }}
      />
      <View style={s.progreso}>
        {PASOS.map((_, i) => <View key={i} style={[s.barra, i <= paso && { backgroundColor: C.turquesa }]} />)}
      </View>
      <ScrollView contentContainerStyle={[s.cont, centrado]} keyboardShouldPersistTaps="handled">
        <Text style={s.pasoN}>Paso {paso + 1} de {PASOS.length}</Text>
        <Text style={s.titulo}>{PASOS[paso]}</Text>

        {paso === 0 && (
          <>
            <P t="¿Qué haces en tu día a día?" s="Marca todo lo que aplique." />
            <Chips multiple opciones={DIA_A_DIA} valor={a.diaADia} onCambio={(v) => cambiar({ diaADia: (v as string[]) ?? [] })} />
            <P t="¿Cómo te mueves al trabajo, estudio u otros lugares?" />
            <Chips multiple opciones={TRANSPORTE} valor={a.transporte} onCambio={(v) => cambiar({ transporte: (v as string[]) ?? [] })} />
            <P t="¿Cuáles son tus pasatiempos favoritos?" s="Opcional." />
            <TextInput style={s.input} value={a.pasatiempos} onChangeText={(t) => cambiar({ pasatiempos: t })} placeholder="Ej.: fútbol, leer, salir a caminar" placeholderTextColor={C.suave} />
          </>
        )}

        {paso === 1 && (
          <>
            <P t="¿Cuántas horas duermes normalmente?" />
            <Chips opciones={HORAS_SUENO} valor={a.sueno.horas} onCambio={(v) => cambiar({ sueno: { ...a.sueno, horas: v as string } })} />
            <P t="¿Cómo es la calidad de tu sueño?" />
            <Chips opciones={CALIDAD_SUENO} valor={a.sueno.calidad} onCambio={(v) => cambiar({ sueno: { ...a.sueno, calidad: v as string } })} />
            <P t="¿Cómo consideras tu nivel de actividad física?" />
            <Chips opciones={NIVELES} valor={a.nivel} onCambio={(v) => cambiar({ nivel: v as Anamnesis['nivel'] })} />
            {a.nivel && <Text style={s.ayuda}>{TEXTO_NIVEL[a.nivel]}</Text>}
          </>
        )}

        {paso === 2 && (
          <>
            <P t="¿Qué te motiva a hacer ejercicio?" s="Marca todo lo que aplique." />
            <Chips multiple opciones={MOTIVACIONES} valor={a.motivacion} onCambio={(v) => cambiar({ motivacion: (v as string[]) ?? [] })} />
            <P t="¿Cuál es tu objetivo principal?" />
            <Chips opciones={OBJETIVOS} valor={a.objetivo} onCambio={(v) => v && cambiar({ objetivo: v as Anamnesis['objetivo'] })} />
            <TextInput style={s.input} value={a.metaPersonal ?? ''} onChangeText={(t) => cambiar({ metaPersonal: t })} placeholder="Una meta concreta (opcional): ej. correr 5 km" placeholderTextColor={C.suave} />
            <P t="¿Cuántos días a la semana puedes entrenar?" />
            <Chips opciones={DIAS_SEMANA} valor={a.dias} onCambio={(v) => v && cambiar({ dias: v as number })} etiqueta={(d) => `${d} días`} />
            <P t="¿Cuánto tiempo por sesión?" />
            <Chips opciones={MINUTOS} valor={a.minutos} onCambio={(v) => v && cambiar({ minutos: v as number })} etiqueta={(m) => (m === 60 ? '60+ min' : `${m} min`)} />
          </>
        )}

        {paso === 3 && (
          <>
            <SiNoPregunta t="¿Tomas alcohol?" v={a.alcohol} onCambio={(v) => cambiar({ alcohol: v })}>
              <P t="¿Con qué frecuencia?" />
              <Chips opciones={FRECUENCIA_ALCOHOL} valor={a.alcohol.frecuencia} onCambio={(v) => cambiar({ alcohol: { ...a.alcohol, frecuencia: v as string } })} />
              <P t="¿Desde hace cuánto tiempo?" />
              <Chips opciones={DESDE_CUANDO} valor={a.alcohol.desde} onCambio={(v) => cambiar({ alcohol: { ...a.alcohol, desde: v as string } })} />
            </SiNoPregunta>
            <SiNoPregunta t="¿Fumas?" v={a.fuma} onCambio={(v) => cambiar({ fuma: v })}>
              <P t="¿Cuánto?" />
              <Chips opciones={CIGARROS} valor={a.fuma.frecuencia} onCambio={(v) => cambiar({ fuma: { ...a.fuma, frecuencia: v as string } })} />
              <P t="¿Desde hace cuánto tiempo?" />
              <Chips opciones={DESDE_CUANDO} valor={a.fuma.desde} onCambio={(v) => cambiar({ fuma: { ...a.fuma, desde: v as string } })} />
            </SiNoPregunta>
          </>
        )}

        {paso === 4 && (
          <>
            <SiNoPregunta t="¿Tienes o has tenido alguna lesión o cirugía?" s="Fracturas, luxaciones, esguinces, operaciones…" v={a.lesiones} onCambio={(v) => cambiar({ lesiones: v })}>
              <TextInput style={s.input} value={a.lesiones.detalle ?? ''} onChangeText={(t) => cambiar({ lesiones: { ...a.lesiones, detalle: t } })} placeholder="¿Cuál y cuándo?" placeholderTextColor={C.suave} />
            </SiNoPregunta>
            <SiNoPregunta t="¿Te han diagnosticado un problema respiratorio o cardíaco?" v={a.cardioResp} onCambio={(v) => cambiar({ cardioResp: v })}>
              <TextInput style={s.input} value={a.cardioResp.detalle ?? ''} onChangeText={(t) => cambiar({ cardioResp: { ...a.cardioResp, detalle: t } })} placeholder="¿Cuál? (ej.: asma, arritmia)" placeholderTextColor={C.suave} />
            </SiNoPregunta>
            <Text style={s.seccion}>Cuestionario PAR-Q+ · toca "Sí" solo si aplica</Text>
            {PARQ.map((q, i) => (
              <View key={i} style={s.parq}>
                <Text style={s.parqTxt}>{q}</Text>
                <View style={s.sino}>
                  {[false, true].map((v) => (
                    <Pressable key={String(v)} onPress={() => cambiar({ parq: a.parq.map((x, j) => (j === i ? v : x)) })}
                      style={[s.sinoBtn, a.parq[i] === v && (v ? s.si : s.no)]}>
                      <Text style={[s.sinoTxt, a.parq[i] === v && { color: v ? '#fff' : C.sobreTurquesa }]}>{v ? 'Sí' : 'No'}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </>
        )}

        {paso === 5 && (
          <>
            <P t="¿Dónde vas a entrenar?" />
            <Chips opciones={LUGARES} valor={a.lugar} onCambio={(v) => v && cambiar({ lugar: v as Anamnesis['lugar'] })} />
            {a.lugar !== 'Gimnasio' && (
              <>
                <P t="¿Qué tienes para hacer ejercicio?" s='Marca todo lo que tengas. Si no tienes nada, marca "Nada": igual hay rutinas para ti.' />
                <Chips multiple opciones={EQUIPOS} valor={a.equipo} onCambio={(v) => cambiar({ equipo: (v as Anamnesis['equipo']) ?? [] })} />
              </>
            )}
          </>
        )}

        {paso === 6 && (
          <>
            <View style={[s.semaforo, { borderColor: consulta ? '#f5b544' : C.turquesa }]}>
              <Ionicons name={consulta ? 'medkit' : 'checkmark-circle'} size={30} color={consulta ? '#f5b544' : C.turquesa} />
              <Text style={s.semaforoTxt}>
                {consulta ? 'Antes de aumentar tu actividad, consulta a un médico o profesional del ejercicio.' : 'Según el PAR-Q+ puedes empezar a hacer actividad física de forma progresiva.'}
              </Text>
            </View>
            {recomendaciones(a).map((r, i) => (
              <View key={i} style={s.reco}><Text style={s.recoN}>{i + 1}</Text><Text style={s.recoTxt}>{r}</Text></View>
            ))}
            <Boton
              titulo="Ver mis rutinas recomendadas"
              icono="sparkles-outline"
              onPress={() => router.replace({ pathname: '/principiantes', params: { lugar: a.lugar, equipo: a.equipo.join('|'), objetivo: a.objetivo, dias: String(a.dias), minutos: String(a.minutos), ...(a.nivel ? { nivel: a.nivel } : {}), ...(atleta ? { atleta } : {}) } })}
            />
            <Text style={s.ayuda}>Tus respuestas quedaron guardadas {atleta ? 'en la ficha del atleta' : 'en tu Perfil'}. Esta guía no reemplaza una evaluación médica.</Text>
          </>
        )}
      </ScrollView>

      {paso < PASOS.length - 1 && (
        <View style={[s.pie, centrado]}>
          {paso > 0 && <Boton titulo="Atrás" variante="secundario" onPress={() => setPaso(paso - 1)} />}
          <Boton titulo={paso === PASOS.length - 2 ? 'Terminar' : 'Siguiente'} icono="arrow-forward" onPress={siguiente} estilo={{ flex: 1 }} />
        </View>
      )}
    </>
  );
}

function P({ t, s: sub }: { t: string; s?: string }) {
  return (
    <View style={{ marginTop: 10, gap: 2 }}>
      <Text style={s.preg}>{t}</Text>
      {sub && <Text style={s.ayuda}>{sub}</Text>}
    </View>
  );
}

function SiNoPregunta({ t, s: sub, v, onCambio, children }: { t: string; s?: string; v: SiNo; onCambio: (v: SiNo) => void; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <P t={t} s={sub} />
      <View style={s.sino}>
        {[false, true].map((x) => (
          <Pressable key={String(x)} onPress={() => onCambio(x ? { ...v, si: true } : { si: false })} style={[s.sinoBtn, s.sinoGrande, v.si === x && (x ? s.si : s.no)]}>
            <Text style={[s.sinoTxt, v.si === x && { color: x ? '#fff' : C.sobreTurquesa }]}>{x ? 'Sí' : 'No'}</Text>
          </Pressable>
        ))}
      </View>
      {v.si && children}
    </View>
  );
}

const s = StyleSheet.create({
  progreso: { flexDirection: 'row', gap: 4, paddingHorizontal: 16, paddingTop: 8, backgroundColor: C.fondo },
  barra: { flex: 1, height: 5, borderRadius: 3, backgroundColor: C.linea },
  cont: { padding: 16, gap: 10, paddingBottom: 40 },
  pasoN: { color: C.turquesa, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  titulo: { color: C.tinta, fontSize: 26, fontWeight: '800', marginBottom: 4 },
  preg: { color: C.tinta, fontSize: 16, fontWeight: '700' },
  ayuda: { color: C.suave, fontSize: 13, lineHeight: 18 },
  input: { backgroundColor: C.panel, color: C.tinta, borderRadius: 12, padding: 12, fontSize: 15, borderWidth: 1, borderColor: C.linea },
  seccion: { color: C.acentoClaro, fontSize: 14, fontWeight: '800', marginTop: 14 },
  parq: { backgroundColor: C.panel, borderRadius: 12, padding: 12, gap: 8, borderWidth: 1, borderColor: C.linea },
  parqTxt: { color: C.tinta, fontSize: 14, lineHeight: 19 },
  sino: { flexDirection: 'row', gap: 8 },
  sinoBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.linea },
  sinoGrande: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  si: { backgroundColor: '#c2410c', borderColor: '#f97316' },
  no: { backgroundColor: C.turquesa, borderColor: C.turquesa },
  sinoTxt: { color: C.tinta, fontWeight: '800' },
  semaforo: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.panel, borderWidth: 2 },
  semaforoTxt: { flex: 1, color: C.tinta, fontSize: 15, fontWeight: '700', lineHeight: 21 },
  reco: { flexDirection: 'row', gap: 10, backgroundColor: C.panel, borderRadius: 12, padding: 12 },
  recoN: { color: C.turquesa, fontWeight: '800', fontSize: 16 },
  recoTxt: { flex: 1, color: C.tinta, fontSize: 14, lineHeight: 20 },
  pie: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: C.linea, backgroundColor: C.fondo },
});
