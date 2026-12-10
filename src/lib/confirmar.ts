import { Alert, Platform } from 'react-native';

// Pregunta Sí/No y avisos que funcionan en teléfono y en navegador.
// En el teléfono se usa la alerta nativa (Alert). En la web NO se usa window.confirm,
// porque algunos navegadores o páginas incrustadas lo bloquean: se muestra nuestra propia
// ventana (components/Dialogo.tsx), que escucha las peticiones de aquí.

export type Peticion = {
  titulo: string;
  mensaje: string;
  textoSi: string;
  soloAviso: boolean;
  responder: (si: boolean) => void;
};

let oyente: ((p: Peticion) => void) | null = null;
export function escucharDialogos(f: ((p: Peticion) => void) | null) {
  oyente = f;
}

function enWeb(titulo: string, mensaje: string, textoSi: string, soloAviso: boolean): Promise<boolean> {
  return new Promise((res) => {
    if (oyente) oyente({ titulo, mensaje, textoSi, soloAviso, responder: res });
    else res(soloAviso ? true : window.confirm(`${titulo}\n\n${mensaje}`));
  });
}

export function confirmar(titulo: string, mensaje: string, textoSi = 'Aceptar'): Promise<boolean> {
  if (Platform.OS === 'web') return enWeb(titulo, mensaje, textoSi, false);
  return new Promise((res) =>
    Alert.alert(titulo, mensaje, [
      { text: 'Cancelar', style: 'cancel', onPress: () => res(false) },
      { text: textoSi, style: 'destructive', onPress: () => res(true) },
    ], { cancelable: true, onDismiss: () => res(false) })
  );
}

export function avisar(titulo: string, mensaje: string) {
  if (Platform.OS === 'web') enWeb(titulo, mensaje, 'Entendido', true);
  else Alert.alert(titulo, mensaje);
}
