import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Dialogo } from '@/components/Dialogo';
import { C } from '@/lib/estilo';

SplashScreen.preventAutoHideAsync();

export default function Layout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.fondo },
          headerTintColor: C.acentoClaro,
          headerTitleStyle: { color: C.tinta },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: C.fondo },
          headerBackTitle: 'Atrás',
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="rutina/[id]" options={{ title: 'Rutina', presentation: 'modal' }} />
        <Stack.Screen name="entrenar" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="sesion/[id]" options={{ title: 'Entrenamiento' }} />
        <Stack.Screen name="ejercicio/[id]" options={{ title: 'Ejercicio' }} />
        <Stack.Screen name="atleta/[id]" options={{ title: 'Atleta' }} />
        <Stack.Screen name="grupo/[id]" options={{ title: 'Grupo', presentation: 'modal' }} />
        <Stack.Screen name="plan/[id]" options={{ title: 'Macrociclo' }} />
        <Stack.Screen name="guia" options={{ title: 'Guía de inicio' }} />
        <Stack.Screen name="principiantes" options={{ title: 'Rutinas para principiantes' }} />
      </Stack>
      <Dialogo />
    </>
  );
}
