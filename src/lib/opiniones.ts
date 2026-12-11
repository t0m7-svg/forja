import { Platform } from 'react-native';

import { APK_NUM } from './actualizacion';

// ---------------------------------------------------------------------------
// Opiniones y comentarios sobre la app.
// La app no tiene servidor propio, así que los comentarios se envían a un
// formulario de Google (gratis). tomas los lee en Google Forms o en su planilla.
//
// Para conectarlo hay que poner aquí:
//  · accion: el link del formulario cambiando "viewform" por "formResponse".
//  · campoComentario / campoNombre: los nombres "entry.123..." de cada pregunta.
// Mientras estén vacíos, el recuadro avisa que todavía no está conectado.
// ---------------------------------------------------------------------------
export const FORMULARIO = {
  accion: 'https://docs.google.com/forms/d/e/1FAIpQLSc1tJh8xh25osb0ltFamRg3WjXBh8Umm_sXXQwxifVSdpVfZw/formResponse',
  campoComentario: 'entry.874365586', // pregunta "Comentario"
  campoNombre: 'entry.1660515156', // pregunta "Nombre"
};

export const opinionesConectadas = () => !!(FORMULARIO.accion && FORMULARIO.campoComentario);

/** Envía la opinión. Devuelve true si se pudo mandar. */
export async function enviarOpinion(comentario: string, nombre?: string): Promise<boolean> {
  if (!opinionesConectadas()) return false;
  const datos = new URLSearchParams();
  // Al final del comentario va desde dónde se envió (web, android o ios), para saber dónde pasa cada cosa.
  datos.append(FORMULARIO.campoComentario, `${comentario.trim()}\n\n[Forja · ${Platform.OS}${APK_NUM ? ` · APK ${APK_NUM}` : ''}]`);
  if (FORMULARIO.campoNombre && nombre?.trim()) datos.append(FORMULARIO.campoNombre, nombre.trim());
  try {
    // En la web, Google no deja leer la respuesta (CORS): con "no-cors" se envía igual, solo que no vemos el resultado.
    await fetch(FORMULARIO.accion, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: datos.toString(),
      ...(Platform.OS === 'web' ? { mode: 'no-cors' as RequestMode } : {}),
    });
    return true;
  } catch {
    return false;
  }
}
