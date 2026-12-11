import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { Dialogo } from '@/components/Dialogo';
import { revisarActualizacion } from '@/lib/actualizacion';
import { C } from '@/lib/estilo';

SplashScreen.preventAutoHideAsync();

// En la web, la app siempre parte en INICIO aunque el enlace o el acceso directo de la
// pantalla de inicio se haya guardado estando en otra pestaña (por ejemplo /perfil).
const PESTANAS = ['/perfil', '/historial', '/atletas', '/avanzado'];
const partirEnInicio = Platform.OS === 'web' && typeof window !== 'undefined' && PESTANAS.includes(window.location.pathname.replace(/\/+$/, ''));

export default function Layout() {
  useEffect(() => {
    SplashScreen.hideAsync();
    if (partirEnInicio) setTimeout(() => router.replace('/'), 0);
    // App Android: si hay un APK más nuevo, avisar (espera un poco para no tapar la pantalla de inicio).
    const t = setTimeout(revisarActualizacion, 2500);
    return () => clearTimeout(t);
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
