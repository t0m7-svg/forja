import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chips } from '@/components/Chips';
import { Miniatura } from '@/components/Miniatura';
import { Glosario } from '@/components/Glosario';
import { Boton } from '@/components/ui';
import { atletas as atletasDB, guardarRutina, leerEjercicios, planes } from '@/lib/almacen';
import { DIAS_SEMANA, type Equipo, EQUIPOS, normalizarEquipo, type Lugar, LUGARES, MINUTOS, type Nivel, NIVELES, TEXTO_NIVEL } from '@/lib/anamnesis';
import { C, centrado } from '@/lib/estilo';
import { explicarAdaptacion, generarRutinas, planInicio, type Somatotipo, SOMATOTIPOS, TEXTO_SOMATOTIPO } from '@/lib/principiantes';
import { type Ejercicio, type Objetivo, OBJETIVOS } from '@/lib/tipos';

// Rutinas predeterminadas para principiantes según lugar, equipamiento y objetivo.
// Llega con los datos de la guía de inicio, pero también se puede abrir sola y elegir todo aquí.
export default function Principiantes() {
  const p = useLocalSearchParams<{ lugar?: string; equipo?: string; objetivo?: string; dias?: string; minutos?: string; atleta?: string; nivel?: string; cuerpo?: string }>();
  const [lugar, setLugar] = useState<Lugar>((LUGARES as readonly string[]).includes(p.lugar ?? '') ? (p.lugar as Lugar) : 'Gimnasio');
  const [equipo, setEquipo] = useState<Equipo[]>(p.equipo ? normalizarEquipo(p.equipo.split('|')) : ['Nada']);
  const [objetivo, setObjetivo] = useState<Objetivo>(OBJETIVOS.includes(p.objetivo as Objetivo) ? (p.objetivo as Objetivo) : 'Salud general');
  const [dias, setDias] = useState(Number(p.dias) || 3);
  const [minutos, setMinutos] = useState(Number(p.minutos) || 45);
  const [nivel, setNivel] = useState<Nivel | undefined>((NIVELES as readonly string[]).includes(p.nivel ?? '') ? (p.nivel as Nivel) : undefined);
  // Tipo de cuerpo: opcional. "No sé" = undefined y la rutina no se ajusta por esto.
  const [cuerpo, setCuerpo] = useState<Somatotipo | undefined>((SOMATOTIPOS as readonly string[]).includes(p.cuerpo ?? '') ? (p.cuerpo as Somatotipo) : undefined);
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([]);
  const [nombreAtleta, setNombreAtleta] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    leerEjercicios().then(setEjercicios);
    if (p.atleta) atletasDB.leer().then((l) => setNombreAtleta(l.find((x) => x.id === p.atleta)?.nombre ?? ''));
  }, [p.atleta]);

  const rutinas = useMemo(() => generarRutinas({ lugar, equipo, objetivo, dias, minutos, nivel, cuerpo }), [lugar, equipo, objetivo, dias, minutos, nivel, cuerpo]);
  const nombre = (id: string) => ejercicios.find((e) => e.id === id)?.nombre ?? id;

  async function guardar() {
    setGuardando(true);
    const finales = rutinas.map((r) => (nombreAtleta ? { ...r, nombre: `${r.nombre} · ${nombreAtleta}` } : r));
    for (const r of finales) await guardarRutina(r);
    const plan = planInicio(finales, dias, objetivo);
    await planes.guardar(p.atleta ? { ...plan, nombre: `${plan.nombre} · ${nombreAtleta}`, para: { tipo: 'atleta', id: p.atleta } } : plan);
    router.replace('/');
  }

  return (
    <>
      <Stack.Screen options={{ title: nombreAtleta ? `Principiante · ${nombreAtleta}` : 'Rutinas para principiantes' }} />
      <ScrollView contentContainerStyle={[s.cont, centrado]}>
        <Text style={s.ayuda}>
          Rutinas de cuerpo completo pensadas para empezar: técnica primero, esfuerzo moderado (RPE 6-7, te quedan 3-4 repeticiones) y subir de a poco.
          Cambia las opciones y la rutina se ajusta al tiro.
        </Text>

        <Text style={s.preg}>¿Dónde vas a entrenar?</Text>
        <Chips opciones={LUGARES} valor={lugar} onCambio={(v) => v && setLugar(v as Lugar)} />
        {lugar !== 'Gimnasio' && (
          <>
            <Text style={s.preg}>¿Qué tienes para entrenar?</Text>
            <Chips
              opciones={EQUIPOS}
              valor={equipo}
              multiple
              onCambio={(v) => {
                const l = (v as Equipo[]) ?? [];
                // "Nada" excluye al resto y viceversa.
                const nuevo = l[l.length - 1] === 'Nada' ? ['Nada'] : l.filter((x) => x !== 'Nada');
                setEquipo((nuevo.length ? nuevo : ['Nada']) as Equipo[]);
              }}
            />
          </>
        )}
        <Text style={s.preg}>Nivel de actividad física</Text>
        <Chips opciones={NIVELES} valor={nivel} onCambio={(v) => setNivel(v as Nivel | undefined)} />
        {nivel ? <Text style={s.ayuda}>{TEXTO_NIVEL[nivel]}</Text> : <Text style={s.ayuda}>Si no eliges, se arma para un nivel bajo-medio.</Text>}
        <Text style={s.preg}>Tipo de cuerpo (opcional)</Text>
        <Chips
          opciones={[...SOMATOTIPOS, 'No sé'] as const}
          valor={cuerpo ?? 'No sé'}
          onCambio={(v) => setCuerpo(v && v !== 'No sé' ? (v as Somatotipo) : undefined)}
        />
        <Text style={s.ayuda}>
          {cuerpo ? TEXTO_SOMATOTIPO[cuerpo] : 'Si no lo sabes, deja "No sé": la rutina se arma igual sin este dato.'}
        </Text>
        <Text style={s.preg}>Objetivo</Text>
        <Chips opciones={OBJETIVOS} valor={objetivo} onCambio={(v) => v && setObjetivo(v as Objetivo)} />
        <Text style={s.preg}>Días por semana</Text>
        <Chips opciones={DIAS_SEMANA} valor={dias} onCambio={(v) => v && setDias(v as number)} etiqueta={(d) => `${d} días`} />
        <Text style={s.preg}>Minutos por sesión</Text>
        <Chips opciones={MINUTOS} valor={minutos} onCambio={(v) => v && setMinutos(v as number)} etiqueta={(m) => `${m} min`} />

        <Text style={s.seccion}>Tu propuesta</Text>
        <View style={s.adapt}>
          <Text style={s.adaptTit}>Adaptada a ti</Text>
          {explicarAdaptacion({ lugar, equipo, objetivo, dias, minutos, nivel, cuerpo }).map((t) => (
            <Text key={t} style={s.adaptTxt}>• {t}</Text>
          ))}
        </View>
        {rutinas.map((r) => (
          <View key={r.id} style={s.rutina}>
            <Text style={s.nombre}>{r.nombre}</Text>
            {r.ejercicios.map((e, i) => (
              <View key={e.ejercicioId} style={s.fila}>
                <Text style={s.num}>{i + 1}</Text>
                <Miniatura id={e.ejercicioId} tam={36} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[s.ej, { flex: 0 }]}>{nombre(e.ejercicioId)}</Text>
                  <Glosario texto={nombre(e.ejercicioId)} corto />
                </View>
                <Text style={s.sr}>{e.series} × {e.reps ?? '—'}</Text>
              </View>
            ))}
            {r.nota ? <Text style={s.nota}>{r.nota}</Text> : null}
          </View>
        ))}
        <Text style={s.ayuda}>
          Se guardan las rutinas y un plan de 8 semanas (2 bloques de 4: tres semanas subiendo y una de descarga) que empieza el próximo lunes.
          Podrás editar todo después.
        </Text>
        <Boton titulo={guardando ? 'Guardando…' : 'Guardar rutinas y plan de 8 semanas'} icono="checkmark" onPress={guardar} deshabilitado={guardando} />
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  cont: { padding: 16, gap: 10, paddingBottom: 40 },
  preg: { color: C.tinta, fontSize: 16, fontWeight: '700', marginTop: 6 },
  ayuda: { color: C.suave, fontSize: 13, lineHeight: 18 },
  seccion: { color: C.acentoClaro, fontSize: 18, fontWeight: '800', marginTop: 16 },
  rutina: { backgroundColor: C.panel, borderRadius: 14, padding: 14, gap: 8, borderWidth: 1, borderColor: C.linea },
  nombre: { color: C.tinta, fontSize: 16, fontWeight: '800' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { color: C.turquesa, fontWeight: '800', width: 18 },
  ej: { flex: 1, minWidth: 0, color: C.tinta, fontSize: 14 },
  sr: { color: C.turquesa, fontWeight: '700', fontSize: 14 },
  adapt: { gap: 4, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.turquesa, backgroundColor: C.panel },
  adaptTit: { color: C.turquesa, fontSize: 13, fontWeight: '800' },
  adaptTxt: { color: C.suave, fontSize: 13, lineHeight: 18 },
  nota: { color: C.suave, fontSize: 12, lineHeight: 17, marginTop: 4 },
});
