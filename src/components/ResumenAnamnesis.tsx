import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type Anamnesis, requiereConsulta } from '@/lib/anamnesis';
import { fmtFecha } from '@/lib/calculos';
import { C } from '@/lib/estilo';

/** Tarjeta corta con la guía de inicio: si no está hecha invita a hacerla; si está, muestra lo principal. */
export function ResumenAnamnesis({ a, atletaId }: { a?: Anamnesis; atletaId?: string }) {
  const ir = () => router.push(atletaId ? { pathname: '/guia', params: { atleta: atletaId } } : '/guia');
  const rutinas = () => a && router.push({
    pathname: '/principiantes',
    params: { lugar: a.lugar, equipo: a.equipo.join('|'), objetivo: a.objetivo, dias: String(a.dias), minutos: String(a.minutos), ...(a.nivel ? { nivel: a.nivel } : {}), ...(atletaId ? { atleta: atletaId } : {}) },
  });
  if (!a) {
    return (
      <Pressable onPress={ir} style={s.caja}>
        <Ionicons name="clipboard-outline" size={22} color={C.turquesa} />
        <View style={{ flex: 1 }}>
          <Text style={s.tit}>Guía de inicio (3 min)</Text>
          <Text style={s.txt}>Anamnesis + cuestionario de salud PAR-Q+ y rutinas sugeridas para empezar.</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.acentoClaro} />
      </Pressable>
    );
  }
  const alerta = requiereConsulta(a);
  const datos = [a.nivel && `Nivel ${a.nivel.toLowerCase()}`, a.objetivo, `${a.dias} días × ${a.minutos} min`, a.lugar,
    a.lesiones.si && `Lesión: ${a.lesiones.detalle || 'sí'}`].filter(Boolean).join(' · ');
  return (
    <View style={[s.caja, { flexDirection: 'column', alignItems: 'stretch', borderColor: alerta ? '#f97316' : C.linea }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name={alerta ? 'warning' : 'checkmark-circle'} size={20} color={alerta ? '#f97316' : C.turquesa} />
        <Text style={[s.tit, { flex: 1 }]}>Guía de inicio · {fmtFecha(a.fecha)}</Text>
      </View>
      <Text style={s.txt}>{datos}</Text>
      {alerta && <Text style={[s.txt, { color: '#fdba74' }]}>Respondió "Sí" en el PAR-Q+: consultar a un profesional de la salud antes de subir la intensidad.</Text>}
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Pressable onPress={ir} hitSlop={8}><Text style={s.link}>Ver o editar</Text></Pressable>
        <Pressable onPress={rutinas} hitSlop={8}><Text style={s.link}>Rutinas para principiantes</Text></Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  caja: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, backgroundColor: C.panel, borderWidth: 1, borderColor: C.linea },
  tit: { color: C.tinta, fontSize: 15, fontWeight: '800' },
  txt: { color: C.suave, fontSize: 13, lineHeight: 18, marginTop: 2 },
  link: { color: C.acentoClaro, fontWeight: '700', fontSize: 14, marginTop: 6 },
});
