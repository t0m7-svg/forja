# Forja: registra tus rutinas de gimnasio

App para iPhone y Android hecha con **Expo** (React Native + TypeScript). Armas tus rutinas, anotas cada serie (kg y repeticiones) mientras entrenas, y la app guarda tu historial, tus récords y tu progreso por ejercicio.

> "Forja" es un nombre provisional. Las fotos de ejercicios vienen de Free Exercise DB (dominio público). Se cambia en `app.json` (campo `name`).

## Qué hace esta primera versión

- **Rutinas**: plantillas con ejercicios y número de series. Hay dos de ejemplo (Torso y Pierna) para partir.
- **Entrenamiento en vivo**: cronómetro, tabla de series con kg, reps y **RPE**, columna **Anterior** con lo que hiciste la última vez, botón ✓ para marcar cada serie, temporizador de descanso que **parte solo al marcar ✓** según el ejercicio (con vibración) y opción de agregar ejercicios o series sobre la marcha. Si cierras la app, el entrenamiento sigue ahí.
- **RPE y RIR**: al marcar una serie, la app te pregunta qué tan dura fue (RPE 1 a 10) y muestra las repeticiones en reserva (RIR) equivalentes. Se puede desactivar la pregunta.
- **Historial**: gráfico de progreso por día (volumen, series o minutos, últimos 14 o 30 días; toca una barra para ver el día) y cada entrenamiento con fecha, duración, volumen (kg × reps) y series. Marca 🏆 cuando superas tu récord.
- **Categorías**: Gimnasio, Casa, Entrenamiento funcional y Halterofilia, para filtrar ejercicios según dónde o cómo entrenas.
- **Ejercicios** (ya no es pestaña: está en **Agregar ejercicios** al crear una rutina o entrenar; el botón (i) abre la ficha): biblioteca de ejercicios en español (incluye ejercicios para casa, funcionales y de halterofilia: arranque, dos tiempos y sus variantes) con **músculos principales y secundarios**, **fotos de técnica** (posición inicial y final), pasos de cómo hacerlo, un **video de técnica** elegido para cada uno, **descanso sugerido**, ejercicios propios, y por cada uno: mayor peso, 1RM estimado, más reps, mejor volumen y un gráfico de progreso.
- Funciona en **celular, tablet y computador** (en pantallas grandes el contenido se centra y las rutinas se ven en 2 columnas). En el computador: `npx expo start` y presiona `w`.
- Todos los datos se guardan **en el dispositivo** (no hay cuentas todavía), así que el teléfono y el computador no comparten historial.

## RPE y RIR: cómo usarlos

La app usa la escala **RPE basada en repeticiones en reserva** (Zourdos y cols., 2016; Helms y cols., 2016), que es la escala de Borg CR10 adaptada a las pesas. La escala de Borg 6-20 es para ejercicio aeróbico y no sirve bien para series de fuerza.

| RPE | RIR | Qué significa |
|---|---|---|
| 10 | 0 | No podías hacer ni una repetición más |
| 9 | 1 | Te quedaba 1 |
| 8 | 2 | Te quedaban 2 |
| 7 | 3 | Te quedaban 3 |
| 6 o menos | 4 o más | Calentamiento o serie ligera |

- **RIR = 10 − RPE**. Son la misma información vista de dos formas, por eso la app las mantiene sincronizadas en lugar de pedirte dos números.
- Para ganar músculo, la mayoría de las series efectivas se hacen entre **RPE 7 y 9** (1 a 3 RIR). Para fuerza máxima se usan series pesadas a RPE 8-9.
- Al principio cuesta estimar bien: los principiantes suelen subestimar cuántas reps les quedaban. Mejora con práctica.
- Si anotas el RPE, el **1RM estimado** suma las reps en reserva, así que es más preciso.

## Paso a paso para empezar (desde cero)

### 1. Instala los programas (una sola vez)

1. **Node.js** (versión LTS): https://nodejs.org → descarga e instala con las opciones por defecto.
2. **Visual Studio Code**: https://code.visualstudio.com → es el editor donde vas a ver y cambiar el código.
3. En tu teléfono, instala **Expo Go** desde App Store o Google Play.

Para comprobar que Node quedó instalado, abre una terminal (Windows: "PowerShell"; Mac: "Terminal") y escribe:

```bash
node -v
```

Debe mostrar algo como `v22.x.x`.

### 2. Abre el proyecto

1. Clona el proyecto desde GitHub (ver "Trabajar con GitHub desde VS Code" más abajo), o descomprime un zip si te enviaron uno.
2. Abre Visual Studio Code → **File > Open Folder** (Archivo > Abrir carpeta) → elige la carpeta `forja`.
3. Abre la terminal integrada: menú **Terminal > New Terminal**.
4. Instala las dependencias (tarda unos minutos la primera vez):

```bash
npm install
```

### 3. Corre la app en tu teléfono

```bash
npx expo start
```

Aparece un **código QR** en la terminal.

- **iPhone**: abre la cámara normal y apunta al QR.
- **Android**: abre Expo Go y toca "Scan QR code".

El teléfono y el computador deben estar en la **misma red Wi-Fi**. Si no conecta, detén con `Ctrl + C` y prueba `npx expo start --tunnel`.

Cada vez que guardas un archivo en VS Code, la app del teléfono se actualiza sola. Para verla en el navegador del computador, presiona la tecla `w` en la terminal.

### 4. Prueba rápida

1. En **Entrenar**, toca "Usar rutinas de ejemplo".
2. Toca **Empezar** en "Torso".
3. Escribe kg y reps en la primera serie y toca ✓. Parte el descanso abajo.
4. Toca **Terminar**. Lo verás en **Historial**, y en **Ejercicios > Press de banca** aparecen tus récords.
5. La próxima vez que hagas Torso, la columna **Anterior** te mostrará lo que levantaste.

### 5. Plan de prueba (datos de ejemplo)

Si el Historial está vacío, toca **Cargar plan de prueba** (en Historial) o **Probar la app con un plan de prueba** (en Entrenar).
Se crean 3 rutinas "Plan de prueba" (Torso, Pierna, Halterofilia y funcional), 2 atletas de ejemplo con su grupo, un macrociclo de fuerza y unas 10 sesiones de 4 semanas,
3 días por semana, con sobrecarga progresiva (el peso sube cada semana y el RPE también). Así puedes ver el gráfico,
los récords y la columna Anterior sin haber entrenado. Para quitarlos, baja al final del Historial y toca
**Borrar datos de prueba**: solo se borra lo de ejemplo (todo lo que tiene id `demo-…`). El código está en `src/lib/demo.ts`.

## Modo entrenador: atletas y grupos (pestaña Atletas)

- Agrega atletas o clientes por nombre. Cada uno tiene su ficha con notas, gráfico de progreso e historial.
- Crea **grupos** y toca **Entrenar juntos**: todos hacen la misma rutina en este teléfono. Arriba del entrenamiento
  aparece un chip por atleta (con sus series hechas, ej. `3/14`); toca un nombre para anotar SUS kg, reps y RPE.
  La columna Anterior y los pesos propuestos salen del historial de ese atleta.
- Con **Sumar** agregas a alguien a mitad del entrenamiento. Al terminar se guarda un registro por atleta.
- En Historial y en cada ejercicio puedes filtrar por atleta ("Yo" = tú).
- Supuesto: el cronómetro de descanso es uno solo para todo el grupo.

## Pliometría

Categoría **Pliometría** con 15 ejercicios (saltos simples, repetidos, a una pierna, salto en profundidad, flexión
pliométrica y lanzamientos con balón medicinal). Se cuentan **contactos** (anótalos en REPS): principiante ~80-100
por sesión, intermedio ~100-120, avanzado ~120-140. Descanso completo (60-120 s) y siempre después del calentamiento.
Código: `src/lib/pliometria.ts`.

## Compartir rutinas y planes con alumnos (sin servidor)

- En una rutina o en un macrociclo toca **Compartir con alumnos**. Aparece un **código QR** y el botón
  **Enviar por WhatsApp, correo…**.
- **En persona:** el alumno abre Forja → Plan → **Importar → Escanear QR** y apunta la cámara (la app pide permiso la primera vez).
- **A distancia:** le mandas el mensaje; el alumno lo mantiene presionado → **Copiar** y abre Forja. En Android la app
  detecta sola el mensaje copiado y pregunta si importarlo. En iPhone: Plan → Importar → **Pegar el mensaje copiado**.
- Los planes muy grandes (más de ~2300 caracteres) no caben en un QR: en ese caso se usa el mensaje.
- Supuesto: no hay servidor ni cuentas; si cambias el plan, hay que volver a enviarlo. Código: `src/lib/compartir.ts`,
  `src/components/Compartir.tsx`. Los códigos antiguos `FORJA1:` siguen funcionando.

## Guía de inicio solo la primera vez

- La guía (anamnesis + PAR-Q+) se abre sola una única vez, la primera vez que se usa la app. Tiene **Omitir** arriba.
  Después se puede ver o editar desde **Perfil**.

## Modo "Solo hoy"

- Botón turquesa **Solo hoy** en Plan: esconde todo y muestra solo la rutina que toca hoy con un botón grande **Empezar**.
- Al activarlo pregunta si quieres que la app abra siempre así. Se cambia con la línea "Al abrir la app: …" bajo el botón.
- **Ver la app completa** vuelve al menú normal. Código: `src/components/SoloHoy.tsx`.

## Guía de inicio (anamnesis + PAR-Q+) y rutinas para principiantes

- 7 pasos cortos con respuestas de un toque: día a día, pasatiempos, sueño, transporte, nivel de actividad, motivación,
  objetivo, tiempo disponible, alcohol, tabaco, lesiones/cirugías, diagnósticos cardíacos o respiratorios, las 7 preguntas
  generales del PAR-Q+ y dónde entrenas (en casa: qué equipamiento tienes).
- Si responde "Sí" a alguna pregunta de salud, recomienda consultar a un profesional antes de subir la intensidad.
- Se abre desde el aviso "¿Recién empiezas?" en Plan, desde Perfil, o desde la ficha de un atleta (queda guardada en el atleta).
- Al final arma **rutinas para principiantes** según lugar, equipamiento y objetivo (A y B de cuerpo completo, y C de
  resistencia aeróbica si entrena 4-5 días) y un plan de 8 semanas que empieza el próximo lunes.
  También están en Plan → **Rutinas para principiantes**.
- En la pantalla de rutinas para principiantes también se pregunta el **nivel de actividad física** y el **tipo de cuerpo**
  (endomorfo, mesomorfo, ectomorfo o "No sé", que lo omite). El nivel cambia las series (sedentario −1, avanzado +1) y
  el tipo de cuerpo el trabajo aeróbico y los descansos. El somatotipo es solo orientativo.
- Las rutinas ahora guardan **reps** (ej. 8-12, 30 s) y una **nota**; al entrenar se ve "Objetivo: 3 × 8-12".
- Código: `src/app/guia.tsx`, `src/lib/anamnesis.ts`, `src/app/principiantes.tsx`, `src/lib/principiantes.ts`.

## Resistencia aeróbica

- Categoría **Resistencia aeróbica** en Ejercicios con 13 métodos: continuo (caminata, zona 2, tempo, progresivo),
  fartlek, cuestas, intervalos extensivos, 4×4 noruego, pirámide, HIIT 30/30, Tabata, sprints (SIT) y circuito sin equipamiento.
  Cada uno explica cómo hacerlo y la intensidad (zona, RPE). Código: `src/lib/aerobico.ts`.

## Perfil

Pestaña **Perfil**: nombre, estatura, edad, sexo, peso meta y objetivo (perder grasa, ganar masa muscular, aumentar
fuerza, rendimiento deportivo o salud general). Registra peso, cintura y % de grasa (uno por día) y ve:
- IMC, gráficos de peso y cintura, y cuánto falta para tu meta.
- Ritmo semanal de cambio de peso (recta de las últimas 4 semanas) comparado con el rango recomendado:
  perder grasa −0,5 a −1% por semana; ganar masa +0,25 a +0,5% por semana.
- 1RM estimado de sentadilla, banca, peso muerto y press militar, su cambio vs. las 4 semanas anteriores y la fuerza relativa.
- Actividad de los últimos 7 días (y meta OMS de 150 min si tu objetivo es salud).
Código: `src/lib/progreso.ts` y `src/app/(tabs)/perfil.tsx`.

## Herramientas durante el entrenamiento

Arriba del entrenamiento está el botón **kg↔lb · 1RM**:
- Conversor en vivo: escribes kilos y ves libras al tiro (y al revés).
- Calculadora de 1RM con **Epley** (peso × (1 + reps/30)) y **Brzycki** (peso × 36 / (37 − reps)), su promedio y
  una tabla de cargas del 60% al 100%. Son más precisas con 10 repeticiones o menos.

## Calentamiento y movilidad articular

- En **Agregar ejercicios** hay dos categorías: **Calentamiento** (trote, desplazamientos, zancadas, sentadillas, saltos suaves…)
  y **Movilidad articular** (17 ejercicios de cuello a tobillos: círculos de hombros, gato-camello, rotación torácica,
  cadera 90/90, rodilla a la pared…). Se agregan a una rutina o al entrenamiento como cualquier ejercicio.
- No tienen descanso: al marcar ✓ pasas directo al siguiente. En los ejercicios por tiempo, anota los segundos en REPS.
- Código: `src/lib/calentamiento.ts` y `src/lib/movilidad.ts`.

## Descanso editable

- Cada ejercicio del entrenamiento muestra "Entre series 1:30 · Al cambiar 2:00": tócalo para cambiar ambos tiempos.
- Al marcar ✓ la última serie de un ejercicio corre el descanso **de cambio** ("CAMBIO → siguiente ejercicio").
- Mientras corre el descanso, toca el reloj para editarlo. Lo que elijas queda guardado para ese ejercicio.
- El descanso se muestra **a pantalla completa** con números gigantes y un recuadro grande con la siguiente serie o el
  siguiente ejercicio (y su peso × reps), para verlo de lejos. El contador cambia de color: turquesa → amarillo (mitad) → naranjo (último 20%) → rojo (últimos 5 s). "Ver rutina" lo achica a una barra abajo; tócala para agrandarlo.
- Código: `src/components/EditorDescanso.tsx` y `src/components/DescansoPantalla.tsx`.

## Periodización (pestaña Plan, la de inicio)

- **Macrociclo**: la temporada o preparación completa (por ejemplo 12 semanas hasta una competencia).
- **Mesociclo**: bloque de 2 a 6 semanas. Tipos (periodización por bloques, Issurin):
  Acumulación (volumen alto, RPE 6-8), Transformación (más intensidad, RPE 7-9), Realización (puesta a punto, RPE 8-10)
  y Transición (recuperación activa).
- **Microciclo**: una semana. Tipo (introductorio, carga, choque, descarga, competencia, recuperación),
  volumen en % de lo habitual, RPE objetivo y qué rutina toca cada día.
- Plantillas: Fuerza 12 semanas, Hipertrofia 8 semanas, Halterofilia 10 semanas o En blanco. Todo se puede editar.
- La app abre en **Plan**: ahí están lo que toca hoy, los macrociclos y las rutinas (sesiones). Ya no existe la pestaña Entrenar.
- El plan muestra dos gráficos (volumen e intensidad por semana), el cumplimiento de cada semana (días entrenados / planificados)
  y en Entrenar aparece la tarjeta **Hoy toca** con la rutina del día.
- Código: `src/lib/periodizacion.ts`, `src/app/(tabs)/plan.tsx` y `src/app/plan/[id].tsx`.

## Gráficos

Los gráficos son de líneas con puntos (`src/components/GraficoLinea.tsx`, dibujados con `react-native-svg`).
En Historial puedes cambiar entre **Líneas** y **Puntos** (dispersión).

## Instalar como APK en Android (sin Expo Go)

El repositorio trae una "receta" (`.github/workflows/apk.yml`) que compila la app en los servidores de GitHub:

1. En github.com abre el repositorio → pestaña **Actions** → **Compilar APK** → botón **Run workflow** → **Run workflow**.
2. Espera unos 15 minutos hasta que aparezca el ✓ verde.
3. En la página principal del repo, a la derecha, entra a **Releases** y descarga `forja-N.apk` **desde el celular**
   (tienes que haber iniciado sesión en GitHub en el navegador del celular, porque el repo es privado).
4. Abre el archivo descargado. Android te pedirá permitir **instalar apps desconocidas** para el navegador: acéptalo e instala.
   Si aparece Play Protect, toca "Más detalles" → "Instalar de todas formas" (es tu propia app, no está en la Play Store).

Notas: el APK es una foto de la app en ese momento; para ver cambios nuevos hay que compilar e instalar otro.
Está firmado con una clave de prueba, sirve para tu celular pero no para subirlo a la Play Store.

## Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `src/app/(tabs)/index.tsx` | Pestaña Entrenar: resumen semanal y rutinas |
| `src/app/(tabs)/historial.tsx` | Pestaña Historial |
| `src/app/(tabs)/ejercicios.tsx` | Pestaña Ejercicios (biblioteca) |
| `src/app/entrenar.tsx` | Entrenamiento en vivo (series, ✓, descanso) |
| `src/app/rutina/[id].tsx` | Crear o editar una rutina |
| `src/app/sesion/[id].tsx` | Detalle de un entrenamiento terminado |
| `src/app/ejercicio/[id].tsx` | Récords y progreso de un ejercicio |
| `src/components/SelectorEjercicios.tsx` | Ventana para buscar y elegir ejercicios |
| `src/lib/ejercicios.ts` | Lista de ejercicios: músculos, técnica y rutinas de ejemplo (agrega más aquí) |
| `src/lib/imagenes.ts` y `assets/ejercicios/` | Fotos de técnica de cada ejercicio |
| `src/lib/rpe.ts` | Escala RPE/RIR |
| `src/components/SelectorRPE.tsx` | Ventana para anotar el RPE |
| `src/lib/almacen.ts` | Guarda y lee datos en el teléfono |
| `src/lib/calculos.ts` | Volumen, 1RM estimado, fechas |
| `src/lib/estilo.ts` | Colores de la app |
| `src/lib/libro.ts` | Ejercicios agregados a partir del libro de musculación y estiramientos |

## Ejercicios del libro de musculación

`src/lib/libro.ts` agrega los ejercicios del libro de musculación que no estaban en la app
(los repetidos se saltaron) y la categoría **Estiramientos**. Los nombres, músculos y pasos
de técnica están escritos con palabras propias, no copiados del libro. Estos ejercicios no
tienen fotos; el botón de video busca la técnica en YouTube.

Cada ejercicio se crea con la función `e(...)`:

```ts
e('curl-scott', 'Curl en banco Scott con barra', 'Bíceps', 'Barra',
  ['Bíceps', 'Braquial'], ['Braquiorradial'],
  ['Paso 1', 'Paso 2', 'Paso 3'], 75)
// id, nombre, grupo, equipo, músculos principales, secundarios, técnica, descanso (s)
```

## Página web automática (Vercel)

Cada vez que se sube un cambio a la rama `main`, Vercel arma la versión web y la publica
sola en una dirección fija (por ejemplo `https://forja-xxxx.vercel.app`). La configuración
está en `vercel.json`:

- `installCommand`: instala las librerías (`npm ci`).
- `buildCommand`: arma la web (`npx expo export -p web`), que queda en la carpeta `dist`.
- `rewrites`: cualquier dirección (como `/perfil`) abre la app, y la app decide qué pantalla mostrar.

Para conectarlo (una sola vez): entrar a vercel.com → "Continue with GitHub" →
"Add New… → Project" → importar `t0m7-svg/forja` → "Deploy".

## Supuestos de esta primera versión

- Peso en **kilos**.
- Una serie cuenta solo si la marcas con ✓. Si dejas kg o reps vacíos, al marcar se usa lo de la vez anterior (el número gris).
- Para plancha y cardio se anotan segundos o minutos en la columna "reps".
- 1RM estimado con la fórmula de Epley: kg × (1 + reps / 30).
- Descanso sugerido por ejercicio: 2-2:30 min en básicos pesados (sentadilla, peso muerto, press), 1:30 en aislamiento, 30-60 s en core y circuitos. Se ajusta con −15 / +15 mientras corre.

## Próximos pasos posibles

1. Al terminar, ofrecer "actualizar la rutina" con los cambios que hiciste.
2. Series de calentamiento, superseries y notas por ejercicio.
3. Gráficos de volumen semanal y de grupos musculares trabajados.
4. Cuentas de usuario y respaldo en la nube (por ejemplo Supabase).
5. Publicar en las tiendas con `npx eas-cli@latest build`.

## Trabajar con GitHub desde VS Code (Windows)

El código vive en https://github.com/t0m7-svg/forja. Ya no necesitas descargar zips: Claude sube los cambios ahí y tú los traes con un clic.

### Una sola vez: instalar Git y clonar

1. Instala **Git**: https://git-scm.com/download/win → descarga "64-bit Git for Windows Setup" e instala con todas las opciones por defecto (Next, Next...).
2. Cierra y vuelve a abrir **VS Code**.
3. Presiona `Ctrl + Shift + P`, escribe `Git: Clone` y presiona Enter.
4. Elige **Clone from GitHub**. Se abre el navegador para iniciar sesión en GitHub: acepta.
5. Elige `t0m7-svg/forja` de la lista.
6. Elige dónde guardarlo, por ejemplo `Documentos`. Se crea la carpeta `Documentos\forja`.
7. Cuando VS Code pregunte "Would you like to open the cloned repository?", presiona **Open**.
8. En la terminal de VS Code (**Terminal > New Terminal**): `npm ci` y después `npx expo start`.
9. Dile a Git quién eres (solo una vez), en la misma terminal:

```bash
git config --global user.name "tomas"
git config --global user.email "tu-correo@ejemplo.com"
```

La carpeta del zip antiguo ya no la necesitas. Lo que guardaste en el teléfono no se pierde.

### Traer los cambios que hace Claude

- Abajo a la izquierda en VS Code hay un ícono de **flechas en círculo** (Sincronizar). Haz clic y listo.
- Otra forma: ícono de **Control de código fuente** en la barra izquierda (o `Ctrl + Shift + G`) → botón **Sync Changes**.
- Si agregamos una librería nueva, corre `npm ci` (te lo voy a avisar). Usa `npm ci` y no `npm install`: instala exactamente lo que dice `package-lock.json` sin modificarlo, así no aparece el error *"Your local changes to the following files would be overwritten by merge: package-lock.json"* al sincronizar.
- Si igual aparece ese error: `git checkout -- package-lock.json`, luego Sincronizar y después `npm ci`.

### Guardar y subir tus propios cambios

1. Cambia lo que quieras y guarda (`Ctrl + S`).
2. Ve a **Control de código fuente** (`Ctrl + Shift + G`).
3. Escribe un mensaje corto que diga qué cambiaste, por ejemplo "Cambio color del botón".
4. Presiona **Commit** (si pregunta por "stage", responde **Yes / Always**).
5. Presiona **Sync Changes** para subirlo a GitHub.

Consejo: antes de pedirle un cambio a Claude, sube tus cambios (pasos de arriba). Así no se mezclan y no aparecen "conflictos".

### Palabras nuevas

- **Repositorio**: la carpeta del proyecto guardada en GitHub, con todo su historial.
- **Clonar**: descargar el repositorio a tu computador (una sola vez).
- **Commit**: una "foto" de tus cambios con un mensaje.
- **Sync / Pull / Push**: traer (pull) y subir (push) cambios entre tu computador y GitHub.

## Si algo falla en Windows

- **PowerShell dice que no puede ejecutar scripts**: abre PowerShell y escribe `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, responde `S` (o `Y`) y vuelve a intentar.
- **No encuentra `package.json`**: entra a la carpeta correcta. Al descomprimir se crea `forja\forja`; abre en VS Code la carpeta **interior**, la que tiene `package.json`.
- **Expo Go no conecta / el QR no abre la app**:
  - El celular y el PC deben estar en la misma Wi-Fi (no datos móviles, ni Wi-Fi de invitados).
  - La primera vez que corres `npx expo start`, Windows pregunta por el Firewall: permite **Redes privadas**. Y la red Wi-Fi de tu casa debe estar marcada como "Privada" en Windows.
  - Si sigue sin conectar, usa `npx expo start --tunnel` (funciona aunque estén en redes distintas; la primera vez pide instalar `@expo/ngrok`, responde `Y`).
  - En Android escanea el QR **desde la app Expo Go**, no desde la cámara. Actualiza Expo Go a la última versión desde la Play Store.
  - O usa el APK (ver arriba), que no necesita el computador.

## Comandos útiles

```bash
npx expo start          # correr en desarrollo
npx tsc --noEmit        # revisar errores de tipos
```

## Rama de prueba: `desarrollo`

Para hacer cambios sin tocar la web pública ni el APK:

- Los cambios nuevos se suben a la rama **`desarrollo`**. Vercel arma una página de prueba solo para esa rama (un link distinto al público).
- La web pública (`forja-gamma-mauve.vercel.app`) sale de la rama **`main`** y no cambia mientras trabajamos en `desarrollo`.
- Cuando todo está bien, se "publica": se juntan los cambios de `desarrollo` en `main` (merge) y la web pública se actualiza sola.
- El APK se genera solo cuando se pide.

En VS Code, para ver la rama de prueba en tu computador: abajo a la izquierda haz clic en el nombre de la rama (`main`) y elige `origin/desarrollo`. Para volver, elige `main`.
