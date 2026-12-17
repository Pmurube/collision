# DECISIONES_TECNICAS — COLLISION 0.2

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
| **Formato al mejor de 3 o de 5 rondas** (v0.2): gana quien tenga más puntos al terminar. Si el que va por detrás ya no puede alcanzar al otro con las rondas que quedan, el duelo termina antes. Empate al final → una ronda más, y otra, hasta desempatar (sin límite) | `rules.ts → duelWinner / isTiebreakRound` |
| Fases y orden: OBJECTIVE → DECLARATION → FEINT → FINAL_DECISION → RESOLUTION → ROUND_RESULT → (siguiente ronda / DUEL_RESULT) | `duel.ts` |
| Decisiones simultáneas: nada del rival se ve hasta que ambos confirman; confirmar bloquea | `duel.ts`, `view.ts` |
| Tiempos: declaración 10 s, amago 7 s, último segundo 5 s. Sin confirmar = derrota del duelo por inactividad | `game/timing.ts`, `duel.ts (TIMEOUT)` |
| **Abandono** (v0.2): un jugador puede abandonar en cualquier momento antes del final; pierde el duelo, aunque fuera ganando | `duel.ts (FORFEIT)` |
| Orden de la resolución: movimientos → choque/esquiva → misiones → ganadores → marcador | `ResolutionPhase.tsx`, `duel.ts` |
| La máquina nunca usa información secreta del humano | `view.ts`, `ai/bot.ts`, `ai/bot.test.ts` |

**Sobre el final anticipado del «mejor de N».** En cada ronda, el que va por detrás puede recortar como máximo 1 punto (si solo él cumple su misión). Por eso, si la diferencia es mayor que las rondas que quedan, el resultado ya no puede cambiar y el duelo termina. Ejemplos: mejor de 3 con 2–0 tras dos rondas → termina; con 2–1 tras dos rondas → se juega la tercera (podría acabar 2–2). Si prefieres que se jueguen siempre todas las rondas, es un cambio de una línea en `duelWinner`.

### Decisiones técnicas modificables

| Decisión | Valor actual | Dónde cambiarla |
|---|---|---|
| Parámetros de la IA (memoria, ruido, perfiles) | Ver apartado 6 | `src/ai/config.ts` |
| Retraso con el que la máquina confirma | 0,3–2,6 s según fase | `src/ai/config.ts → BOT_CONFIRM_DELAY_MS` |
| Duración de animaciones y modo rápido | Ver archivo | `src/animation/timings.ts` |
| Pausa extra entre fases (v0.2) | 1000 ms tras la revelación de declaraciones, de amagos y de la resolución | `src/animation/timings.ts → PAUSA_ENTRE_FASES` |
| Personaje humano = rojo, máquina = azul | — | `src/content/characters.ts` |
| Catálogo de frases y su contexto | 39 frases | `src/content/phrases.ts` + `i18n/locales` |
| Volúmenes por defecto | general 80 %, música 60 %… | `src/settings/settings.tsx` |
| Estilos, colores, composición | — | `src/ui/styles.css` |
| Dimensiones de los recursos | Ver ASSETS_NECESARIOS.md | `scripts/asset-definitions.mjs` |

---

## 2. Tecnología

- **React 19 + TypeScript + Vite 8**. Sin más dependencias de producción que `react` y `react-dom`.
- **Sin Phaser.** El juego no necesita físicas ni bucle de juego: es una sucesión de fases con decisiones y animaciones de "manga animado". CSS lo resuelve de forma ligera, accesible y fácil de traducir.
- **Vitest + Testing Library + jsdom** para las pruebas (solo de desarrollo).
- **Sistema de traducciones propio** (40 líneas), sin dependencias.

---

## 3. Arquitectura por capas

```
┌──────────────────────────────── INTERFAZ (src/ui) ────────────────────────────────┐
│  Pantallas y fases. Solo conoce PlayerView + MatchController. No conoce las reglas.│
└───────────────▲───────────────────────────────────────────────┬───────────────────┘
                │ PlayerView (solo lo que el jugador puede saber)│ acciones (confirmar, abandonar…)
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

### 3.1 Motor de reglas (`src/engine`)

- `applyAction(estado, acción) → estado nuevo`. Nunca muta el estado recibido.
- Cualquier acción no permitida lanza `RuleError` y el estado no cambia. **No hay transiciones inválidas posibles.**
- Las **selecciones sin confirmar no existen en el motor**: se quedan en la interfaz.
- La aleatoriedad (objetivos) entra desde fuera con un generador con semilla (`random.ts`).

### 3.2 PlayerView: la barrera contra las trampas (`src/engine/view.ts`)

`buildPlayerView(estado, jugador)` devuelve solo lo que ese jugador puede saber: su objetivo (el del rival solo desde la resolución), sus decisiones confirmadas (las del rival solo cuando la fase se ha revelado), el historial de rondas terminadas y un acuse **propio** de confirmación. La interfaz y la IA trabajan exclusivamente con esta vista.

**El historial del duelo (v0.2) se construye solo a partir de la PlayerView**, así que es imposible que muestre algo que el jugador no tenga derecho a ver. Además, para respetar el orden obligatorio de la resolución, el historial no muestra choque/esquiva ni misiones de la ronda en curso: aparecen cuando la ronda termina.

### 3.3 Gestión de partidas (`src/game`)

`LocalMatchController` contiene el estado completo, expone solo la vista del humano, programa el tiempo agotado del humano y la confirmación de la máquina **dentro del límite**, y expone `forfeit()` para abandonar (que para todos los relojes). El reloj es inyectable para los tests.

### 3.4 Cámara y geometría (`src/animation/camera.ts`)

Se separan dirección lógica, posición física (carril del mundo), orientación de cámara y coordenada visual. Hay tests que verifican, desde las dos cámaras, que «mismo lado de pantalla ⇔ choque» coincide con la tabla lógica. No se invierte ninguna imagen de personaje.

### 3.5 Recursos gráficos (`src/assets`)

La interfaz pide identificadores (`char.red.back_neutral`). Un plugin de Vite lista los archivos existentes y el registro elige `.webp > .png > .jpg > .svg`. **Sustituir un placeholder = subir un archivo con el mismo nombre.**

### 3.6 Audio (`src/audio`)

Tres canales + volumen general + silencio. Solo se intenta reproducir lo que existe, así que la ausencia de audios no produce errores. **En esta versión no hay ningún archivo de audio**: el sistema está listo, pero no se generó música de prueba.

### 3.7 Animaciones (`src/animation`)

Secuencias por pasos con duraciones en `timings.ts`. **Saltar ▸▸** acelera lo que queda, pero no reordena ni omite pasos. Nunca se puede saltar una decisión.

La pausa extra de 1 s (v0.2) se añade al final de las revelaciones de declaraciones, amagos y resolución. No se añade tras confirmar el último segundo, porque ahí aún no aparece información nueva (solo un destello antes de la resolución).

---

## 4. Preparación para el modo online (no implementado)

1. Implementar `RemoteMatchController` con la interfaz `MatchController` (`src/services/online/`).
2. El servidor ejecuta el **mismo** `applyAction` y valida turnos, plazos, abandonos y permisos.
3. Cada cliente recibe solo `buildPlayerView(estado, suJugador)`.
4. Los plazos y los abandonos los resuelve el servidor.

---

## 5. Interfaz

- **Móvil vertical primero**, en filas: marcador (logo · puntos · ronda · sonido) → fase y temporizador → **franja de misión** (misión · Historial · Salir) → escena → subtítulos y controles. Los controles siempre están visibles.
- **Escritorio horizontal (≥ 900 px)**: escena a la izquierda; a la derecha, el **historial** fijo arriba y los subtítulos y controles abajo.
- **Móviles estrechos (≤ 430 px)**: los botones Historial y Salir se muestran solo con icono (☰ / ✕) para que la misión **nunca** se recorte.
- **Historial en móvil**: se abre como panel encima de la escena, sin tapar los controles; se puede tener abierto mientras se decide.
- **Salir / logo durante el duelo**: ventana de confirmación. El reloj **no se detiene** mientras está abierta (para que no sirva para ganar tiempo). Si el tiempo se agota con la ventana abierta, se cierra sola y se muestra la derrota por inactividad.
- **Logo fuera del duelo o al terminar**: vuelve a la portada directamente, sin preguntar.

---

## 6. Inteligencia artificial

Algoritmos sencillos, deterministas con semilla y verificables. Sin IA generativa ni servicios externos.

| | Fácil | Normal | Difícil |
|---|---|---|---|
| Memoria | Solo la última ronda | Todo el duelo | Últimas 5 rondas |
| Ruido (decisión al azar) | 55 % | 25 % | 10 % |
| Lee tus declaraciones y su fiabilidad pasada | No | Sí | Sí |
| Condiciona por situación (¿los amagos chocarían?) | No | No | Sí |
| Antipatrones (no repetir perfil/acción) | No | No | Sí |
| Declaraciones totalmente al azar | 60 % | 20 % | 10 % |

Perfiles internos por ronda: *Impulsivo*, *Conservador*, *Impredecible*. Con duelos más cortos (mejor de 3/5) la máquina tiene menos historial del que aprender; es esperable que Normal y Difícil se diferencien menos de Fácil que antes.

**Garantía sin trampas** (tests en `src/ai/bot.test.ts`): la vista de la máquina no contiene tus secretos, y dos partidas que solo difieren en tus secretos producen la misma vista y las mismas decisiones de la máquina.

---

## 7. Pruebas

110 pruebas automáticas (`npm test`):

| Bloque | Qué se comprueba | Archivo |
|---|---|---|
| Colisiones y cámara | Las 4 combinaciones; coherencia desde las dos cámaras | `engine/rules.test.ts` |
| Objetivos y puntuación | 4 combinaciones, equiprobabilidad, A/B/ambos/ninguno, sin negativos | `engine/rules.test.ts` |
| Formato | Mejor de 3 y de 5, final anticipado, no anticipar si aún se puede empatar, desempate sin límite | `engine/rules.test.ts`, `engine/duel.test.ts` |
| Estados | Orden de fases, transiciones inválidas, inmutabilidad | `engine/duel.test.ts` |
| Abandono | En las 6 fases, abandonar ganando, nada después del final | `engine/duel.test.ts`, `game/LocalMatchController.test.ts` |
| Temporizadores | Confirmación, tiempo agotado (10/7/5 s), bloqueo, la máquina dentro del límite | `game/LocalMatchController.test.ts` |
| IA | Sin acceso a secretos; decisiones válidas; usa el historial público | `ai/bot.test.ts` |
| Idiomas | Mismas claves en ES/EN/JA, sin vacíos | `i18n/i18n.test.ts` |
| Interfaz | Misión visible en todas las fases; historial sin revelar antes de tiempo; salir y logo con confirmación; +1 s entre fases y Saltar; duelos completos a 3 y 5 sin errores ni avisos | `test/ui.test.tsx` |

---

## 8. Limitaciones conocidas

- Sin audio real (el sistema está listo; los archivos no existen).
- Placeholders geométricos.
- En móviles bajos (≈ 640 px de alto), la escena del último segundo queda pequeña porque se prioriza que los controles estén siempre visibles.
- Equilibrio de la IA sin medir con jugadores reales.
