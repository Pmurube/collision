/**
 * Genera AUDIO_NECESARIO.md a partir de src/audio/catalog.ts, src/content/phrases.ts y las traducciones.
 * Uso: npm run docs:audio   (requiere Node 22.6+)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MUSIC, SFX, AUDIO_EXTENSIONS } from '../src/audio/catalog.ts';
import { PHRASES } from '../src/content/phrases.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const loc = (l: string) => JSON.parse(fs.readFileSync(path.join(root, 'src/i18n/locales', `${l}.json`), 'utf8')).phrases;
const es = loc('es');
const en = loc('en');

const MOMENT: Record<string, string> = {
  intro: 'Fase 0 de la ronda 1: el RIVAL se presenta',
  objective_collide: 'Fase 0: el PROPIO personaje, si su misión es CHOCAR (desde la ronda 2)',
  objective_avoid: 'Fase 0: el PROPIO personaje, si su misión es NO CHOCAR (desde la ronda 2)',
  declaration: 'Fase 1, revelación: primero el rival dice su declaración, después el propio',
  feint: 'Fase 2, tras revelar los amagos: el RIVAL',
  final: 'Fase 3, al empezar el último segundo: el RIVAL (frase solo narrativa)',
  switch: 'Fase 4, movimientos: el personaje que ha CAMBIADO (prioridad: rival)',
  keep: 'Fase 4, movimientos: el RIVAL, si ninguno ha cambiado',
  collision: 'Fase 4, tras «¡COLISIÓN!»: el PROPIO personaje',
  dodge: 'Fase 4, tras «¡ESQUIVA PERFECTA!»: el PROPIO personaje',
  victory: 'Resultado del duelo: el PROPIO personaje si gana',
  defeat: 'Resultado del duelo: el PROPIO personaje si pierde por puntos',
  timeout: 'Resultado del duelo: el PROPIO personaje si pierde por inactividad o por abandono',
};

const md = `# AUDIO_NECESARIO — Música, efectos y voces de COLLISION

> Generado desde \`src/audio/catalog.ts\` y \`src/content/phrases.ts\` (\`npm run docs:audio\`).
> **Estado actual: no hay ningún archivo de audio.** El sistema está preparado y el juego funciona en silencio hasta que se añadan.

## Cómo añadir un audio (sin tocar código)

1. Exporta el archivo con el **identificador exacto** como nombre: p. ej. \`sfx_collision.mp3\`.
2. Súbelo a la carpeta indicada dentro de \`public/assets/\`.
3. Formatos aceptados (por orden de preferencia): ${AUDIO_EXTENSIONS.map((e) => '`.' + e + '`').join(', ')}. Recomendado: **.mp3** (máxima compatibilidad) o .ogg.
4. Si un archivo **no existe**, el juego sigue funcionando en silencio y **sin errores** (solo intenta reproducir los archivos que encuentra).
5. Con \`npm run dev\` en marcha, al añadir o borrar un archivo la página se recarga sola.

Recomendaciones técnicas: 44,1 kHz, estéreo para música y mono para voces/efectos, normalizado a −14 LUFS (música) y −16 LUFS (voces), picos por debajo de −1 dBFS. Efectos sin silencio al principio.

Controles disponibles en el juego: volumen general, música, efectos y voces (0–100), botón de silencio global (siempre visible arriba a la derecha) y preferencia guardada en el navegador.

Nota: los navegadores no permiten reproducir sonido hasta que el jugador toca la pantalla por primera vez. La música del menú empezará tras el primer toque.

## Música

| Identificador | Archivo | Momento de reproducción | Duración recomendada | Bucle |
|---|---|---|---|---|
${Object.entries(MUSIC).map(([id, m]) => `| \`${id}\` | \`public/assets/${m.file}.mp3\` | ${m.moment} | ${m.duration} | ${m.loop ? 'Sí' : 'No'} |`).join('\n')}

## Efectos de sonido

| Identificador | Archivo | Momento de reproducción | Duración recomendada |
|---|---|---|---|
${Object.entries(SFX).map(([id, s]) => `| \`${id}\` | \`public/assets/${s.file}.mp3\` | ${s.moment} | ${s.duration} |`).join('\n')}

## Voces

- **Los personajes hablan SIEMPRE en japonés**, sea cual sea el idioma de la interfaz.
- Los **subtítulos** aparecen en el idioma elegido (ES/EN/JA) y salen de \`src/i18n/locales/*.json\` → \`phrases.<id>\`.
- **Cada personaje graba todas las frases** (en online cualquiera puede ser el propio o el rival).
- Ruta: \`public/assets/audio/voice/<personaje>/<identificador>.mp3\` → personajes del prototipo: \`red\` y \`blue\`.
- Total: **${PHRASES.length} frases × 2 personajes = ${PHRASES.length * 2} archivos**.
- Tono: anime shōnen, extremadamente serio y épico (el humor está en el contraste con la situación trivial).

| # | Identificador | Contexto | Guion japonés (voz) | Subtítulo ES | Subtítulo EN | Duración aprox. | Momento de reproducción | Archivos |
|---|---|---|---|---|---|---|---|---|
${PHRASES.map((p, i) => `| ${i + 1} | \`${p.id}\` | ${p.context} | ${p.ja} | ${es[p.id]} | ${en[p.id]} | ${p.seconds} s | ${MOMENT[p.context]} | \`voice/red/${p.id}.mp3\`, \`voice/blue/${p.id}.mp3\` |`).join('\n')}

## Notas

- Las frases se eligen al azar **dentro de su contexto** y nunca contradicen lo ocurrido (las de choque solo suenan si hay choque, las de cambio solo si ese personaje cambió, etc.).
- Las frases de la fase 3 («¡He previsto todos tus movimientos!»…) son solo narrativas: no revelan ninguna decisión.
- Para añadir frases: crea la entrada en \`src/content/phrases.ts\` y su subtítulo en los tres archivos de idioma (un test comprueba que no falte ninguno).
`;

fs.writeFileSync(path.join(root, 'AUDIO_NECESARIO.md'), md);
console.log(`✔ AUDIO_NECESARIO.md generado (${PHRASES.length} frases).`);
