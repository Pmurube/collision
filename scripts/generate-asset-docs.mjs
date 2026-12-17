/**
 * Genera ASSETS_NECESARIOS.md a partir de scripts/asset-definitions.mjs
 * Uso: npm run docs:assets
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAssetList, CHARACTERS } from './asset-definitions.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const list = buildAssetList();
const GROUP_TITLES = { characters: 'Personajes', backgrounds: 'Escenarios (fondos)', effects: 'Efectos', ui: 'Interfaz' };

let md = `# ASSETS_NECESARIOS — Lista de producción gráfica de COLLISION

> Documento generado automáticamente desde \`scripts/asset-definitions.mjs\` (\`npm run docs:assets\`).
> Total: **${list.length} recursos** (${list.filter((a) => a.group === 'characters').length} de personajes, ${list.filter((a) => a.group === 'backgrounds').length} fondos, ${list.filter((a) => a.group === 'effects').length} efectos, ${list.filter((a) => a.group === 'ui').length} de interfaz).

## Cómo sustituir un placeholder (sin tocar código)

1. Busca el recurso en esta lista. La columna **Archivo** indica la ruta dentro de \`public/assets/\`.
2. Exporta la ilustración con **ese mismo nombre** y extensión \`.webp\` (recomendado), \`.png\` o \`.jpg\`.
3. Súbela a la misma carpeta que el \`.svg\` (no hace falta borrar el \`.svg\`).
4. El juego usa automáticamente la versión definitiva con esta prioridad: **.webp > .png > .jpg > .svg**.

Ejemplo: \`public/assets/characters/red/back_neutral.svg\` → sube \`public/assets/characters/red/back_neutral.webp\`.

## Reglas generales de producción

- **Sin texto traducible dentro de las imágenes.** Todos los textos (misiones, declaraciones, resultados…) los pone el juego en ES/EN/JA. Únicas excepciones: el logotipo (marca) y las onomatopeyas japonesas (son dibujo).
- **Personajes y efectos con transparencia** (canal alfa). Fondos sin transparencia.
- **Respeta las dimensiones y la proporción**: el código escala por altura; si cambias la proporción, el personaje se verá más ancho o más estrecho.
- **Punto de anclaje**: es el punto que el código coloca en la posición del personaje. En los cuerpos enteros son **los pies (centro inferior)**: deja el personaje apoyado en el borde inferior del lienzo, sin margen debajo.
- **Direcciones relativas — MUY IMPORTANTE**: \`*_feint_left\` significa "hacia la izquierda DEL PERSONAJE".
  - De espaldas (\`back_*\`): su izquierda = izquierda de la pantalla.
  - De frente (\`front_*\`): su izquierda = **derecha** de la pantalla.
  - **No reflejes** una imagen de espaldas para obtener la de frente: son dibujos distintos.
- **Fondos 1920×1920**: se recortan para ocupar la escena en vertical (móvil) y en horizontal (escritorio). Mantén lo importante dentro de la **zona segura central de 1080×1080**.
- **Logotipo**: además de la portada, aparece muy pequeño (≈26 px de alto, 20 px en móviles estrechos) como botón arriba a la izquierda. Comprueba que se lee a ese tamaño.
- Peso orientativo: personajes < 300 KB, fondos < 600 KB (WebP calidad 80–85).
- Animación: el prototipo usa "manga animado" (desplazamientos, zooms, sacudidas por código). Todas las piezas son **estáticas** salvo que se indique lo contrario.

## Personajes del prototipo

| Clave | Nombre | Color de referencia | Papel |
|---|---|---|---|
${Object.entries(CHARACTERS).map(([k, c]) => `| \`${k}\` | ${c.name} | ${c.color} | ${c.role} |`).join('\n')}

Cada personaje necesita **las mismas 16 piezas** (los dos deben poder aparecer de espaldas y de frente cuando exista el modo online).

`;

for (const group of ['characters', 'backgrounds', 'effects', 'ui']) {
  md += `\n## ${GROUP_TITLES[group]}\n\n`;
  md += '| # | Nombre | Archivo (`public/assets/…`) | Descripción | Personaje | Perspectiva | Dimensiones | Proporción | Transparencia | Punto de anclaje | Estático / animado | Pantallas | Placeholder que sustituye | Formato |\n';
  md += '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n';
  list.filter((a) => a.group === group).forEach((a, i) => {
    md += `| ${i + 1} | ${a.label}${a.optional ? ' *(opcional)*' : ''} | \`${a.path}.webp\` | ${a.description} | ${a.character} | ${a.perspective} | ${a.width}×${a.height} px | ${a.ratio} | ${a.transparent ? 'Sí' : 'No'} | ${a.anchor} | ${a.animation} | ${a.screens.join('; ')} | \`${a.path}.svg\` | ${a.format} |\n`;
  });
}

md += `
## Recursos que NO son imágenes (los hace el código)

| Efecto | Cómo se hace | ¿Necesita asset? |
|---|---|---|
| Sacudidas de cámara/personaje | CSS (\`fx-shake\`, \`fx-shake-soft\`) | No (\`effects/shake\` es solo guía opcional) |
| Destello blanco al confirmar la decisión final | CSS (\`flash-white\`) | No |
| Zooms, entradas y "slam" de textos | CSS (\`anim-*\`) | No |
| Desplazamiento lateral de personajes | CSS (transición de posición calculada por \`src/animation/camera.ts\`) | No |
| Franja de misión, historial, ventana de abandono | HTML + CSS | No |
| Números de cuenta atrás y textos | HTML traducible | No: **nunca** dentro de la imagen |

## Checklist de entrega por archivo

- [ ] Nombre exacto (minúsculas, guiones bajos) y misma carpeta que el placeholder.
- [ ] Dimensiones y proporción indicadas.
- [ ] Transparencia cuando corresponda.
- [ ] Personaje apoyado en el borde inferior (anclaje en los pies).
- [ ] Sin texto traducible.
- [ ] Revisado en el juego en móvil vertical y en escritorio.
`;

fs.writeFileSync(path.join(root, 'ASSETS_NECESARIOS.md'), md);
console.log(`✔ ASSETS_NECESARIOS.md generado (${list.length} recursos).`);
