import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { useBarraPestanas } from '@/lib/barraPestanas';
import { C } from '@/lib/estilo';

export default function LayoutPestanas() {
  const { angosto, barra, etiqueta } = useBarraPestanas();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.fondo },
        headerTitleStyle: { color: C.tinta, fontWeight: '800', fontSize: angosto ? 22 : 26, letterSpacing: 0.5 },
        tabBarLabelStyle: etiqueta,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: C.fondo },
        tabBarStyle: barra,
        tabBarActiveTintColor: C.acentoClaro,
        tabBarInactiveTintColor: C.suave,
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'INICIO', tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="avanzado"
        options={{ title: 'AVANZADO', tabBarIcon: ({ color, size }) => <Ionicons name="rocket" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="historial"
        options={{ title: 'HISTORIAL', tabBarIcon: ({ color, size }) => <Ionicons name="calendar" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="atletas"
        options={{ title: 'ATLETAS', tabBarIcon: ({ color, size }) => <Ionicons name="people" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'PERFIL', tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" color={color as string} size={size} /> }}
      />
    </Tabs>
  );
}
