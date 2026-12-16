/**
 * INVENTARIO GRÁFICO — FUENTE ÚNICA DE VERDAD
 * -------------------------------------------
 * A partir de esta lista se generan:
 *   - los placeholders SVG          (npm run placeholders)
 *   - src/assets/asset-manifest.json (lo usa el juego)
 *   - ASSETS_NECESARIOS.md           (npm run docs:assets)
 *
 * `path` es relativo a /public/assets y SIN extensión.
 * El juego busca primero .webp, luego .png, luego .jpg y por último el placeholder .svg.
 */

export const CHARACTERS = {
  red: { name: 'Personaje rojo', color: '#e63946', dark: '#7a1c24', role: 'Protagonista (humano en el prototipo)' },
  blue: { name: 'Personaje azul', color: '#2f6fdb', dark: '#163a78', role: 'Rival (máquina en el prototipo)' },
};

const BODY = { w: 600, h: 1000, ratio: '3:5', anchor: 'Centro inferior (pies) · x=50 %, y=100 %' };
const CLOSE = { w: 1200, h: 800, ratio: '3:2', anchor: 'Centro · x=50 %, y=50 % (ojos en el tercio superior)' };
const EYES = { w: 1600, h: 600, ratio: '8:3', anchor: 'Centro · línea de ojos en y=50 %. Zona segura: franja central del 40 % de alto (en pantallas anchas se recorta arriba y abajo)' };
const POSE = { w: 1000, h: 1400, ratio: '5:7', anchor: 'Centro inferior · x=50 %, y=100 %' };
const TOP = { w: 400, h: 400, ratio: '1:1', anchor: 'Centro · x=50 %, y=50 % (cabeza mirando hacia arriba del lienzo)' };

const S = {
  objective: 'Fase 0 · Destino',
  declaration: 'Fase 1 · Declaración',
  feint: 'Fase 2 · Amago',
  final: 'Fase 3 · Último segundo',
  resolution: 'Fase 4 · Resolución',
  round: 'Resultado de ronda',
  duel: 'Resultado de duelo',
  title: 'Portada',
  tutorial: 'Tutorial',
  menus: 'Menús (modo, configuración, ajustes)',
};

/** Recursos que existen POR CADA personaje. {c} se sustituye por red/blue. */
const PER_CHARACTER = [
  { key: 'back_neutral', kind: 'body', view: 'back', label: 'De espaldas · neutro', desc: 'Personaje de espaldas a la cámara, posición neutra, listo para caminar. Se usa cuando es el personaje PROPIO.', perspective: 'Tercera persona, detrás, ligeramente elevada', anim: 'Estático (balanceo por código)', screens: [S.objective, S.feint, S.tutorial], ...BODY },
  { key: 'back_walk', kind: 'body', view: 'back', label: 'De espaldas · caminando', desc: 'De espaldas, caminando hacia el fondo. Pose de paso dramática.', perspective: 'Tercera persona, detrás', anim: 'Estático o 2 fotogramas alternos (_walk_1/_walk_2)', screens: [S.feint], ...BODY },
  { key: 'back_feint_left', kind: 'body', view: 'back', arrow: 'L', label: 'De espaldas · amago a SU izquierda', desc: 'De espaldas, cuerpo inclinado hacia SU izquierda (= izquierda de la pantalla).', perspective: 'Tercera persona, detrás', anim: 'Estático + desplazamiento por código', screens: [S.feint, S.final], ...BODY },
  { key: 'back_feint_right', kind: 'body', view: 'back', arrow: 'R', label: 'De espaldas · amago a SU derecha', desc: 'De espaldas, cuerpo inclinado hacia SU derecha (= derecha de la pantalla).', perspective: 'Tercera persona, detrás', anim: 'Estático + desplazamiento por código', screens: [S.feint, S.final], ...BODY },
  { key: 'back_switch', kind: 'body', view: 'back', arrow: 'S', label: 'De espaldas · cambio brusco', desc: 'De espaldas, giro de cadera violento con estela. Se muestra cuando el propio personaje CAMBIA.', perspective: 'Tercera persona, detrás', anim: 'Estático + sacudida por código', screens: [S.resolution], ...BODY },
  { key: 'front_neutral', kind: 'body', view: 'front', label: 'De frente · neutro', desc: 'Personaje de frente a la cámara, mirada desafiante. Se usa cuando es el RIVAL.', perspective: 'Tercera persona, de frente (al fondo de la calle)', anim: 'Estático (balanceo por código)', screens: [S.objective, S.feint, S.tutorial], ...BODY },
  { key: 'front_walk', kind: 'body', view: 'front', label: 'De frente · caminando', desc: 'De frente, caminando hacia la cámara.', perspective: 'Tercera persona, de frente', anim: 'Estático o 2 fotogramas alternos', screens: [S.feint], ...BODY },
  { key: 'front_feint_left', kind: 'body', view: 'front', arrow: 'R', label: 'De frente · amago a SU izquierda', desc: 'De frente, inclinado hacia SU izquierda. ¡En pantalla se ve hacia la DERECHA! No reflejar el dibujo de espaldas.', perspective: 'Tercera persona, de frente', anim: 'Estático + desplazamiento por código', screens: [S.feint, S.final], ...BODY },
  { key: 'front_feint_right', kind: 'body', view: 'front', arrow: 'L', label: 'De frente · amago a SU derecha', desc: 'De frente, inclinado hacia SU derecha. En pantalla se ve hacia la IZQUIERDA.', perspective: 'Tercera persona, de frente', anim: 'Estático + desplazamiento por código', screens: [S.feint, S.final], ...BODY },
  { key: 'front_switch', kind: 'body', view: 'front', arrow: 'S', label: 'De frente · cambio brusco', desc: 'De frente, cambio de dirección violento. Se muestra cuando el rival CAMBIA.', perspective: 'Tercera persona, de frente', anim: 'Estático + sacudida por código', screens: [S.resolution], ...BODY },
  { key: 'closeup', kind: 'close', view: 'front', label: 'Primer plano', desc: 'Primer plano del rostro, expresión intensa. Fondo transparente.', perspective: 'Primer plano frontal', anim: 'Estático (zoom por código)', screens: [S.declaration, S.objective], ...CLOSE },
  { key: 'eyes', kind: 'eyes', view: 'front', label: 'Primerísimo plano de ojos', desc: 'Solo la franja de los ojos, mirada asesina, brillos de anime.', perspective: 'Primerísimo plano', anim: 'Estático (zoom/sacudida por código)', screens: [S.objective, S.final], ...EYES },
  { key: 'surprise', kind: 'close', view: 'front', label: 'Expresión de sorpresa', desc: 'Primer plano con sorpresa exagerada (gotas de sudor, pupilas pequeñas).', perspective: 'Primer plano frontal', anim: 'Estático', screens: [S.resolution], ...CLOSE },
  { key: 'victory', kind: 'pose', view: 'front', label: 'Pose de victoria', desc: 'Pose épica de victoria, cuerpo entero, de frente, estilo JoJo.', perspective: 'Ilustración especial, plano entero', anim: 'Estático (entrada con zoom)', screens: [S.duel], ...POSE },
  { key: 'defeat', kind: 'pose', view: 'front', label: 'Pose de derrota', desc: 'Pose de derrota exagerada (de rodillas, puño en el suelo).', perspective: 'Ilustración especial, plano entero', anim: 'Estático', screens: [S.duel], ...POSE },
  { key: 'top', kind: 'top', view: 'top', label: 'Vista cenital', desc: 'Personaje visto desde arriba (cabeza y hombros). La parte superior del lienzo es "hacia delante".', perspective: 'Cenital', anim: 'Estático (rotación/desplazamiento por código)', screens: [S.resolution], ...TOP },
];

const BG = { w: 1920, h: 1920, ratio: '1:1 (zona segura central 1080×1080)', anchor: 'Centro', transparent: false };
const BACKGROUNDS = [
  { key: 'title', label: 'Fondo de portada', desc: 'Calle al atardecer con dos siluetas lejanas enfrentadas. Sin texto.', screens: [S.title, S.menus] },
  { key: 'street_main', label: 'Calle principal (3ª persona)', desc: 'Acera recta en perspectiva vista desde detrás del protagonista, punto de fuga en el centro superior. Dos carriles claros a izquierda y derecha.', screens: [S.feint, S.final] },
  { key: 'street_top', label: 'Calle vista cenital', desc: 'La misma acera vista desde arriba, vertical. Dos carriles verticales.', screens: [S.resolution] },
  { key: 'destiny', label: 'Fondo dramático del destino', desc: 'Fondo negro/rojo con rayos y nubes de tormenta para la presentación del objetivo.', screens: [S.objective] },
  { key: 'tension', label: 'Fondo de tensión', desc: 'Degradado oscuro con líneas de concentración manga.', screens: [S.declaration, S.final] },
  { key: 'speed', label: 'Fondo de velocidad', desc: 'Fondo abstracto con líneas de velocidad horizontales.', screens: [S.final] },
  { key: 'impact', label: 'Fondo de impacto', desc: 'Explosión blanca/amarilla de manga para el choque.', screens: [S.resolution] },
  { key: 'victory', label: 'Fondo de victoria', desc: 'Rayos de sol dorados, cielo épico.', screens: [S.duel] },
  { key: 'defeat', label: 'Fondo de derrota', desc: 'Lluvia gris, tonos fríos y desaturados.', screens: [S.duel] },
];

const EFFECTS = [
  { key: 'speedlines', label: 'Líneas de velocidad', desc: 'Líneas radiales de concentración, centro vacío. Transparente.', w: 1920, h: 1920, ratio: '1:1', anchor: 'Centro', screens: [S.final, S.objective] },
  { key: 'flash', label: 'Destello', desc: 'Destello estelar blanco (brillo de ojos/espada).', w: 1024, h: 1024, ratio: '1:1', anchor: 'Centro', screens: [S.declaration, S.final, S.resolution] },
  { key: 'motion', label: 'Estela de movimiento', desc: 'Estela horizontal de desplazamiento lateral. Se dibuja hacia la DERECHA; el código la refleja para la izquierda (es un efecto, no un personaje).', w: 800, h: 300, ratio: '8:3', anchor: 'Centro derecho', screens: [S.feint, S.resolution] },
  { key: 'impact', label: 'Choque', desc: 'Estallido de impacto con estrellas y fragmentos.', w: 1024, h: 1024, ratio: '1:1', anchor: 'Centro', screens: [S.resolution] },
  { key: 'dodge', label: 'Esquiva', desc: 'Dos estelas paralelas que se cruzan sin tocarse.', w: 1024, h: 512, ratio: '2:1', anchor: 'Centro', screens: [S.resolution] },
  { key: 'particles', label: 'Partículas', desc: 'Polvo/chispas sueltas (hoja de sprites o imagen única).', w: 512, h: 512, ratio: '1:1', anchor: 'Centro', screens: [S.resolution, S.duel] },
  { key: 'shake', notUsed: true, label: 'Sacudida (guía)', desc: 'La sacudida se hace por CÓDIGO (CSS). Este archivo es solo una guía visual opcional de intensidad; no es obligatorio.', w: 512, h: 512, ratio: '1:1', anchor: 'Centro', screens: [S.final, S.resolution], optional: true },
  { key: 'sfx_don', label: 'Onomatopeya ドン (DON)', desc: 'Letras japonesas ドン, rotundas. Revelación/impacto. Texto japonés como dibujo: no se traduce.', w: 800, h: 400, ratio: '2:1', anchor: 'Centro', screens: [S.declaration, S.resolution] },
  { key: 'sfx_gogogo', label: 'Onomatopeya ゴゴゴ (GOGOGO)', desc: 'Letras ゴゴゴ temblorosas de amenaza.', w: 800, h: 400, ratio: '2:1', anchor: 'Centro', screens: [S.objective, S.final] },
  { key: 'sfx_zuba', label: 'Onomatopeya ズバッ (ZUBA)', desc: 'Letras ズバッ afiladas de movimiento rápido/esquiva.', w: 800, h: 400, ratio: '2:1', anchor: 'Centro', screens: [S.resolution] },
  { key: 'sfx_dododo', label: 'Onomatopeya ドドド (DODODO)', desc: 'Letras ドドド de tensión creciente.', w: 800, h: 400, ratio: '2:1', anchor: 'Centro', screens: [S.feint] },
  { key: 'manga_transition', label: 'Transición de viñetas manga', desc: 'Marcos de viñeta diagonales en blanco y negro para las transiciones entre fases.', w: 1920, h: 1920, ratio: '1:1', anchor: 'Centro', screens: [S.declaration, S.feint, S.final] },
];

const UI = [
  { key: 'logo', label: 'Logotipo COLLISION', desc: 'Logotipo del juego. ES LA ÚNICA imagen con texto (marca, no traducible).', w: 1200, h: 400, ratio: '3:1', anchor: 'Centro', screens: [S.title] },
  { key: 'icon_left', label: 'Icono flecha izquierda', desc: 'Flecha hacia la izquierda, trazo grueso.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: [S.feint, S.tutorial] },
  { key: 'icon_right', label: 'Icono flecha derecha', desc: 'Flecha hacia la derecha, trazo grueso.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: [S.feint, S.tutorial] },
  { key: 'icon_keep', label: 'Icono MANTENER', desc: 'Flecha recta hacia delante.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: [S.final] },
  { key: 'icon_switch', label: 'Icono CAMBIAR', desc: 'Flecha en zigzag.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: [S.final] },
  { key: 'icon_sound_on', label: 'Icono sonido activado', desc: 'Altavoz con ondas.', w: 128, h: 128, ratio: '1:1', anchor: 'Centro', screens: ['Todas'] },
  { key: 'icon_sound_off', label: 'Icono sonido silenciado', desc: 'Altavoz tachado.', w: 128, h: 128, ratio: '1:1', anchor: 'Centro', screens: ['Todas'] },
  { key: 'icon_settings', label: 'Icono ajustes', desc: 'Engranaje.', w: 128, h: 128, ratio: '1:1', anchor: 'Centro', screens: [S.title] },
  { key: 'icon_bot', label: 'Icono contra máquina', desc: 'Silueta de personaje con circuito.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: [S.menus] },
  { key: 'icon_online', label: 'Icono online', desc: 'Dos siluetas enfrentadas con señal.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: [S.menus] },
  { key: 'icon_ranking', notUsed: true, label: 'Icono ranking (futuro)', desc: 'Copa/podio. Se usará con el ranking online.', w: 256, h: 256, ratio: '1:1', anchor: 'Centro', screens: ['Ranking (futuro)'] },
  { key: 'timer_frame', notUsed: true, label: 'Marco del temporizador', desc: 'Anillo/esfera de reloj sin números (los números los pone el código).', w: 512, h: 512, ratio: '1:1', anchor: 'Centro', screens: [S.declaration, S.feint, S.final] },
  { key: 'speech_bubble', notUsed: true, label: 'Bocadillo de declaración', desc: 'Bocadillo manga vacío, estirable (9-slice: márgenes de 80 px).', w: 800, h: 300, ratio: '8:3', anchor: 'Centro', screens: [S.declaration] },
  { key: 'panel_frame', notUsed: true, label: 'Marco de viñeta/panel', desc: 'Marco de viñeta manga vacío para paneles de interfaz (9-slice: márgenes de 48 px).', w: 800, h: 600, ratio: '4:3', anchor: 'Centro', screens: ['Todas'] },
  { key: 'mission_badge', label: 'Sello de misión', desc: 'Sello/emblema dramático sin texto, detrás de "TU MISIÓN".', w: 800, h: 800, ratio: '1:1', anchor: 'Centro', screens: [S.objective] },
];

export function buildAssetList() {
  const list = [];
  for (const [c, info] of Object.entries(CHARACTERS)) {
    for (const d of PER_CHARACTER) {
      list.push({
        id: `char.${c}.${d.key}`,
        group: 'characters',
        path: `characters/${c}/${d.key}`,
        character: info.name,
        characterKey: c,
        color: info.color,
        dark: info.dark,
        kind: d.kind,
        view: d.view,
        arrow: d.arrow ?? null,
        label: `${info.name} · ${d.label}`,
        description: d.desc,
        perspective: d.perspective,
        width: d.w,
        height: d.h,
        ratio: d.ratio,
        anchor: d.anchor,
        transparent: true,
        animation: d.anim,
        screens: d.screens,
        format: 'PNG o WebP con transparencia (WebP recomendado)',
      });
    }
  }
  for (const b of BACKGROUNDS) {
    list.push({ id: `bg.${b.key}`, group: 'backgrounds', path: `backgrounds/${b.key}`, character: '—', kind: 'bg', label: b.label, description: b.desc, perspective: b.key === 'street_top' ? 'Cenital' : b.key === 'street_main' ? 'Tercera persona, detrás y elevada' : 'Plano de fondo', width: BG.w, height: BG.h, ratio: BG.ratio, anchor: BG.anchor, transparent: false, animation: 'Estático (paneo/zoom por código)', screens: b.screens, format: 'WebP o JPG (sin transparencia)' });
  }
  for (const e of EFFECTS) {
    list.push({ id: `fx.${e.key}`, group: 'effects', path: `effects/${e.key}`, character: '—', kind: 'fx', label: e.label, description: e.desc, perspective: 'Capa superpuesta', width: e.w, height: e.h, ratio: e.ratio, anchor: e.anchor, transparent: true, animation: 'Capa animada por código (opacidad, escala, rotación)', screens: e.notUsed ? ['PREPARADO: aún no se muestra en el prototipo', ...e.screens] : e.screens, format: 'PNG o WebP con transparencia', optional: !!e.optional });
  }
  for (const u of UI) {
    list.push({ id: `ui.${u.key}`, group: 'ui', path: `ui/${u.key}`, character: '—', kind: 'ui', label: u.label, description: u.desc, perspective: 'Interfaz', width: u.w, height: u.h, ratio: u.ratio, anchor: u.anchor, transparent: true, animation: 'Estático', screens: u.notUsed ? ['PREPARADO: aún no se muestra en el prototipo', ...u.screens] : u.screens, format: u.key.startsWith('icon') ? 'SVG o PNG con transparencia' : 'PNG o WebP con transparencia' });
  }
  return list;
}
