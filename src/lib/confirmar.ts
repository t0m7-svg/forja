import { Alert, Platform } from 'react-native';

// Pregunta Sí/No que funciona en teléfono y en navegador.
export function confirmar(titulo: string, mensaje: string, textoSi = 'Aceptar'): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`));
  return new Promise((res) =>
    Alert.alert(titulo, mensaje, [
      { text: 'Cancelar', style: 'cancel', onPress: () => res(false) },
      { text: textoSi, style: 'destructive', onPress: () => res(true) },
    ], { cancelable: true, onDismiss: () => res(false) })
  );
}

export function avisar(titulo: string, mensaje: string) {
  if (Platform.OS === 'web') window.alert(`${titulo}\n\n${mensaje}`);
  else Alert.alert(titulo, mensaje);
}
