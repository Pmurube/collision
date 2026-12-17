# DECISIONES_TECNICAS — COLLISION 0.3

Separa lo que **son reglas del juego** (no se tocan sin cambiar el GDD) de lo que **son decisiones técnicas** (se pueden cambiar sin alterar el juego).

---

## 1. Reglas obligatorias (en `src/engine/`, cubiertas por tests)

| Regla | Dónde |
|---|---|
| Objetivo secreto nuevo cada ronda: CHOCAR / NO CHOCAR al 50 %, independiente para cada jugador | `rules.ts → drawGoals` |
| Tabla de colisiones: izq+izq = no; izq+der = sí; der+izq = sí; der+der = no | `rules.ts → collides` |
| MANTENER conserva el amago; CAMBIAR lo invierte | `rules.ts → applyFinalAction` |
| Objetivo conseguido = 1 punto; no conseguido = 0; sin negativos | `rules.ts → scoreRound` |
| Formato al mejor de 3 o de 5. Termina antes si ya no hay remontada posible. Empate al final → rondas extra sin límite | `rules.ts → duelWinner / isTiebreakRound` |
| Fases en orden OBJECTIVE → DECLARATION → FEINT → FINAL_DECISION → RESOLUTION → ROUND_RESULT | `duel.ts` |
| Decisiones simultáneas; confirmar bloquea | `duel.ts`, `view.ts` |
| Tiempos 10/7/5 s; sin confirmar = derrota por inactividad | `game/timing.ts`, `duel.ts` |
| Abandonar = derrota | `duel.ts (FORFEIT)` |
| Resolución: movimientos → choque/esquiva → misiones → ganadores → marcador | `ResolutionPhase.tsx`, `duel.ts` |
| La máquina nunca usa información secreta del humano | `view.ts`, `ai/`, `ai/bot.test.ts` |

**En la v0.3 no ha cambiado ninguna regla.** Todos los cambios son de interfaz y textos.

## 2. Decisiones técnicas modificables

| Decisión | Valor actual | Dónde |
|---|---|---|
| Parámetros de la IA | Ver apartado 6 | `src/ai/config.ts` |
| Duración de animaciones y pausa extra entre fases (1 s) | Ver archivo | `src/animation/timings.ts` |
| Ancho de la columna derecha en escritorio | 380 px | `src/ui/styles.css → --sidebar` |
| Punto a partir del cual se usa la vista de escritorio | ≥ 900 px de ancho en horizontal | `src/ui/styles.css` |
| Personaje humano = rojo, máquina = azul | — | `src/content/characters.ts` |
| Catálogo de frases | 39 frases | `src/content/phrases.ts` + `i18n/locales` |

---

## 3. Arquitectura por capas

```
INTERFAZ (src/ui) ── solo conoce PlayerView + MatchController
        │
GESTIÓN DE PARTIDAS (src/game) ── LocalMatchController hoy / RemoteMatchController (online) mañana
        │
IA (src/ai) ── solo recibe PlayerView         MOTOR DE REGLAS (src/engine) ── funciones puras
```

- **Motor**: `applyAction(estado, acción) → estado nuevo`. Las acciones no permitidas lanzan `RuleError`. Las selecciones sin confirmar no existen en el motor.
- **PlayerView**: lo único que reciben la interfaz y la IA. Nunca contiene el objetivo del rival antes de la resolución ni decisiones del rival sin revelar.
- **Cámara** (`src/animation/camera.ts`): dirección lógica, carril físico, cámara y lado de pantalla separados; nunca se invierten imágenes de personajes.
- **Recursos**: identificadores centralizados; sustituir un placeholder = subir un archivo con el mismo nombre.
- **Audio**: solo se reproduce lo que existe; sin archivos, silencio sin errores.

---

## 4. Interfaz del duelo (v0.3)

### Principio: cada bloque tiene una sola función

| Bloque | Componente | Contenido | Nunca contiene |
|---|---|---|---|
| Barra superior | `GameTopBar` | Logo, marcador, sonido, salir | — |
| Estado | `StatusPanel` | Ronda, fase, tiempo, misión | Decisiones |
| Esta ronda | `RoundCard` | Mensaje / amago / final de cada uno en la ronda actual | Rondas anteriores, resultados, misiones del rival |
| Animación | `PhaseLayout` (`.stage-area`) | Escena, efectos, **frases de los personajes**, registro de la resolución | Botones de decisión |
| Acción | `PhaseLayout` (`.action`) | Opciones, CONFIRMAR, Saltar, Continuar | Frases, explicaciones de lo ocurrido |

### Decisiones tomadas

- **«Esta ronda» solo muestra decisiones (F1, F2, F3)**, no el resultado ni las misiones. Lo ocurrido se cuenta en la animación (registro de la resolución) y en la tarjeta de resultado de ronda. Así no se duplica información y se respeta el orden obligatorio de la resolución.
- **Ayuda del último segundo**: cada botón indica «Si el rival mantiene: CHOQUE/ESQUIVA». Es información para decidir esa acción concreta, así que vive en el botón. «Esta ronda» añade «Si los dos mantenéis: …». Ambas salen directamente de la tabla de colisiones; no cambian ninguna regla.
- **Durante las revelaciones** el panel de acción solo muestra «Observa lo que ocurre…» y «Saltar».
- **Escritorio**: la animación ocupa toda la altura a la izquierda; a la derecha, de arriba abajo: barra, estado, esta ronda (ocupa el espacio libre y tiene scroll si hace falta) y acción.
- **Móvil**: barra y estado arriba (compactos), animación en medio, acción abajo. «Esta ronda» se abre con ☰ encima de la animación, sin tapar las acciones.
- Se ha quitado de la escena el recordatorio «El rival declara…» porque ahora está en «Esta ronda».
- Placeholders de fondos más limpios: se han quitado las etiquetas grandes de carriles y zona segura que añadían ruido visual (siguen identificados con su etiqueta discreta).

---

## 5. Preparación para el modo online (no implementado)

`RemoteMatchController` implementará la misma interfaz `MatchController`; el servidor ejecutará el mismo `applyAction`, resolverá plazos y abandonos y enviará a cada cliente solo su `PlayerView`.

## 6. Inteligencia artificial

| | Fácil | Normal | Difícil |
|---|---|---|---|
| Memoria | Última ronda | Todo el duelo | Últimas 5 rondas |
| Ruido | 55 % | 25 % | 10 % |
| Lee tus declaraciones | No | Sí | Sí |
| Condiciona por situación | No | No | Sí |
| Antipatrones | No | No | Sí |

Sin IA generativa. Garantía sin trampas comprobada por tests.

## 7. Pruebas

112 pruebas automáticas (`npm test`). Novedades de la v0.3:

- El texto del formato de duelo es exactamente el pedido.
- Marcador, ronda, fase y misión están en los bloques de barra/estado.
- Las frases de los personajes están en la zona de animación y **no** en el panel de acción; durante las revelaciones el panel solo tiene un botón (Saltar).
- «Esta ronda» no revela nada del rival antes de tiempo y se vacía al empezar una ronda nueva.
- Cada botón del último segundo indica el resultado si el rival mantiene, y ambos son opuestos.

Además, durante el desarrollo se revisaron capturas en un Chromium real (escritorio 1366×768 y móvil 390×844) sin desbordamiento horizontal. En esa revisión se detectó y corrigió un fallo: en escritorio, «Esta ronda» tapaba la animación.

## 8. Limitaciones conocidas

- Sin audio real. Placeholders geométricos.
- En móviles bajos (≈ 640 px), la escena del último segundo queda pequeña porque se priorizan los botones.
- El diseño visual definitivo (tipografías, colores, marcos manga) queda para la fase de diseño.
