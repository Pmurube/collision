# Servicios online (FUTURO — no implementado en el prototipo)

Aquí vivirá `RemoteMatchController`, que implementará la misma interfaz
`MatchController` (src/game/MatchController.ts) que hoy implementa `LocalMatchController`.

Plan previsto (según GDD 1.0):
- Supabase Auth (alias/invitado), base de datos y Realtime.
- Servidor autoritativo (funciones) que ejecute `applyAction` del motor (src/engine) y valide turnos, plazos y permisos.
- Cada cliente recibe solo `buildPlayerView(state, jugador)`: nunca el estado completo.
- Los temporizadores y los abandonos los resuelve el servidor, no el navegador.

Eventos sugeridos: round_started, phase_opened, choice_confirmed (solo acuse propio),
phase_revealed, round_resolved, duel_finished.
