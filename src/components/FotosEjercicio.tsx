import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { C } from '@/lib/estilo';

// Muestra las dos fotos del ejercicio (posición inicial y final) como un movimiento continuo:
// la foto final aparece y desaparece con un fundido suave, con una pausa en cada extremo,
// como si fuera una repetición en cámara lenta. Tocar la imagen pausa o reanuda.
const PAUSA = 600; // ms quieto en cada posición
const CAMBIO = 1100; // ms que dura el paso de una posición a la otra

export function FotosEjercicio({ imgs }: { imgs: [number, number] }) {
  const mezcla = useRef(new Animated.Value(0)).current; // 0 = inicio, 1 = final
  const anim = useRef<Animated.CompositeAnimation | null>(null);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado) return;
    const ir = (a: number) => Animated.timing(mezcla, { toValue: a, duration: CAMBIO, easing: Easing.inOut(Easing.cubic), useNativeDriver: true });
    anim.current = Animated.loop(Animated.sequence([Animated.delay(PAUSA), ir(1), Animated.delay(PAUSA), ir(0)]));
    anim.current.start();
    return () => anim.current?.stop();
  }, [pausado, mezcla]);

  // Un leve acercamiento acompaña el movimiento para que se sienta más vivo.
  const escala = mezcla.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.015, 1] });
  const etqInicio = mezcla.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.35, 0.35] });
  const etqFinal = mezcla.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.35, 0.35, 1] });

  return (
    <Pressable onPress={() => setPausado((p) => !p)} style={s.caja}>
      <Animated.View style={[s.foto, { transform: [{ scale: escala }] }]}>
        <Image source={imgs[0]} style={StyleSheet.absoluteFill} contentFit="contain" />
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: mezcla }]}>
          <Image source={imgs[1]} style={StyleSheet.absoluteFill} contentFit="contain" />
        </Animated.View>
      </Animated.View>
      <View style={s.etiquetas} pointerEvents="none">
        <Animated.Text style={[s.etq, { opacity: etqInicio }]}>Inicio</Animated.Text>
        <Animated.Text style={[s.etq, { opacity: etqFinal }]}>Final</Animated.Text>
      </View>
      {pausado && (
        <View style={s.pausa} pointerEvents="none">
          <Ionicons name="play" size={16} color="#fff" />
          <Text style={s.pausaTxt}>Pausado · toca para seguir</Text>
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  caja: { borderRadius: 16, overflow: 'hidden', backgroundColor: C.panel },
  foto: { width: '100%', aspectRatio: 3 / 2, maxHeight: 420 },
  etiquetas: { position: 'absolute', top: 10, left: 10, flexDirection: 'row', gap: 6 },
  etq: { backgroundColor: 'rgba(0,0,0,0.65)', color: '#fff', fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, overflow: 'hidden' },
  pausa: { position: 'absolute', bottom: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  pausaTxt: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
