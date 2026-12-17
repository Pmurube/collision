# AUDIO_NECESARIO — Música, efectos y voces de COLLISION

> Generado desde `src/audio/catalog.ts` y `src/content/phrases.ts` (`npm run docs:audio`).
> **Estado actual: no hay ningún archivo de audio.** El sistema está preparado y el juego funciona en silencio hasta que se añadan.

## Cómo añadir un audio (sin tocar código)

1. Exporta el archivo con el **identificador exacto** como nombre: p. ej. `sfx_collision.mp3`.
2. Súbelo a la carpeta indicada dentro de `public/assets/`.
3. Formatos aceptados (por orden de preferencia): `.mp3`, `.ogg`, `.m4a`, `.wav`. Recomendado: **.mp3** (máxima compatibilidad) o .ogg.
4. Si un archivo **no existe**, el juego sigue funcionando en silencio y **sin errores** (solo intenta reproducir los archivos que encuentra).
5. Con `npm run dev` en marcha, al añadir o borrar un archivo la página se recarga sola.

Recomendaciones técnicas: 44,1 kHz, estéreo para música y mono para voces/efectos, normalizado a −14 LUFS (música) y −16 LUFS (voces), picos por debajo de −1 dBFS. Efectos sin silencio al principio.

Controles disponibles en el juego: volumen general, música, efectos y voces (0–100), botón de silencio global (siempre visible arriba a la derecha) y preferencia guardada en el navegador.

Nota: los navegadores no permiten reproducir sonido hasta que el jugador toca la pantalla por primera vez. La música del menú empezará tras el primer toque.

## Música

| Identificador | Archivo | Momento de reproducción | Duración recomendada | Bucle |
|---|---|---|---|---|
| `mus_menu` | `public/assets/audio/music/mus_menu.mp3` | Portada y menús | Bucle 60–90 s | Sí |
| `mus_tension` | `public/assets/audio/music/mus_tension.mp3` | Fases 0–3 (destino, declaración, amago, último segundo) | Bucle 45–60 s | Sí |
| `mus_resolution` | `public/assets/audio/music/mus_resolution.mp3` | Fase 4 y resultado de ronda | 6–10 s | No |
| `mus_victory` | `public/assets/audio/music/mus_victory.mp3` | Resultado del duelo (victoria) | 8–15 s | No |
| `mus_defeat` | `public/assets/audio/music/mus_defeat.mp3` | Resultado del duelo (derrota, también por inactividad o abandono) | 8–15 s | No |

## Efectos de sonido

| Identificador | Archivo | Momento de reproducción | Duración recomendada |
|---|---|---|---|
| `sfx_steps` | `public/assets/audio/sfx/sfx_steps.mp3` | Inicio de la fase de amago (personajes caminando) | 1–2 s |
| `sfx_confirm` | `public/assets/audio/sfx/sfx_confirm.mp3` | Al pulsar CONFIRMAR | 0,2–0,4 s |
| `sfx_countdown` | `public/assets/audio/sfx/sfx_countdown.mp3` | Cada segundo de los 3 últimos de cualquier temporizador | 0,1–0,3 s |
| `sfx_move` | `public/assets/audio/sfx/sfx_move.mp3` | Revelación de los amagos (desplazamiento lateral) | 0,4–0,8 s |
| `sfx_switch` | `public/assets/audio/sfx/sfx_switch.mp3` | Resolución: algún personaje CAMBIA | 0,3–0,6 s |
| `sfx_collision` | `public/assets/audio/sfx/sfx_collision.mp3` | Resolución: ¡COLISIÓN! | 0,8–1,5 s |
| `sfx_dodge` | `public/assets/audio/sfx/sfx_dodge.mp3` | Resolución: ¡ESQUIVA PERFECTA! | 0,6–1,2 s |
| `sfx_victory` | `public/assets/audio/sfx/sfx_victory.mp3` | Ganas una ronda / el duelo | 1–2 s |
| `sfx_defeat` | `public/assets/audio/sfx/sfx_defeat.mp3` | Pierdes una ronda / el duelo | 1–2 s |
| `sfx_reveal` | `public/assets/audio/sfx/sfx_reveal.mp3` | Revelación de declaraciones y misiones (golpe "DON") | 0,5–1 s |
| `sfx_ui_tap` | `public/assets/audio/sfx/sfx_ui_tap.mp3` | Seleccionar una opción | 0,05–0,15 s |

## Voces

- **Los personajes hablan SIEMPRE en japonés**, sea cual sea el idioma de la interfaz.
- Los **subtítulos** aparecen en el idioma elegido (ES/EN/JA) y salen de `src/i18n/locales/*.json` → `phrases.<id>`.
- **Cada personaje graba todas las frases** (en online cualquiera puede ser el propio o el rival).
- Ruta: `public/assets/audio/voice/<personaje>/<identificador>.mp3` → personajes del prototipo: `red` y `blue`.
- Total: **39 frases × 2 personajes = 78 archivos**.
- Tono: anime shōnen, extremadamente serio y épico (el humor está en el contraste con la situación trivial).

| # | Identificador | Contexto | Guion japonés (voz) | Subtítulo ES | Subtítulo EN | Duración aprox. | Momento de reproducción | Archivos |
|---|---|---|---|---|---|---|---|---|
| 1 | `intro_1` | intro | お前が…俺に向かって歩いてくる者か… | Así que tú eres quien camina hacia mí… | So you're the one walking toward me… | 2.5 s | Fase 0 de la ronda 1: el RIVAL se presenta | `voice/red/intro_1.mp3`, `voice/blue/intro_1.mp3` |
| 2 | `intro_2` | intro | この歩道は、二人には狭すぎる。 | Esta acera es demasiado estrecha para los dos. | This sidewalk is too narrow for the two of us. | 2.2 s | Fase 0 de la ronda 1: el RIVAL se presenta | `voice/red/intro_2.mp3`, `voice/blue/intro_2.mp3` |
| 3 | `intro_3` | intro | この交差を、俺は一生待っていた。 | Llevo toda mi vida esperando este cruce. | I've waited my whole life for this crossing. | 2.3 s | Fase 0 de la ronda 1: el RIVAL se presenta | `voice/red/intro_3.mp3`, `voice/blue/intro_3.mp3` |
| 4 | `obj_collide_1` | objective_collide | 何が起ころうと、我らの道は交わらねばならない。 | No importa lo que ocurra. Nuestros caminos deben cruzarse. | No matter what happens, our paths must cross. | 3 s | Fase 0: el PROPIO personaje, si su misión es CHOCAR (desde la ronda 2) | `voice/red/obj_collide_1.mp3`, `voice/blue/obj_collide_1.mp3` |
| 5 | `obj_collide_2` | objective_collide | この邂逅は星に…そして歩道に刻まれている。 | Este encuentro está escrito en las estrellas… y en la acera. | This encounter is written in the stars… and on the sidewalk. | 3 s | Fase 0: el PROPIO personaje, si su misión es CHOCAR (desde la ronda 2) | `voice/red/obj_collide_2.mp3`, `voice/blue/obj_collide_2.mp3` |
| 6 | `obj_collide_3` | objective_collide | 俺の肩が、お前の肩を求めている。 | Mi hombro reclama el tuyo. | My shoulder demands yours. | 2.2 s | Fase 0: el PROPIO personaje, si su misión es CHOCAR (desde la ronda 2) | `voice/red/obj_collide_3.mp3`, `voice/blue/obj_collide_3.mp3` |
| 7 | `obj_avoid_1` | objective_avoid | 我らの運命は決して交わってはならない。 | Nuestros destinos jamás deben encontrarse. | Our destinies must never meet. | 2.8 s | Fase 0: el PROPIO personaje, si su misión es NO CHOCAR (desde la ronda 2) | `voice/red/obj_avoid_1.mp3`, `voice/blue/obj_avoid_1.mp3` |
| 8 | `obj_avoid_2` | objective_avoid | 触れることも、目を合わせることも許されない。 | Ni un roce. Ni una mirada. Nada. | Not a brush. Not a glance. Nothing. | 2.8 s | Fase 0: el PROPIO personaje, si su misión es NO CHOCAR (desde la ronda 2) | `voice/red/obj_avoid_2.mp3`, `voice/blue/obj_avoid_2.mp3` |
| 9 | `obj_avoid_3` | objective_avoid | 桜の間を吹き抜ける風のように、この道を抜けてみせる。 | Atravesaré esta calle como el viento entre los cerezos. | I'll cross this street like the wind through cherry blossoms. | 3.2 s | Fase 0: el PROPIO personaje, si su misión es NO CHOCAR (desde la ronda 2) | `voice/red/obj_avoid_3.mp3`, `voice/blue/obj_avoid_3.mp3` |
| 10 | `decl_pass_left` | declaration | 俺は左を通る。 | Pasaré por mi izquierda. | I'll pass on my left. | 1.3 s | Fase 1, revelación: primero el rival dice su declaración, después el propio | `voice/red/decl_pass_left.mp3`, `voice/blue/decl_pass_left.mp3` |
| 11 | `decl_pass_right` | declaration | 俺は右を通る。 | Pasaré por mi derecha. | I'll pass on my right. | 1.3 s | Fase 1, revelación: primero el rival dice su declaración, después el propio | `voice/red/decl_pass_right.mp3`, `voice/blue/decl_pass_right.mp3` |
| 12 | `decl_want_collide` | declaration | お前とぶつかりたい。 | Quiero chocarme contigo. | I want to collide with you. | 1.5 s | Fase 1, revelación: primero el rival dice su declaración, después el propio | `voice/red/decl_want_collide.mp3`, `voice/blue/decl_want_collide.mp3` |
| 13 | `decl_want_avoid` | declaration | お前とはぶつかりたくない。 | No quiero chocarme contigo. | I don't want to collide with you. | 1.7 s | Fase 1, revelación: primero el rival dice su declaración, después el propio | `voice/red/decl_want_avoid.mp3`, `voice/blue/decl_want_avoid.mp3` |
| 14 | `decl_no_reveal` | declaration | 俺の戦略は明かさない。 | No pienso revelar mi estrategia. | I won't reveal my strategy. | 1.7 s | Fase 1, revelación: primero el rival dice su declaración, después el propio | `voice/red/decl_no_reveal.mp3`, `voice/blue/decl_no_reveal.mp3` |
| 15 | `feint_1` | feint | 最初の一歩から、すでに罠だ！ | ¡Mi primer paso ya es una trampa! | My very first step is already a trap! | 1.8 s | Fase 2, tras revelar los amagos: el RIVAL | `voice/red/feint_1.mp3`, `voice/blue/feint_1.mp3` |
| 16 | `feint_2` | feint | 見えたか？今の一歩には三つの意図がある。 | ¿Lo has visto? Ese paso tenía tres intenciones. | Did you see that? That step had three intentions. | 2.6 s | Fase 2, tras revelar los amagos: el RIVAL | `voice/red/feint_2.mp3`, `voice/blue/feint_2.mp3` |
| 17 | `feint_3` | feint | 俺のフェイントにアスファルトが震える。 | El asfalto tiembla bajo mi amago. | The asphalt trembles beneath my feint. | 2.4 s | Fase 2, tras revelar los amagos: el RIVAL | `voice/red/feint_3.mp3`, `voice/blue/feint_3.mp3` |
| 18 | `final_1` | final | お前の動きはすべて見切った！ | ¡He previsto todos tus movimientos! | I have foreseen your every move! | 1.8 s | Fase 3, al empezar el último segundo: el RIVAL (frase solo narrativa) | `voice/red/final_1.mp3`, `voice/blue/final_1.mp3` |
| 19 | `final_2` | final | 俺の戦略からは逃れられない！ | ¡No escaparás de mi estrategia! | You can't escape my strategy! | 1.8 s | Fase 3, al empezar el último segundo: el RIVAL (frase solo narrativa) | `voice/red/final_2.mp3`, `voice/blue/final_2.mp3` |
| 20 | `final_3` | final | この一秒は永遠に続く。 | Este segundo durará una eternidad. | This second will last an eternity. | 1.8 s | Fase 3, al empezar el último segundo: el RIVAL (frase solo narrativa) | `voice/red/final_3.mp3`, `voice/blue/final_3.mp3` |
| 21 | `switch_1` | switch | 龍の歩法・転換！ | ¡Cambio de paso del dragón! | Dragon Step Switch! | 1.4 s | Fase 4, movimientos: el personaje que ha CAMBIADO (prioridad: rival) | `voice/red/switch_1.mp3`, `voice/blue/switch_1.mp3` |
| 22 | `switch_2` | switch | 真の道は、もう一方だ！ | ¡Mi verdadero camino era el otro! | My true path was the other one all along! | 1.6 s | Fase 4, movimientos: el personaje que ha CAMBIADO (prioridad: rival) | `voice/red/switch_2.mp3`, `voice/blue/switch_2.mp3` |
| 23 | `switch_3` | switch | 斬風転身！ | ¡Giro del viento cortante! | Cutting Wind Turn! | 1.2 s | Fase 4, movimientos: el personaje que ha CAMBIADO (prioridad: rival) | `voice/red/switch_3.mp3`, `voice/blue/switch_3.mp3` |
| 24 | `keep_1` | keep | 我が道はただ一つ。 | Mi camino es uno solo. | My path is one and only. | 1.5 s | Fase 4, movimientos: el RIVAL, si ninguno ha cambiado | `voice/red/keep_1.mp3`, `voice/blue/keep_1.mp3` |
| 25 | `keep_2` | keep | 真の戦士は迷わない。 | Un verdadero guerrero no duda. | A true warrior never hesitates. | 1.5 s | Fase 4, movimientos: el RIVAL, si ninguno ha cambiado | `voice/red/keep_2.mp3`, `voice/blue/keep_2.mp3` |
| 26 | `keep_3` | keep | 運命へ真っすぐ進むのみ。 | Seguiré recto hacia mi destino. | Straight ahead, toward my destiny. | 1.7 s | Fase 4, movimientos: el RIVAL, si ninguno ha cambiado | `voice/red/keep_3.mp3`, `voice/blue/keep_3.mp3` |
| 27 | `collision_1` | collision | 肩と肩が、運命を封じた！ | ¡Nuestros hombros han sellado el destino! | Our shoulders have sealed our fate! | 1.8 s | Fase 4, tras «¡COLISIÓN!»: el PROPIO personaje | `voice/red/collision_1.mp3`, `voice/blue/collision_1.mp3` |
| 28 | `collision_2` | collision | 衝撃が街全体を揺るがした！ | ¡El impacto ha sacudido toda la calle! | The impact shook the entire street! | 1.9 s | Fase 4, tras «¡COLISIÓN!»: el PROPIO personaje | `voice/red/collision_2.mp3`, `voice/blue/collision_2.mp3` |
| 29 | `collision_3` | collision | 避けられぬ…運命だった。 | Era inevitable… | It was inevitable… | 1.9 s | Fase 4, tras «¡COLISIÓN!»: el PROPIO personaje | `voice/red/collision_3.mp3`, `voice/blue/collision_3.mp3` |
| 30 | `dodge_1` | dodge | かすりもしなかったな。 | Ni siquiera me has rozado. | You didn't even brush me. | 1.5 s | Fase 4, tras «¡ESQUIVA PERFECTA!»: el PROPIO personaje | `voice/red/dodge_1.mp3`, `voice/blue/dodge_1.mp3` |
| 31 | `dodge_2` | dodge | 二つの魂、二つの道。 | Dos almas, dos caminos. | Two souls, two paths. | 1.6 s | Fase 4, tras «¡ESQUIVA PERFECTA!»: el PROPIO personaje | `voice/red/dodge_2.mp3`, `voice/blue/dodge_2.mp3` |
| 32 | `dodge_3` | dodge | 二つの彗星のようにすれ違った。 | Nos hemos cruzado como dos cometas. | We passed each other like two comets. | 2 s | Fase 4, tras «¡ESQUIVA PERFECTA!»: el PROPIO personaje | `voice/red/dodge_3.mp3`, `voice/blue/dodge_3.mp3` |
| 33 | `victory_1` | victory | この歩道は、今や俺のものだ。 | Esta acera ahora me pertenece. | This sidewalk belongs to me now. | 2 s | Resultado del duelo: el PROPIO personaje si gana | `voice/red/victory_1.mp3`, `voice/blue/victory_1.mp3` |
| 34 | `victory_2` | victory | すべて計画通りだ。 | Todo ha salido según lo planeado. | Everything went exactly as planned. | 1.4 s | Resultado del duelo: el PROPIO personaje si gana | `voice/red/victory_2.mp3`, `voice/blue/victory_2.mp3` |
| 35 | `victory_3` | victory | お前とすれ違った者の名を覚えておけ。 | Recuerda el nombre de quien se cruzó contigo. | Remember the name of the one who crossed your path. | 2.4 s | Resultado del duelo: el PROPIO personaje si gana | `voice/red/victory_3.mp3`, `voice/blue/victory_3.mp3` |
| 36 | `defeat_1` | defeat | 馬鹿な…俺の歩みを読んだというのか… | Imposible… ¿cómo ha leído mis pasos? | Impossible… how did they read my steps? | 2.5 s | Resultado del duelo: el PROPIO personaje si pierde por puntos | `voice/red/defeat_1.mp3`, `voice/blue/defeat_1.mp3` |
| 37 | `defeat_2` | defeat | この道に…拒まれた… | La calle… me ha rechazado. | The street… has rejected me. | 1.9 s | Resultado del duelo: el PROPIO personaje si pierde por puntos | `voice/red/defeat_2.mp3`, `voice/blue/defeat_2.mp3` |
| 38 | `defeat_3` | defeat | また歩き出す。そして次こそは… | Volveré a caminar. Y esa vez… | I will walk again. And next time… | 2.3 s | Resultado del duelo: el PROPIO personaje si pierde por puntos | `voice/red/defeat_3.mp3`, `voice/blue/defeat_3.mp3` |
| 39 | `timeout_1` | timeout | 迷った…そして運命は俺を置いていった。 | Dudé… y el destino siguió sin mí. | I hesitated… and destiny moved on without me. | 2.6 s | Resultado del duelo: el PROPIO personaje si pierde por inactividad o por abandono | `voice/red/timeout_1.mp3`, `voice/blue/timeout_1.mp3` |

## Notas

- Las frases se eligen al azar **dentro de su contexto** y nunca contradicen lo ocurrido (las de choque solo suenan si hay choque, las de cambio solo si ese personaje cambió, etc.).
- Las frases de la fase 3 («¡He previsto todos tus movimientos!»…) son solo narrativas: no revelan ninguna decisión.
- Para añadir frases: crea la entrada en `src/content/phrases.ts` y su subtítulo en los tres archivos de idioma (un test comprueba que no falte ninguno).
