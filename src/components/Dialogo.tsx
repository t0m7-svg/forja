import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/components/ui';
import { escucharDialogos, type Peticion } from '@/lib/confirmar';
import { C } from '@/lib/estilo';

// Ventana propia para "¿Seguro?" y avisos en la versión web (va una sola vez en el _layout principal).
export function Dialogo() {
  const [p, setP] = useState<Peticion | null>(null);
  useEffect(() => {
    escucharDialogos(setP);
    return () => escucharDialogos(null);
  }, []);
  const cerrar = (si: boolean) => {
    p?.responder(si);
    setP(null);
  };
  return (
    <Modal visible={!!p} transparent animationType="fade" onRequestClose={() => cerrar(false)}>
      <Pressable style={s.fondo} onPress={() => cerrar(false)}>
        <Pressable style={s.caja} onPress={() => {}}>
          <Text style={s.titulo}>{p?.titulo}</Text>
          {!!p?.mensaje && <Text style={s.mensaje}>{p.mensaje}</Text>}
          <View style={s.botones}>
            {!p?.soloAviso && (
              <Pressable onPress={() => cerrar(false)} style={s.cancelar} hitSlop={6}>
                <Text style={s.cancelarTxt}>Cancelar</Text>
              </Pressable>
            )}
            <Boton titulo={p?.textoSi ?? 'Aceptar'} onPress={() => cerrar(true)} estilo={{ minWidth: 130 }} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(5,6,12,0.75)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  caja: { width: '100%', maxWidth: 420, backgroundColor: C.panel, borderRadius: 20, borderWidth: 1, borderColor: C.linea, padding: 20, gap: 12 },
  titulo: { color: C.tinta, fontSize: 19, fontWeight: '800' },
  mensaje: { color: C.suave, fontSize: 15, lineHeight: 21 },
  botones: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 16, marginTop: 6 },
  cancelar: { paddingHorizontal: 8, paddingVertical: 10 },
  cancelarTxt: { color: C.suave, fontSize: 15, fontWeight: '700' },
});
