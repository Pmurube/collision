# COLLISION — prototipo 0.1

Duelo psicológico 1 contra 1: dos personas van a cruzarse por la calle y cada una tiene una misión secreta (CHOCAR o NO CHOCAR). Todo, narrado como la batalla más épica de sus vidas.

Este prototipo incluye el modo **Persona contra máquina** completo, con placeholders gráficos, tres idiomas (ES/EN/JA) y el sistema de sonido preparado. El modo online aparece como «Próximamente».

---

## 1. Ponerlo en marcha (sin instalar nada en tu ordenador)

Todo se hace desde el navegador con GitHub y GitHub Codespaces.

> **¿Por qué no subimos los archivos arrastrándolos a GitHub?** La web de GitHub solo admite 100 archivos por subida y el proyecto tiene unos 150. Por eso subiremos el ZIP a Codespaces y lo descomprimiremos allí con un comando.

### Paso 1 · Crear el repositorio en GitHub

1. Entra en <https://github.com> y pulsa **New** (o el **+** de arriba a la derecha → **New repository**).
2. **Repository name:** `collision`.
3. Elige **Private** (recomendado).
4. Marca **Add a README file** (así el repositorio no está vacío y se puede abrir en Codespaces).
5. Pulsa **Create repository**.

### Paso 2 · Abrirlo en Codespaces

1. En la página del repositorio pulsa el botón verde **<> Code**.
2. Pestaña **Codespaces** → **Create codespace on main**.
3. Espera a que cargue el editor (parecido a VS Code, dentro del navegador).

### Paso 3 · Subir el ZIP y descomprimirlo

1. En la columna izquierda del editor (**Explorer**), arrastra el archivo `collision.zip` desde tu ordenador al espacio vacío bajo los archivos.
2. Abre la terminal si no está abierta: menú ☰ → **Terminal** → **New Terminal**.
3. Copia y pega este comando y pulsa Enter:

```bash
unzip -o collision.zip && cp -r collision/. . && rm -rf collision collision.zip
```

Ahora deberías ver en la columna izquierda carpetas como `src`, `public`, `scripts` y archivos como `package.json`.

### Paso 4 · Comprobar la versión de Node

```bash
node -v
```

Si sale **v20.19 o superior** (v22, v24…), sigue al paso 5. Si sale una versión más antigua, ejecuta:

```bash
nvm install 22 && nvm use 22
```

### Paso 5 · Instalar las dependencias

```bash
npm install
```

Tarda uno o dos minutos. Es normal que aparezcan mensajes de «funding»; no son errores.

### Paso 6 · Pasar las pruebas automáticas (opcional pero recomendado)

```bash
npm test
```

Al final debe aparecer algo como `Tests  94 passed`.

### Paso 7 · Ejecutar el juego

```bash
npm run dev
```

### Paso 8 · Abrirlo en el navegador

- Aparecerá un aviso abajo a la derecha: **«Your application running on port 5173 is available»** → pulsa **Open in Browser**.
- Si no aparece: pestaña **PORTS** (junto a TERMINAL) → en la fila del puerto **5173** pulsa el icono del globo 🌐.
- **Para probarlo en el móvil:** en la pestaña **PORTS**, clic derecho sobre el puerto 5173 → **Port Visibility** → **Public**, copia la dirección y ábrela en el móvil.

Para parar el juego: haz clic en la terminal y pulsa `Ctrl + C`.

### Paso 9 · Guardar el proyecto en GitHub

Cuando todo funcione, guarda los archivos en el repositorio:

```bash
git add .
git commit -m "Prototipo COLLISION 0.1"
git push
```

> No hace falta desplegar en Netlify todavía.

---

## 2. Cómo comprobar que funciona (lista rápida)

| # | Comprobación | Dónde |
|---|---|---|
| 1 | Se abre la portada con **COLLISION**, Jugar, Cómo jugar, Ajustes e idioma | Portada |
| 2 | Jugar → **Contra la máquina**; «Online» aparece desactivado con «Próximamente» | Selección de modo |
| 3–4 | Eliges dificultad (Fácil/Normal/Difícil) y 3, 5 o 7 puntos → Empezar | Configuración |
| 5 | Ves **TU MISIÓN: CHOCAR / NO CHOCAR** y una frase dramática | Fase 0 |
| 6–7 | Eliges una declaración, puedes cambiarla, **CONFIRMAR** la bloquea; luego ves la del rival | Fase 1 (10 s) |
| 8–9 | Eliges IZQUIERDA/DERECHA y ves hacia dónde se mueven ambos (con texto «en tu pantalla: …») | Fase 2 (7 s) |
| 10 | Eliges MANTENER o CAMBIAR | Fase 3 (5 s) |
| 11–13 | Ves los movimientos (vista cenital) → ¡COLISIÓN!/¡ESQUIVA! → misiones → quién gana | Fase 4 |
| 14 | El marcador se actualiza | Resultado de ronda |
| 15–16 | El duelo continúa; si llegáis empatados a la meta aparece **RONDA DE DESEMPATE** | Marcador |
| 17 | **Volver a jugar** y **Menú** funcionan | Resultado del duelo |
| 18 | Cambiar idioma (ES/EN/日本語) en portada o Ajustes | Portada / Ajustes |
| 19 | Botón de altavoz arriba a la derecha (silencio) y volúmenes en Ajustes | Siempre visible |
| 20 | Se juega en ordenador y en móvil (vertical) | — |
| Extra | Si no confirmas a tiempo: **Derrota por inactividad** con explicación | Cualquier fase con reloj |

**Truco para pruebas:** añade `?seed=1234` al final de la dirección para que los objetivos y las decisiones de la máquina se repitan igual en cada partida (con las mismas decisiones tuyas).

> Aún no hay archivos de audio: el juego funciona en silencio hasta que se añadan (ver `AUDIO_NECESARIO.md`).

---

## 3. Comandos disponibles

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

## 4. Estructura del proyecto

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
├── scripts/
│   ├── asset-definitions.mjs       Inventario gráfico (fuente única de verdad)
│   ├── generate-placeholders.mjs   Genera los SVG
│   ├── generate-asset-docs.mjs     Genera ASSETS_NECESARIOS.md
│   └── generate-audio-docs.mts     Genera AUDIO_NECESARIO.md
└── src/
    ├── engine/        1. MOTOR DE REGLAS (puro, sin interfaz) + tests
    ├── game/          2. GESTIÓN DE PARTIDAS (controlador local, temporizadores) + tests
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

## 5. Tareas habituales

**Sustituir una ilustración:** sube `nombre.webp` (o `.png`) junto al `nombre.svg` del mismo recurso. No hay que tocar código. Detalles y medidas en `ASSETS_NECESARIOS.md`.

**Añadir audio:** sube `identificador.mp3` a la carpeta indicada en `AUDIO_NECESARIO.md`.

**Cambiar un texto:** edita `src/i18n/locales/es.json` (y `en.json`, `ja.json`). Las claves deben coincidir en los tres; un test lo comprueba.

**Añadir una frase dramática:** añádela en `src/content/phrases.ts` (con su guion japonés) y su subtítulo en los tres archivos de idioma, dentro de `phrases`.

**Ajustar la dificultad de la máquina:** `src/ai/config.ts`.

**Ajustar la duración de las animaciones:** `src/animation/timings.ts`. Los tiempos de decisión (10/7/5 s) están en `src/game/timing.ts` y forman parte de las reglas.

---

## 6. Problemas frecuentes

| Problema | Solución |
|---|---|
| `npm: command not found` o error de versión de Node | `nvm install 22 && nvm use 22` y repite `npm install` |
| No se abre el navegador | Pestaña **PORTS** → puerto 5173 → icono 🌐 |
| La página sale en blanco tras añadir archivos | Recarga la página; si persiste, para con `Ctrl + C` y vuelve a `npm run dev` |
| Pierdo siempre por inactividad | Tienes 10/7/5 segundos para pulsar **CONFIRMAR** después de elegir |
| No suena nada | Normal: aún no hay archivos de audio. Revisa también el botón de altavoz |
