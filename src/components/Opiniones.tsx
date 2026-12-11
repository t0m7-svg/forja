import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton, Tarjeta } from '@/components/ui';
import { avisar } from '@/lib/confirmar';
import { C } from '@/lib/estilo';
import { APK_NUM } from '@/lib/actualizacion';
import { enviarOpinion, opinionesConectadas } from '@/lib/opiniones';

// Recuadro en Perfil para escribir opiniones o comentarios sobre la app.
export function Opiniones({ nombreInicial }: { nombreInicial?: string }) {
  const [texto, setTexto] = useState('');
  const [nombre, setNombre] = useState(nombreInicial ?? '');
  const [enviando, setEnviando] = useState(false);
  const conectado = opinionesConectadas();

  async function enviar() {
    if (texto.trim().length < 3) return avisar('Escribe tu comentario', 'Cuéntanos qué te gusta, qué falla o qué te gustaría que tuviera la app.');
    setEnviando(true);
    const ok = await enviarOpinion(texto, nombre);
    setEnviando(false);
    if (ok) {
      setTexto('');
      avisar('¡Gracias!', 'Tu comentario se envió. Nos ayuda mucho a mejorar Forja.');
    } else avisar('No se pudo enviar', 'Revisa tu conexión a internet e inténtalo de nuevo.');
  }

  return (
    <Tarjeta estilo={{ gap: 10 }}>
      <View style={s.cab}>
        <Ionicons name="chatbubbles-outline" size={20} color={C.turquesa} />
        <Text style={s.tit}>Opiniones y comentarios</Text>
      </View>
      <Text style={s.sub}>¿Qué te gusta, qué no funciona o qué te gustaría que tuviera la app? Lo leemos todo.</Text>
      <TextInput
        style={[s.input, s.area]}
        value={texto}
        onChangeText={setTexto}
        placeholder="Escribe aquí tu comentario…"
        placeholderTextColor={C.suave}
        multiline
        maxLength={2000}
      />
      <TextInput style={s.input} value={nombre} onChangeText={setNombre} placeholder="Tu nombre (opcional)" placeholderTextColor={C.suave} maxLength={80} />
      {conectado ? (
        <Boton titulo={enviando ? 'Enviando…' : 'Enviar comentario'} icono="send" onPress={enviar} deshabilitado={enviando} />
      ) : (
        <Text style={s.aviso}>El envío de comentarios se activa pronto.</Text>
      )}
      {APK_NUM > 0 && <Text style={s.version}>Versión de la app: {APK_NUM}</Text>}
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  cab: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tit: { color: C.tinta, fontSize: 17, fontWeight: '800' },
  sub: { color: C.suave, fontSize: 13, lineHeight: 18 },
  input: { backgroundColor: C.panel2, color: C.tinta, borderRadius: 10, padding: 12, fontSize: 15, borderWidth: 1, borderColor: C.linea, minWidth: 0 },
  area: { minHeight: 110, textAlignVertical: 'top' },
  version: { color: C.suave, fontSize: 12, textAlign: 'center' },
  aviso: { color: C.turquesa, fontSize: 13, fontWeight: '700', textAlign: 'center' },
});
