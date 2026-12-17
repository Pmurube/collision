# COLLISION — prototipo 0.2

Duelo psicológico 1 contra 1: dos personas van a cruzarse por la calle y cada una tiene una misión secreta (CHOCAR o NO CHOCAR). Todo, narrado como la batalla más épica de sus vidas.

Este prototipo incluye el modo **Persona contra máquina** completo, con placeholders gráficos, tres idiomas (ES/EN/JA) y el sistema de sonido preparado (sin archivos de audio todavía). El modo online aparece como «Próximamente».

## Novedades de la versión 0.2

| Cambio | Detalle |
|---|---|
| Formato **Mejor de 3 / Mejor de 5** | Sustituye a «a 3/5/7 puntos». Gana quien sume más puntos al terminar las rondas. Si el rival ya no puede alcanzarte, el duelo termina antes. Si hay empate al final, se juega una ronda más hasta desempatar. |
| Misión siempre visible | Franja bajo el temporizador: «TU MISIÓN: CHOCAR / NO CHOCAR» en todas las fases. |
| Historial del duelo | Mensajes (F1), amagos (F2) y decisión final (F3) de cada uno, ronda a ronda. Lo del rival solo aparece cuando ya se ha revelado. En móvil: botón ☰. En escritorio: siempre visible a la derecha. |
| +1 segundo entre fases | Pausa extra al final de la revelación de declaraciones, de amagos y de la resolución. **Saltar ▸▸** sigue acelerándolo. |
| Salir con derrota | Botón **Salir** (✕) con confirmación → «Derrota por abandono». |
| Logo arriba a la izquierda | Lleva a la portada. Durante un duelo pide confirmación (cuenta como abandono). |

---

## 1. Actualizar el proyecto que ya tienes en GitHub

1. Abre tu Codespace del repositorio `collision` (GitHub → tu repositorio → botón verde **<> Code** → pestaña **Codespaces** → el Codespace que ya creaste).
2. Si el juego está en marcha en la terminal, páralo: haz clic en la terminal y pulsa `Ctrl + C`.
3. Arrastra el nuevo ZIP a la columna izquierda (**Explorer**). Si pregunta si quieres reemplazar, di que sí.
4. En la terminal, copia y pega (cambia el nombre si tu ZIP se llama distinto):

```bash
unzip -o collision.zip && cp -r collision/. . && rm -rf collision collision.zip
```

5. Instala y comprueba:

```bash
npm install
npm test
```

Debe terminar con algo como `Tests  110 passed`.

6. Arranca el juego:

```bash
npm run dev
```

7. Ábrelo: aviso **Open in Browser**, o pestaña **PORTS** → puerto 5173 → icono 🌐.
8. Cuando lo hayas comprobado, guarda los cambios en GitHub:

```bash
git add .
git commit -m "COLLISION 0.2: mejor de 3/5, misión visible, historial, salir"
git push
```

## 2. Instalación desde cero (si empiezas un repositorio nuevo)

1. En <https://github.com> → **New repository** → nombre `collision`, **Private**, marca **Add a README file** → **Create repository**.
2. **<> Code** → **Codespaces** → **Create codespace on main**.
3. Arrastra el ZIP a la columna izquierda y ejecuta en la terminal el comando del paso 4 anterior.
4. Comprueba Node con `node -v` (debe ser v20.19 o superior; si no: `nvm install 22 && nvm use 22`).
5. `npm install`, `npm test`, `npm run dev` y ábrelo en el navegador como en el apartado 1.

> La web de GitHub solo admite 100 archivos por subida y el proyecto tiene unos 150; por eso se sube el ZIP a Codespaces.

**Para probarlo en el móvil:** pestaña **PORTS** → clic derecho en el puerto 5173 → **Port Visibility** → **Public**, copia la dirección y ábrela en el móvil.

---

## 3. Cómo comprobar que funciona

| # | Comprobación | Dónde |
|---|---|---|
| 1 | Portada con COLLISION, Jugar, Cómo jugar, Ajustes e idioma | Portada |
| 2 | Jugar → **Contra la máquina**; «Online» desactivado con «Próximamente» | Selección de modo |
| 3 | Eliges dificultad y **Mejor de 3** o **Mejor de 5** → Empezar | Configuración |
| 4 | El marcador indica «Ronda 1 de 3 · Mejor de 3» | Arriba |
| 5 | Ves **TU MISIÓN** en grande y, debajo del temporizador, la franja con tu misión, que se mantiene en todas las fases | Fase 0 y siguientes |
| 6 | Declaración: puedes cambiar de opción, **CONFIRMAR** la bloquea; luego ves la del rival | Fase 1 (10 s) |
| 7 | Amago: ves hacia dónde se mueven ambos («en tu pantalla: …») | Fase 2 (7 s) |
| 8 | Último segundo: MANTENER o CAMBIAR | Fase 3 (5 s) |
| 9 | Resolución: movimientos → ¡COLISIÓN!/¡ESQUIVA! → misiones → ganadores | Fase 4 |
| 10 | **Historial**: la declaración del rival aparece solo después de revelarse; al terminar la ronda se añaden el resultado y las misiones | Botón ☰ (móvil) / columna derecha (escritorio) |
| 11 | Si hay empate tras las rondas: aviso de desempate y **RONDA DE DESEMPATE** | Resultado de ronda / marcador |
| 12 | Si alguien ya no puede ser alcanzado (p. ej. 2–0 en un mejor de 3), el duelo termina | Resultado de ronda |
| 13 | **Salir** (✕) → ventana de confirmación → «Derrota por abandono» | Franja de misión |
| 14 | **Logo** arriba a la izquierda → durante el duelo pide confirmación y vuelve a la portada | Arriba a la izquierda |
| 15 | **Volver a jugar** y **Menú** | Resultado del duelo |
| 16 | Cambiar idioma y silenciar | Portada / Ajustes / altavoz |
| 17 | Si no confirmas a tiempo: «Derrota por inactividad» | Fases con reloj |

**Truco para pruebas:** añade `?seed=1234` al final de la dirección para que los objetivos y las decisiones de la máquina se repitan igual (si tú eliges lo mismo).

---

## 4. Comandos disponibles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca el juego en modo desarrollo (puerto 5173) |
| `npm test` | Ejecuta todas las pruebas automáticas |
| `npm run build` | Comprueba los tipos y genera la versión final en `dist/` (la usará Netlify más adelante) |
| `npm run preview` | Sirve la versión de `dist/` para probarla (puerto 4173) |
| `npm run placeholders` | Regenera los placeholders SVG y el manifiesto de recursos |
| `npm run docs:assets` | Regenera `ASSETS_NECESARIOS.md` |
| `npm run docs:audio` | Regenera `AUDIO_NECESARIO.md` |

---

## 5. Estructura del proyecto

```
collision/
├── index.html                      Página base
├── package.json                    Dependencias y comandos
├── vite.config.ts                  Configuración de Vite y de las pruebas
├── vite-plugins/assetFiles.ts      Detecta qué imágenes/audios existen (sustitución automática)
├── .devcontainer/                  Configuración opcional de Codespaces (Node 22)
├── public/assets/                  RECURSOS (los sustituirás por los definitivos)
│   ├── characters/red|blue/        16 piezas por personaje
│   ├── backgrounds/                Fondos
│   ├── effects/                    Efectos y onomatopeyas
│   ├── ui/                         Logotipo e iconos
│   └── audio/music|sfx|voice/      Audio (vacío de momento)
├── scripts/                        Generadores de placeholders y documentación
└── src/
    ├── engine/        1. MOTOR DE REGLAS (puro, sin interfaz) + tests
    ├── game/          2. GESTIÓN DE PARTIDAS (controlador local, temporizadores, abandono) + tests
    ├── ai/            3. INTELIGENCIA ARTIFICIAL (bot sin trampas) + tests
    ├── ui/            4. INTERFAZ (pantallas, fases, componentes, estilos)
    ├── animation/     5. ANIMACIONES (cámara/geometría, duraciones, secuencias)
    ├── assets/        6. RECURSOS GRÁFICOS (registro centralizado + manifiesto)
    ├── audio/         7. SONIDOS (catálogo, reproductor, subtítulos)
    ├── i18n/          8. TRADUCCIONES (es.json, en.json, ja.json)
    ├── services/online/ 9. SERVICIOS ONLINE FUTUROS (solo la interfaz preparada)
    ├── content/       Frases dramáticas y personajes
    ├── settings/      Preferencias guardadas en el navegador
    └── test/          Pruebas de la interfaz
```

---

## 6. Tareas habituales

**Sustituir una ilustración:** sube `nombre.webp` (o `.png`) junto al `nombre.svg` del mismo recurso. No hay que tocar código. Detalles y medidas en `ASSETS_NECESARIOS.md`.

**Añadir audio:** sube `identificador.mp3` a la carpeta indicada en `AUDIO_NECESARIO.md`.

**Cambiar un texto:** edita `src/i18n/locales/es.json` (y `en.json`, `ja.json`). Las claves deben coincidir en los tres; un test lo comprueba.

**Ajustar la pausa entre fases:** `src/animation/timings.ts` → `PAUSA_ENTRE_FASES` (en milisegundos; 1000 = 1 segundo).

**Ajustar la dificultad de la máquina:** `src/ai/config.ts`.

Los tiempos de decisión (10/7/5 s) están en `src/game/timing.ts` y forman parte de las reglas.

---

## 7. Problemas frecuentes

| Problema | Solución |
|---|---|
| `npm: command not found` o error de versión de Node | `nvm install 22 && nvm use 22` y repite `npm install` |
| No se abre el navegador | Pestaña **PORTS** → puerto 5173 → icono 🌐 |
| No veo los cambios nuevos | Comprueba que el comando `unzip … cp …` terminó sin errores, para el juego (`Ctrl + C`), vuelve a `npm run dev` y recarga la página |
| Pierdo siempre por inactividad | Tienes 10/7/5 segundos para pulsar **CONFIRMAR** después de elegir. Abrir el historial o la ventana de salir **no** detiene el reloj |
| No suena nada | Normal: aún no hay archivos de audio (ver `AUDIO_NECESARIO.md`) |
