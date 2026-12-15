import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import { File as ArchivoFS } from 'expo-file-system';
import { useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Boton } from '@/components/ui';
import { type Compartible, enviar, importar, MAX_QR, tieneCodigo } from '@/lib/compartir';
import { C } from '@/lib/estilo';
import { type Analisis, analizarCsv, guardarImportacion, NOMBRE_FORMATO, PLANTILLA_CSV } from '@/lib/importarCsv';
import { leerRutinas } from '@/lib/almacen';
import { normalizar } from '@/lib/nombresIngles';

/** Ventana del entrenador: QR para escanear en persona o envío por WhatsApp/correo. */
export function CompartirModal({ datos, onCerrar }: { datos: Compartible | null; onCerrar: () => void }) {
  const qrCabe = !!datos && datos.codigo.length <= MAX_QR;
  return (
    <Modal visible={!!datos} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={s.fondo} onPress={onCerrar}>
        <Pressable style={s.caja} onPress={() => {}}>
          <View style={s.cab}>
            <Text style={s.tit} numberOfLines={1}>Compartir «{datos?.titulo}»</Text>
            <Pressable onPress={onCerrar} hitSlop={10}><Ionicons name="close" size={24} color={C.suave} /></Pressable>
          </View>
          {qrCabe ? (
            <>
              <View style={s.qr}>
                <QRCode value={datos!.codigo} size={250} ecl="L" backgroundColor="#ffffff" color="#000000" />
              </View>
              <Text style={s.nota}>En persona: tu alumno abre Forja → Inicio → <Text style={s.b}>Importar</Text> → <Text style={s.b}>Escanear QR</Text>.</Text>
            </>
          ) : (
            <Text style={s.nota}>Este plan es muy grande para un QR. Envíalo por mensaje: tu alumno solo copia el mensaje y abre Forja.</Text>
          )}
          <Boton titulo="Enviar por WhatsApp, correo…" icono="share-social-outline" onPress={() => datos && enviar(datos)} />
          <Text style={s.nota}>A distancia: tu alumno mantiene presionado el mensaje → <Text style={s.b}>Copiar</Text> y abre Forja. La app lo detecta y pregunta si importarlo.</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Ventana del alumno: escanear QR, pegar lo copiado o escribir el código. */
export function ImportarModal({ visible, onCerrar, onListo }: { visible: boolean; onCerrar: () => void; onListo: (msj: string) => void }) {
  const [modo, setModo] = useState<'menu' | 'camara' | 'texto' | 'csv'>('menu');
  const [csv, setCsv] = useState<Analisis | null>(null);
  const [conHistorial, setConHistorial] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [elegidas, setElegidas] = useState<Set<string>>(new Set());
  const [enForja, setEnForja] = useState<Set<string>>(new Set()); // nombres (normalizados) de rutinas que ya existen
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [permiso, pedirPermiso] = useCameraPermissions();
  const leido = useRef(false);

  function cerrar() {
    setModo('menu'); setTexto(''); setError(''); setCsv(null); leido.current = false;
    onCerrar();
  }
  async function hacer(t: string) {
    try {
      const msj = await importar(t);
      cerrar();
      onListo(msj);
    } catch (e) {
      setError((e as Error).message);
      leido.current = false;
    }
  }
  async function pegar() {
    setError('');
    const t = await Clipboard.getStringAsync().catch(() => '');
    if (tieneCodigo(t)) hacer(t);
    else setError('Lo que tienes copiado no es una rutina de Forja. Mantén presionado el mensaje que te enviaron → Copiar, y vuelve a intentar.');
  }
  // ---------- CSV (Hevy, Strong o plantilla) ----------
  async function elegirCsv() {
    setError('');
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/comma-separated-values', 'text/plain', 'application/vnd.ms-excel', '*/*'], copyToCacheDirectory: true });
      if (r.canceled || !r.assets?.[0]) return;
      const a = r.assets[0];
      const contenido = a.file ? await a.file.text() : await new ArchivoFS(a.uri).text();
      const an = analizarCsv(contenido);
      const ya = new Set((await leerRutinas()).map((r) => normalizar(r.nombre)));
      setEnForja(ya);
      // Vienen marcadas las rutinas que hiciste en los últimos 60 días (las más viejas suelen ser planes que ya no usas)
      // y las que ya tienes en Forja, para que se actualicen con lo último que hiciste en Hevy.
      const reciente = Math.max(...an.rutinas.map((r) => r.ultima ?? 0));
      setElegidas(new Set(an.rutinas.filter((r) => !r.ultima || r.ultima >= reciente - 60 * 86400000 || ya.has(normalizar(r.nombre))).map((r) => r.nombre)));
      setCsv(an);
      setModo('csv');
    } catch (e) {
      setError((e as Error).message || 'No se pudo leer el archivo.');
    }
  }
  async function importarCsv() {
    if (!csv) return;
    setGuardando(true);
    try {
      const r = await guardarImportacion(csv, conHistorial, elegidas);
      const partes = [`${r.rutinas} ${r.rutinas === 1 ? 'rutina nueva' : 'rutinas nuevas'}`];
      if (r.sesiones) partes.push(`${r.sesiones} entrenamientos al historial`);
      let msj = `Se importaron ${partes.join(' y ')} desde ${NOMBRE_FORMATO[csv.formato]}.`;
      if (r.actualizadas) msj += ` ${r.actualizadas} ${r.actualizadas === 1 ? 'rutina que ya tenías se actualizó' : 'rutinas que ya tenías se actualizaron'}.`;
      if (r.nuevos.length) msj += `\n\n${r.nuevos.length} ejercicios no estaban en Forja y se crearon como propios: ${r.nuevos.slice(0, 8).join(', ')}${r.nuevos.length > 8 ? '…' : ''}.`;
      cerrar();
      onListo(msj);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGuardando(false);
    }
  }
  async function plantilla() {
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([PLANTILLA_CSV], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'plantilla-forja.csv'; a.click();
      URL.revokeObjectURL(url);
    } else {
      await Clipboard.setStringAsync(PLANTILLA_CSV);
      setError('');
      setTexto('');
      setModo('menu');
      onListo('Plantilla copiada. Pégala en Excel o Google Sheets, completa tus rutinas y guárdala como CSV.');
    }
  }

  async function camara() {
    setError('');
    if (!permiso?.granted) {
      const r = await pedirPermiso();
      if (!r.granted) { setError('Sin permiso de cámara no se puede escanear. Actívalo en los ajustes del teléfono.'); return; }
    }
    leido.current = false;
    setModo('camara');
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cerrar}>
      <Pressable style={s.fondo} onPress={cerrar}>
        <Pressable style={s.caja} onPress={() => {}}>
          <View style={s.cab}>
            <Text style={s.tit}>Importar rutina o plan</Text>
            <Pressable onPress={cerrar} hitSlop={10}><Ionicons name="close" size={24} color={C.suave} /></Pressable>
          </View>

          {modo === 'camara' ? (
            <>
              <View style={s.camara}>
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={(r) => {
                    if (leido.current || !tieneCodigo(r.data)) return;
                    leido.current = true;
                    hacer(r.data);
                  }}
                />
                <View style={s.marco} pointerEvents="none" />
              </View>
              <Text style={s.nota}>Apunta al código QR que muestra tu entrenador.</Text>
              <Boton titulo="Volver" variante="secundario" onPress={() => setModo('menu')} />
            </>
          ) : modo === 'csv' && csv ? (
            <ScrollView contentContainerStyle={{ gap: 10 }} style={{ maxHeight: 460 }}>
              <Text style={s.nota}>Archivo de <Text style={s.b}>{NOMBRE_FORMATO[csv.formato]}</Text>. Marca las rutinas que quieres crear o actualizar ({elegidas.size} de {csv.rutinas.length}):</Text>
              {csv.rutinas.map((r) => {
                const si = elegidas.has(r.nombre);
                return (
                  <Pressable key={r.nombre} style={[s.rut, si && { borderColor: C.acento }]} onPress={() => setElegidas((x) => { const n = new Set(x); if (si) n.delete(r.nombre); else n.add(r.nombre); return n; })}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name={si ? 'checkbox' : 'square-outline'} size={22} color={si ? C.acentoClaro : C.suave} />
                      <Text style={[s.opTit, { flex: 1 }]} numberOfLines={1}>{r.nombre}</Text>
                      {enForja.has(normalizar(r.nombre)) ? <Text style={s.etqAct}>{si ? 'Se actualizará' : 'Ya en Forja'}</Text> : null}
                      {r.ultima ? <Text style={s.nota}>{new Date(r.ultima).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: '2-digit' })}</Text> : null}
                    </View>
                    <Text style={s.nota} numberOfLines={3}>{r.ejercicios.map((e) => `${e.nombre} ${e.series}×${e.reps ?? '—'}`).join(' · ')}</Text>
                  </Pressable>
                );
              })}
              {csv.formato !== 'forja' && (
                <>
                  <Text style={s.nota}>Hevy y Strong exportan tus entrenamientos, no tus rutinas: cada rutina se armó con la última vez que hiciste ese entrenamiento. Si cambiaste una rutina en Hevy, entrénala (y guarda el entrenamiento) antes de exportar; si no, el archivo trae la versión anterior. Una rutina creada que nunca entrenaste no viene en el archivo.</Text>
                  <View style={s.fila}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.b}>Importar también el historial</Text>
                      <Text style={s.nota}>{csv.sesiones.length} entrenamientos con sus kilos y repeticiones.</Text>
                    </View>
                    <Switch value={conHistorial} onValueChange={setConHistorial} trackColor={{ true: C.acento, false: C.linea }} thumbColor="#fff" />
                  </View>
                </>
              )}
              <Boton titulo={guardando ? 'Importando…' : 'Importar'} icono="download-outline" deshabilitado={guardando || (!elegidas.size && !(conHistorial && csv.sesiones.length))} onPress={importarCsv} />
              <Boton titulo="Volver" variante="texto" onPress={() => { setCsv(null); setModo('menu'); }} />
            </ScrollView>
          ) : modo === 'texto' ? (
            <ScrollView contentContainerStyle={{ gap: 10 }}>
              <TextInput style={s.codigo} value={texto} onChangeText={setTexto} placeholder="Pega aquí el mensaje" placeholderTextColor={C.suave} multiline />
              <Boton titulo="Importar" icono="download-outline" deshabilitado={!texto.trim()} onPress={() => hacer(texto)} />
              <Boton titulo="Volver" variante="texto" onPress={() => setModo('menu')} />
            </ScrollView>
          ) : (
            <View style={{ gap: 10 }}>
              <Opcion icono="qr-code-outline" titulo="Escanear QR" texto="Si estás con tu entrenador." onPress={camara} />
              <Opcion icono="clipboard-outline" titulo="Pegar el mensaje copiado" texto="Si te lo mandaron por WhatsApp o correo: copia el mensaje y toca aquí." onPress={pegar} />
              <Opcion icono="document-text-outline" titulo="Archivo CSV" texto="Desde Hevy, Strong u otra app, o desde una planilla de Excel." onPress={elegirCsv} />
              <Pressable onPress={() => setModo('texto')} hitSlop={6}><Text style={s.link}>Escribir o pegar a mano</Text></Pressable>
              <Pressable onPress={plantilla} hitSlop={6}><Text style={s.link}>{Platform.OS === 'web' ? 'Descargar plantilla CSV' : 'Copiar plantilla CSV'}</Text></Pressable>
            </View>
          )}
          {!!error && <Text style={s.error}>{error}</Text>}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Opcion({ icono, titulo, texto, onPress }: { icono: 'qr-code-outline' | 'clipboard-outline' | 'document-text-outline'; titulo: string; texto: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={s.op}>
      <Ionicons name={icono} size={28} color={C.turquesa} />
      <View style={{ flex: 1 }}>
        <Text style={s.opTit}>{titulo}</Text>
        <Text style={s.nota}>{texto}</Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 18 },
  caja: { backgroundColor: C.panel, borderRadius: 18, padding: 18, gap: 12, borderWidth: 1, borderColor: C.linea, width: '100%', maxWidth: 460, alignSelf: 'center' },
  cab: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  tit: { flex: 1, color: C.tinta, fontSize: 18, fontWeight: '800' },
  qr: { alignSelf: 'center', padding: 14, backgroundColor: '#fff', borderRadius: 14 },
  nota: { color: C.suave, fontSize: 13, lineHeight: 18 },
  b: { color: C.tinta, fontWeight: '700' },
  camara: { height: 300, borderRadius: 14, overflow: 'hidden', backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  marco: { width: 210, height: 210, borderWidth: 3, borderColor: C.turquesa, borderRadius: 16 },
  codigo: { backgroundColor: C.panel2, color: C.tinta, borderRadius: 12, padding: 12, minHeight: 140, maxHeight: 260, textAlignVertical: 'top', fontSize: 13 },
  op: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 14, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.linea },
  opTit: { color: C.tinta, fontSize: 16, fontWeight: '800' },
  etqAct: { color: C.turquesa, fontSize: 11, fontWeight: '700' },
  link: { color: C.acentoClaro, textAlign: 'center', fontWeight: '600', paddingVertical: 6 },
  error: { color: C.peligro, fontSize: 13, lineHeight: 18 },
  rut: { padding: 12, borderRadius: 12, backgroundColor: C.panel2, gap: 4, borderWidth: 1, borderColor: C.linea },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, backgroundColor: C.panel2 },
});
