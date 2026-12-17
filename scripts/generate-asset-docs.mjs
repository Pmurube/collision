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

## Reglas generales de producción

- **Sin texto traducible dentro de las imágenes.** Únicas excepciones: el logotipo (marca) y las onomatopeyas japonesas (son dibujo).
- **Personajes y efectos con transparencia** (canal alfa). Fondos sin transparencia.
- **Respeta las dimensiones y la proporción**: el código escala por altura.
- **Punto de anclaje** de los cuerpos enteros: **los pies (centro inferior)**. Deja el personaje apoyado en el borde inferior del lienzo.
- **Direcciones relativas — MUY IMPORTANTE**: \`*_feint_left\` significa "hacia la izquierda DEL PERSONAJE".
  - De espaldas (\`back_*\`): su izquierda = izquierda de la pantalla.
  - De frente (\`front_*\`): su izquierda = **derecha** de la pantalla.
  - **No reflejes** una imagen de espaldas para obtener la de frente: son dibujos distintos.
- **Fondos 1920×1920**: se recortan según la pantalla. Lo importante, dentro de la **zona segura central de 1080×1080**. En escritorio la zona de animación es más estrecha (la columna derecha la ocupan los paneles), así que el recorte lateral es mayor.
- **Logotipo**: también aparece muy pequeño (≈24 px de alto, 20 px en móviles estrechos) como botón arriba a la izquierda.
- Peso orientativo: personajes < 300 KB, fondos < 600 KB (WebP calidad 80–85).

## Personajes del prototipo

| Clave | Nombre | Color de referencia | Papel |
|---|---|---|---|
${Object.entries(CHARACTERS).map(([k, c]) => `| \`${k}\` | ${c.name} | ${c.color} | ${c.role} |`).join('\n')}

Cada personaje necesita **las mismas 16 piezas**.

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

| Elemento | Cómo se hace | ¿Necesita asset? |
|---|---|---|
| Sacudidas, destellos blancos, zooms, entradas | CSS (\`fx-*\`, \`anim-*\`) | No |
| Desplazamiento lateral de personajes | CSS + \`src/animation/camera.ts\` | No |
| Marcador, estado, "Esta ronda", panel de acción, ventana de salir | HTML + CSS | No |
| Subtítulos de las frases | HTML (zona de animación) | No |

## Checklist de entrega por archivo

- [ ] Nombre exacto y misma carpeta que el placeholder.
- [ ] Dimensiones y proporción indicadas.
- [ ] Transparencia cuando corresponda.
- [ ] Personaje apoyado en el borde inferior.
- [ ] Sin texto traducible.
- [ ] Revisado en móvil vertical y en escritorio.
`;

fs.writeFileSync(path.join(root, 'ASSETS_NECESARIOS.md'), md);
console.log(`✔ ASSETS_NECESARIOS.md generado (${list.length} recursos).`);
