# DECISIONES_TECNICAS — COLLISION 0.1

Este documento explica cómo está construido el prototipo y por qué. Separa lo que **son reglas del juego** (no se tocan sin cambiar el GDD) de lo que **son decisiones técnicas** (se pueden cambiar sin alterar el juego).

---

## 1. Reglas obligatorias vs. decisiones modificables

### Reglas obligatorias (implementadas en `src/engine/` y cubiertas por tests)

| Regla | Dónde está |
|---|---|
| Objetivo secreto nuevo cada ronda: CHOCAR / NO CHOCAR al 50 %, independiente para cada jugador | `rules.ts → drawGoals` |
| Tabla de colisiones: izq+izq = no; izq+der = sí; der+izq = sí; der+der = no (direcciones relativas a cada personaje) | `rules.ts → collides` |
| MANTENER conserva el amago; CAMBIAR lo invierte | `rules.ts → applyFinalAction` |
| Objetivo conseguido = 1 punto; no conseguido = 0; sin negativos | `rules.ts → scoreRound` |
| Fin del duelo: alguien alcanza la meta (3/5/7) **y** tiene más puntos. Empate en la meta → desempate sin límite | `rules.ts → duelWinner / isTiebreak` |
| Fases y orden: OBJECTIVE → DECLARATION → FEINT → FINAL_DECISION → RESOLUTION → ROUND_RESULT → (siguiente ronda / DUEL_RESULT) | `duel.ts` |
| Decisiones simultáneas: nada del rival se ve hasta que ambos confirman; confirmar bloquea | `duel.ts`, `view.ts` |
| Tiempos: declaración 10 s, amago 7 s, último segundo 5 s. Sin confirmar = derrota del duelo por inactividad | `game/timing.ts`, `duel.ts (TIMEOUT)` |
| Orden de la resolución: movimientos → choque/esquiva → misiones → ganadores → marcador | `ResolutionPhase.tsx`, `duel.ts` |
| La máquina nunca usa información secreta del humano | `view.ts`, `ai/bot.ts`, `ai/bot.test.ts` |

### Decisiones técnicas modificables

| Decisión | Valor actual | Dónde cambiarla |
|---|---|---|
| Parámetros de la IA (memoria, ruido, perfiles) | Ver tabla del apartado 6 | `src/ai/config.ts` |
| Retraso con el que la máquina confirma | 0,3–2,6 s según fase | `src/ai/config.ts → BOT_CONFIRM_DELAY_MS` |
| Duración de animaciones y modo rápido | Ver archivo | `src/animation/timings.ts` |
| Personaje humano = rojo, máquina = azul | — | `src/content/characters.ts` |
| Catálogo de frases y su contexto | 39 frases | `src/content/phrases.ts` + `i18n/locales` |
| Volúmenes por defecto | general 80 %, música 60 %… | `src/settings/settings.tsx` |
| Estilos, colores, composición | — | `src/ui/styles.css` |
| Dimensiones de los recursos | Ver ASSETS_NECESARIOS.md | `scripts/asset-definitions.mjs` |

---

## 2. Tecnología

- **React 19 + TypeScript + Vite 8**: lo recomendado en el brief. Sin más dependencias de producción que `react` y `react-dom`.
- **Sin Phaser.** El juego no necesita físicas, colisiones por píxel ni un bucle de juego: es una sucesión de fases con decisiones y animaciones de "manga animado" (desplazamientos, zooms, sacudidas, capas). CSS lo resuelve de forma ligera, accesible (botones HTML reales, buen comportamiento táctil) y fácil de traducir. Phaser añadiría ~1 MB y una segunda forma de dibujar la interfaz. Si en el futuro se quisieran partículas complejas o animación por esqueleto, se podría añadir un `<canvas>` solo para la escena sin tocar motor, IA ni controladores.
- **Vitest + Testing Library + jsdom** para las pruebas (solo de desarrollo).
- **Sistema de traducciones propio** (40 líneas) en lugar de una librería: suficiente para claves + parámetros y sin dependencias.

---

## 3. Arquitectura por capas

```
┌──────────────────────────────── INTERFAZ (src/ui) ────────────────────────────────┐
│  Pantallas y fases. Solo conoce PlayerView + MatchController. No conoce las reglas.│
└───────────────▲───────────────────────────────────────────────┬───────────────────┘
                │ PlayerView (solo lo que el jugador puede saber)│ acciones (confirmar…)
┌───────────────┴──────────── GESTIÓN DE PARTIDAS (src/game) ───▼───────────────────┐
│  MatchController (interfaz)                                                        │
│   ├─ LocalMatchController  → hoy: motor + bot + temporizadores en el navegador     │
│   └─ RemoteMatchController → futuro: Supabase / servidor autoritativo              │
└───────────────▲───────────────────────────────────────────────┬───────────────────┘
                │ PlayerView del jugador B                      │ applyAction(estado, acción)
┌───────────────┴──── IA (src/ai) ────┐        ┌────────── MOTOR DE REGLAS (src/engine) ──────────┐
│  BotBrain: solo recibe PlayerView   │        │  Funciones puras y deterministas. Sin React.      │
└─────────────────────────────────────┘        └──────────────────────────────────────────────────┘
```

Capas transversales: `animation/` (cámara y secuencias), `assets/` (registro de recursos), `audio/`, `i18n/`, `settings/`, `content/`.

### 3.1 Motor de reglas (`src/engine`)

- `applyAction(estado, acción) → estado nuevo`. Nunca muta el estado recibido.
- Cualquier acción no permitida (confirmar dos veces, avanzar sin que ambos confirmen, actuar en otra fase, actuar tras terminar el duelo…) lanza `RuleError` y el estado no cambia. **No hay transiciones inválidas posibles.**
- Las **selecciones sin confirmar no existen en el motor**: se quedan en la interfaz. Solo la confirmación viaja al motor. Esto hace imposible, por diseño, que la máquina (o un rival online) vea una selección en curso.
- La aleatoriedad (objetivos) entra desde fuera con un generador con semilla (`random.ts`). Con la misma semilla, la misma partida (`?seed=1234`).

### 3.2 PlayerView: la barrera contra las trampas (`src/engine/view.ts`)

`buildPlayerView(estado, jugador)` devuelve solo lo que ese jugador puede saber:

- su objetivo; el del rival **solo desde la resolución**;
- sus decisiones confirmadas; las del rival **solo cuando la fase se ha revelado**;
- el historial de rondas terminadas (que ya es público);
- un acuse **propio** de confirmación (nunca si el rival ha confirmado o no: no damos pistas de tiempo).

La interfaz y la IA trabajan **exclusivamente** con esta vista. En online, el servidor enviará a cada cliente exactamente esta estructura.

### 3.3 Gestión de partidas (`src/game`)

`LocalMatchController`:

- Contiene el estado completo, pero expone solo `PlayerView` del humano.
- Al entrar en una fase con reloj, programa: (a) el tiempo agotado del humano y (b) la confirmación de la máquina en un momento aleatorio **dentro del límite**.
- Cuando ambos confirman, cancela relojes y la interfaz reproduce la revelación; después llama a `advance()`.
- El reloj es inyectable (`Scheduler`) para probar los tiempos con relojes falsos.
- La interfaz no decide el tiempo agotado: solo lo muestra. En online lo decidirá el servidor.

### 3.4 Cámara y geometría (`src/animation/camera.ts`)

Se separan cuatro conceptos, tal y como pedía el brief:

1. **Dirección lógica**: `LEFT`/`RIGHT` relativa al personaje (la usa el motor).
2. **Posición física**: carril del mundo (−1 oeste / +1 este). A camina al norte (su derecha = este); B camina al sur (su derecha = oeste).
3. **Orientación de cámara**: detrás del jugador que mira la pantalla.
4. **Coordenada visual**: lado de la pantalla (−1 / +1).

Hay tests que verifican, **desde las dos cámaras**, que «mismo lado de pantalla ⇔ choque» coincide con la tabla lógica en las cuatro combinaciones. No se invierte ninguna imagen: las poses de frente y de espaldas son dibujos distintos (`front_feint_left` se ve hacia la derecha de la pantalla).

### 3.5 Recursos gráficos (`src/assets`)

- La interfaz nunca escribe rutas: pide identificadores (`char.red.back_neutral`).
- `scripts/asset-definitions.mjs` es la fuente única: genera placeholders, manifiesto y documentación.
- Un pequeño plugin de Vite (`vite-plugins/assetFiles.ts`) lista los archivos existentes en `public/assets`. El registro elige automáticamente `.webp > .png > .jpg > .svg`. **Sustituir un placeholder = subir un archivo con el mismo nombre.**

### 3.6 Audio (`src/audio`)

- Tres canales (música, efectos, voces) + volumen general + silencio, guardados en el navegador.
- Solo se intenta reproducir lo que existe (gracias al mismo plugin), así que la ausencia de audios no produce errores 404 en consola.
- Voces siempre japonesas, asociadas a la frase por identificador (`voice/<personaje>/<frase>.mp3`); los subtítulos salen de los archivos de idioma.
- Cualquier fallo de reproducción (p. ej. el navegador bloquea el autoplay) se ignora: el sonido nunca bloquea el juego.

### 3.7 Animaciones (`src/animation`)

- Secuencias por pasos (`useSequence`) con duraciones en `timings.ts`.
- **Ajustes → Velocidad rápida** reduce todas las animaciones a la mitad.
- **Saltar ▸▸** acelera lo que queda de la secuencia, pero **no reordena ni omite pasos**: el choque/esquiva siempre se muestra antes que las misiones.
- Nunca se puede saltar una decisión: las fases con reloj no tienen botón de saltar.
- Se respeta `prefers-reduced-motion` del sistema.

---

## 4. Preparación para el modo online (no implementado)

Para añadir Supabase **no hay que reescribir las reglas**:

1. Implementar `RemoteMatchController` con la interfaz `MatchController` (`src/services/online/`).
2. El servidor (funciones de Supabase u otro backend) ejecuta el **mismo** `applyAction` del motor y valida turnos, plazos y permisos.
3. Cada cliente recibe solo `buildPlayerView(estado, suJugador)`.
4. Los plazos los resuelve el servidor (`TIMEOUT`), no el navegador.
5. Eventos sugeridos (GDD): `round_started`, `phase_opened`, `choice_confirmed` (solo acuse propio), `phase_revealed`, `round_resolved`, `duel_finished`.
6. La cámara ya funciona para el jugador B (tests incluidos): cada cliente se ve de espaldas.

---

## 5. Interfaz

- Móvil vertical primero: marcador arriba, escena en el centro, **subtítulos y controles siempre visibles abajo** (los textos dramáticos van en la escena o en la barra de subtítulos y nunca tapan los botones).
- Escritorio horizontal (≥ 900 px): escena a la izquierda, subtítulos y controles a la derecha.
- Botones grandes (mín. 52–72 px de alto), foco visible con teclado.
- Información para decidir siempre a la vista: declaración del rival en la parte superior de la escena; en la última decisión, ambos amagos («El rival amaga hacia SU derecha — en tu pantalla: hacia la izquierda») y qué pasaría si ambos mantenéis. Este último dato es solo una ayuda de lectura derivada de la tabla; no cambia ninguna regla.
- Fase 0 sin límite de tiempo (como indica el GDD): el jugador continúa cuando ha leído su misión.

---

## 6. Inteligencia artificial

Algoritmos sencillos, deterministas con semilla y verificables. **Sin IA generativa ni servicios externos.** No prometemos porcentajes de victoria: hay que medirlos jugando.

| | Fácil | Normal | Difícil |
|---|---|---|---|
| Memoria | Solo la última ronda | Todo el duelo | Últimas 5 rondas |
| Ruido (decisión al azar) | 55 % | 25 % | 10 % |
| Lee tus declaraciones y su fiabilidad pasada | No | Sí | Sí |
| Condiciona por situación (¿los amagos chocarían?) | No | No | Sí |
| Antipatrones (no repetir perfil/acción) | No | No | Sí |
| Declaraciones totalmente al azar | 60 % | 20 % | 10 % |

**Perfiles internos** (se elige uno por ronda, con pesos según dificultad): *Impulsivo* (tiende a decir la verdad y a mantener), *Conservador* (tiende a no revelar y a maximizar), *Impredecible* (más azar).

**Decisión final**: estima la probabilidad de que cambies a partir de tu historial (frecuencia de CAMBIAR; en Difícil, condicionada a si los amagos chocaban y a tu supuesta misión según tus declaraciones y su sinceridad pasada), combina con cuánto coincidieron antes tus declaraciones de dirección con tus movimientos finales, y elige la dirección que maximiza cumplir su propia misión. Después aplica perfil, antipatrones y ruido.

**Garantía sin trampas** (tests en `src/ai/bot.test.ts`):

- la vista de la máquina no contiene tu objetivo ni tus decisiones confirmadas no reveladas;
- dos partidas que solo difieren en tus secretos producen **exactamente la misma vista** y, con la misma semilla, **las mismas decisiones** de la máquina en las tres dificultades.

---

## 7. Pruebas

| Bloque | Qué se comprueba | Archivo |
|---|---|---|
| Colisiones | Las 4 combinaciones de la tabla | `engine/rules.test.ts` |
| Cámara | Coherencia física y visual desde las dos cámaras | `engine/rules.test.ts` |
| Objetivos | Las 4 combinaciones (y equiprobabilidad aproximada en 40 000 sorteos) | `engine/rules.test.ts` |
| Puntuación | Gana A, gana B, ganan ambos, ninguno, sin negativos | `engine/rules.test.ts` |
| Decisión final | Mantener / Cambiar | `engine/rules.test.ts` |
| Estados | Orden de fases, transiciones inválidas, inmutabilidad | `engine/duel.test.ts` |
| Duelos | Victoria a 3, 5 y 7; empate en la meta; desempate largo | `engine/duel.test.ts` |
| Temporizadores | Confirmación, tiempo agotado (10/7/5 s), bloqueo tras confirmar, máquina dentro del límite | `game/LocalMatchController.test.ts` |
| IA | Sin acceso a secretos; decisiones válidas; usa el historial público | `ai/bot.test.ts` |
| Idiomas | Mismas claves en ES/EN/JA, sin textos vacíos, todas las frases con subtítulo | `i18n/i18n.test.ts` |
| Interfaz | Botones, estados, idiomas, silencio, online desactivado, tiempo agotado, duelos completos a 3/5/7 sin errores ni avisos de consola, orden de la resolución | `test/ui.test.tsx` |

Además, durante el desarrollo se jugaron duelos completos en un **Chromium real sin interfaz gráfica** (móvil 390×844 y escritorio 1280×800) comprobando que no había errores de consola ni peticiones fallidas, y revisando capturas de pantalla. Esa prueba no forma parte del proyecto (requiere un navegador instalado).

---

## 8. Limitaciones conocidas del prototipo

- Sin audio real (el sistema está listo; los archivos no existen todavía).
- Placeholders geométricos: la sensación épica final dependerá de las ilustraciones y del sonido.
- Si cambias de pestaña durante una fase con reloj, el tiempo sigue corriendo (igual que ocurrirá en online).
- No hay botón para abandonar un duelo en curso (ver «Pendiente de decidir» en el resumen de entrega). Para salir, recarga la página.
- Equilibrio de la IA sin medir con jugadores reales.
