import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { C } from '@/lib/estilo';

export default function LayoutPestanas() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.fondo },
        headerTitleStyle: { color: C.tinta, fontWeight: '800', fontSize: 20 },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: C.fondo },
        tabBarStyle: { backgroundColor: '#000000', borderTopColor: C.linea },
        tabBarActiveTintColor: C.acentoClaro,
        tabBarInactiveTintColor: C.suave,
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Plan', tabBarIcon: ({ color, size }) => <Ionicons name="git-network-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="historial"
        options={{ title: 'Historial', tabBarIcon: ({ color, size }) => <Ionicons name="calendar" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="ejercicios"
        options={{ title: 'Ejercicios', tabBarIcon: ({ color, size }) => <Ionicons name="list" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="atletas"
        options={{ title: 'Atletas', tabBarIcon: ({ color, size }) => <Ionicons name="people" color={color as string} size={size} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" color={color as string} size={size} /> }}
      />
    </Tabs>
  );
}
