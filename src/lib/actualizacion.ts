import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Linking, Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Aviso de actualización (solo en la app Android instalada con el APK).
//
// Cada APK sabe su número: GitHub Actions lo compila con EXPO_PUBLIC_APK_NUM = N
// (el mismo N de "forja-N.apk"). Al abrir la app se pregunta a GitHub cuál es el
// último APK publicado (release "apk-N"). Si es más nuevo, se avisa con un botón
// para descargarlo. Instalarlo encima mantiene tus datos.
// ---------------------------------------------------------------------------

/** Número de este APK (0 = no es un APK de GitHub: web, Expo Go o desarrollo). */
export const APK_NUM = Number(process.env.EXPO_PUBLIC_APK_NUM ?? 0) || 0;

const PAGINA_ULTIMO = 'https://github.com/t0m7-svg/forja/releases/latest';
const API_ULTIMO = 'https://api.github.com/repos/t0m7-svg/forja/releases/latest';
export const DESCARGA = 'https://github.com/t0m7-svg/forja/releases/latest/download/forja.apk';
// Si la persona toca "Más tarde", no se vuelve a preguntar por esa misma versión en 24 horas.
const K_POSPUESTO = 'forja.actualizacion-pospuesta.v1';
const UN_DIA = 24 * 3600 * 1000;

const numeroDe = (texto?: string | null) => {
  const n = Number(/apk-(\d+)/.exec(texto ?? '')?.[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Número del último APK publicado, o null si no se pudo saber (sin internet, etc.). */
export async function ultimoApk(): Promise<number | null> {
  // 1) github.com/.../releases/latest redirige a .../releases/tag/apk-N: el número sale de la dirección final.
  try {
    const r = await fetch(PAGINA_ULTIMO, { method: 'HEAD' });
    const n = numeroDe(r.url);
    if (n) return n;
  } catch { /* se intenta con la API */ }
  // 2) Respaldo: la API de GitHub (tiene un límite de consultas por hora).
  try {
    const r = await fetch(API_ULTIMO, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return null;
    return numeroDe(((await r.json()) as { tag_name?: string }).tag_name);
  } catch {
    return null;
  }
}

/** ¿Hay que avisar? Devuelve el número nuevo o null. */
export async function hayActualizacion(actual = APK_NUM, ahora = Date.now()): Promise<number | null> {
  if (Platform.OS !== 'android' || actual <= 0) return null;
  const ultimo = await ultimoApk();
  if (!ultimo || ultimo <= actual) return null;
  const pospuesto = JSON.parse((await AsyncStorage.getItem(K_POSPUESTO)) ?? 'null') as { n: number; hasta: number } | null;
  if (pospuesto && pospuesto.n === ultimo && ahora < pospuesto.hasta) return null;
  return ultimo;
}

/** Revisa y, si hay una versión nueva, muestra el aviso. Se llama una vez al abrir la app. */
export async function revisarActualizacion() {
  const nueva = await hayActualizacion();
  if (!nueva) return;
  Alert.alert(
    'Hay una versión nueva de Forja',
    `Ya está disponible la versión ${nueva} (tienes la ${APK_NUM}). Descárgala e instálala encima de la actual: tus rutinas e historial se mantienen.`,
    [
      { text: 'Más tarde', style: 'cancel', onPress: () => AsyncStorage.setItem(K_POSPUESTO, JSON.stringify({ n: nueva, hasta: Date.now() + UN_DIA })) },
      { text: 'Descargar', onPress: () => Linking.openURL(DESCARGA) },
    ],
  );
}
