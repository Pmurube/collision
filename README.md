# COLLISION — prototipo 0.3

Duelo psicológico 1 contra 1: dos personas van a cruzarse por la calle y cada una tiene una misión secreta (CHOCAR o NO CHOCAR). Todo, narrado como la batalla más épica de sus vidas.

Incluye el modo **Persona contra máquina** completo, con placeholders gráficos, tres idiomas (ES/EN/JA) y el sistema de sonido preparado (sin archivos de audio todavía). El modo online aparece como «Próximamente».

## Novedades de la versión 0.3

| Cambio | Detalle |
|---|---|
| Texto del formato | «3 rondas. Si hay empate, se juega una más.» / «5 rondas. Si hay empate, se juega una más.» |
| Pantalla de duelo reorganizada | Cuatro bloques, cada uno con una sola función (ver más abajo). En escritorio, marcador, ronda, fase, misión y "Esta ronda" están en la columna derecha. |
| Historial → «Esta ronda» | Solo muestra la ronda en curso: mensaje, amago y decisión final de cada uno. Las rondas anteriores ya no se acumulan. |
| Frases en la animación | Los subtítulos de los personajes aparecen debajo de la escena, nunca en el panel de acción. |
| Panel de acción limpio | Solo contiene decisiones: opciones, CONFIRMAR, Saltar, Continuar. |

### Cómo está organizada la pantalla del duelo

| Bloque | Qué contiene | Escritorio | Móvil |
|---|---|---|---|
| 1. Barra superior | Logo (portada) · marcador · sonido · salir | Columna derecha, arriba | Arriba |
| 2. Estado | Ronda · fase · tiempo · **tu misión** | Columna derecha | Debajo de la barra |
| 3. Esta ronda | Mensaje, amago y final de cada uno (solo la ronda actual) | Columna derecha, siempre visible | Botón ☰ |
| 4. Animación | Escena + frases de los personajes + resultado | Izquierda, a toda altura | Centro |
| 5. Acción | Solo lo que puedes hacer | Columna derecha, abajo | Abajo |

---

## 1. Actualizar el proyecto que ya tienes en GitHub

1. Abre tu Codespace del repositorio `collision`.
2. Si el juego está en marcha, páralo: clic en la terminal y `Ctrl + C`.
3. Arrastra el nuevo ZIP a la columna izquierda (**Explorer**). Si pregunta si quieres reemplazar, di que sí.
4. En la terminal (cambia el nombre si tu ZIP se llama distinto):

```bash
unzip -o collision.zip && cp -r collision/. . && rm -rf collision collision.zip
npm install
npm test
npm run dev
```

`npm test` debe terminar con algo como `Tests  112 passed`.

5. Ábrelo: aviso **Open in Browser**, o pestaña **PORTS** → puerto 5173 → icono 🌐.
6. Cuando lo hayas comprobado, guárdalo en GitHub:

```bash
git add .
git commit -m "COLLISION 0.3: pantalla de duelo reorganizada"
git push
```

> Si `git push` vuelve a quejarse de Git LFS, ejecuta `rm -f .git/hooks/pre-push` y repite `git push`. Además, `.devcontainer/devcontainer.json` ahora instala `git-lfs`, así que si algún día reconstruyes el Codespace el aviso no debería volver.

## 2. Instalación desde cero

1. En <https://github.com> → **New repository** → `collision`, **Private**, marca **Add a README file** → **Create repository**.
2. **<> Code** → **Codespaces** → **Create codespace on main**.
3. Arrastra el ZIP y ejecuta los comandos del apartado 1.
4. Necesitas Node v20.19 o superior (`node -v`; si no: `nvm install 22 && nvm use 22`).

**Para probarlo en el móvil:** pestaña **PORTS** → clic derecho en el puerto 5173 → **Port Visibility** → **Public**.

---

## 3. Cómo comprobar que funciona

| # | Comprobación |
|---|---|
| 1 | Configuración: «Mejor de 3 — 3 rondas. Si hay empate, se juega una más.» y lo mismo con 5 |
| 2 | Escritorio: a la derecha ves, de arriba abajo, marcador → ronda/fase/tiempo/misión → Esta ronda → acciones |
| 3 | Móvil: arriba marcador y estado; en medio la animación; abajo las acciones; ☰ abre «Esta ronda» |
| 4 | Las frases de los personajes salen debajo de la escena, nunca en el panel de acción |
| 5 | Mientras se revela algo, el panel de acción solo dice «Observa lo que ocurre…» y «Saltar» |
| 6 | «Esta ronda»: lo del rival aparece solo después de revelarse; al empezar una ronda nueva, se vacía |
| 7 | Último segundo: cada botón dice qué pasa «si el rival mantiene» |
| 8 | Salir (✕) y logo funcionan como antes |

**Truco para pruebas:** añade `?seed=1234` al final de la dirección para repetir partidas.

---

## 4. Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Arranca el juego (puerto 5173) |
| `npm test` | Pruebas automáticas |
| `npm run build` | Versión final en `dist/` (para Netlify más adelante) |
| `npm run placeholders` | Regenera los placeholders SVG |
| `npm run docs:assets` / `npm run docs:audio` | Regeneran la documentación de recursos |

## 5. Estructura

```
src/
├── engine/      1. MOTOR DE REGLAS (puro) + tests
├── game/        2. GESTIÓN DE PARTIDAS (controlador local, temporizadores, abandono) + tests
├── ai/          3. INTELIGENCIA ARTIFICIAL (sin trampas) + tests
├── ui/          4. INTERFAZ
│   ├── components/  GameTopBar, StatusPanel, RoundCard, TimerBar, SubtitleBar, common
│   ├── scenes/      Una escena por fase + PhaseLayout (animación | acción)
│   └── screens/     Menús y pantalla de duelo
├── animation/   5. ANIMACIONES (cámara/geometría, duraciones)
├── assets/      6. RECURSOS GRÁFICOS (registro centralizado)
├── audio/       7. SONIDOS
├── i18n/        8. TRADUCCIONES (es/en/ja)
├── services/online/ 9. ONLINE FUTURO (solo interfaz)
├── content/     Frases y personajes
└── test/        Pruebas de la interfaz
```

## 6. Tareas habituales

- **Sustituir una ilustración:** sube `nombre.webp` junto a `nombre.svg`. Ver `ASSETS_NECESARIOS.md`.
- **Añadir audio:** ver `AUDIO_NECESARIO.md`.
- **Cambiar un texto:** `src/i18n/locales/es.json` (y `en.json`, `ja.json`).
- **Pausa entre fases:** `src/animation/timings.ts` → `PAUSA_ENTRE_FASES`.
- **Ancho de la columna derecha en escritorio:** `src/ui/styles.css` → `--sidebar` (380 px).
