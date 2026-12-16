/**
 * Genera los placeholders SVG y src/assets/asset-manifest.json
 * Uso: npm run placeholders
 * No sobrescribe nada que no sea .svg: tus .png/.webp definitivos están a salvo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAssetList } from './asset-definitions.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public', 'assets');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function labelBlock(a, w, h, dark = false) {
  const longest = Math.max(a.label.length, a.id.length * 0.85);
  const size = Math.max(12, Math.round(Math.min(Math.min(w, h) / 18, (w * 0.92) / (longest * 0.56))));
  const fill = dark ? '#ffffff' : '#111111';
  const bg = dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.8)';
  const lines = [a.label, `${a.id}`, `${a.width}×${a.height} · ${a.ratio}`];
  const bh = size * 1.35 * lines.length + size * 0.8;
  const y0 = h - bh - size * 0.4;
  return `<rect x="${size * 0.4}" y="${y0}" width="${w - size * 0.8}" height="${bh}" rx="${size * 0.4}" fill="${bg}"/>` +
    lines.map((l, i) => `<text x="${w / 2}" y="${y0 + size * 1.3 * (i + 1)}" font-family="Arial, sans-serif" font-size="${i === 0 ? size : size * 0.8}" font-weight="${i === 0 ? 700 : 400}" text-anchor="middle" fill="${fill}">${esc(l)}</text>`).join('');
}

function arrow(kind, cx, cy, s, color) {
  if (kind === 'S') {
    return `<path d="M${cx - s} ${cy + s * 0.5} L${cx - s * 0.2} ${cy - s * 0.4} L${cx + s * 0.2} ${cy + s * 0.4} L${cx + s} ${cy - s * 0.5}" stroke="${color}" stroke-width="${s * 0.18}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  const dir = kind === 'L' ? -1 : 1;
  const tip = cx + dir * s;
  return `<line x1="${cx - dir * s}" y1="${cy}" x2="${tip - dir * s * 0.3}" y2="${cy}" stroke="${color}" stroke-width="${s * 0.22}" stroke-linecap="round"/>` +
    `<polygon points="${tip},${cy} ${tip - dir * s * 0.5},${cy - s * 0.4} ${tip - dir * s * 0.5},${cy + s * 0.4}" fill="${color}"/>`;
}

function body(a) {
  const { width: w, height: h, color, dark, view } = a;
  const cx = w / 2;
  const headR = w * 0.16;
  const headY = h * 0.2;
  const lean = a.arrow === 'L' ? -w * 0.08 : a.arrow === 'R' ? w * 0.08 : 0;
  const face = view === 'front'
    ? `<ellipse cx="${cx - headR * 0.38 + lean}" cy="${headY}" rx="${headR * 0.16}" ry="${headR * 0.22}" fill="#fff"/><ellipse cx="${cx + headR * 0.38 + lean}" cy="${headY}" rx="${headR * 0.16}" ry="${headR * 0.22}" fill="#fff"/><path d="M${cx - headR * 0.6 + lean} ${headY - headR * 0.35} L${cx - headR * 0.15 + lean} ${headY - headR * 0.2} M${cx + headR * 0.6 + lean} ${headY - headR * 0.35} L${cx + headR * 0.15 + lean} ${headY - headR * 0.2}" stroke="#000" stroke-width="${headR * 0.1}"/>`
    : `<path d="M${cx - headR + lean} ${headY} A${headR} ${headR} 0 0 1 ${cx + headR + lean} ${headY} L${cx + headR * 0.8 + lean} ${headY + headR * 0.5} L${cx - headR * 0.8 + lean} ${headY + headR * 0.5} Z" fill="${dark}"/>`;
  const tag = view === 'front' ? 'DE FRENTE' : 'DE ESPALDAS';
  const ar = a.arrow ? arrow(a.arrow, cx, h * 0.62, w * 0.28, '#ffd60a') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect x="4" y="4" width="${w - 8}" height="${h - 8}" fill="none" stroke="${color}" stroke-width="6" stroke-dasharray="24 14" rx="20"/>
<ellipse cx="${cx}" cy="${h * 0.965}" rx="${w * 0.28}" ry="${h * 0.02}" fill="rgba(0,0,0,0.35)"/>
<path d="M${cx - w * 0.22 + lean * 0.6} ${h * 0.33} Q${cx + lean} ${h * 0.27} ${cx + w * 0.22 + lean * 0.6} ${h * 0.33} L${cx + w * 0.17} ${h * 0.68} L${cx + w * 0.14} ${h * 0.96} L${cx + w * 0.03} ${h * 0.96} L${cx} ${h * 0.72} L${cx - w * 0.03} ${h * 0.96} L${cx - w * 0.14} ${h * 0.96} L${cx - w * 0.17} ${h * 0.68} Z" fill="${color}" stroke="#000" stroke-width="6"/>
<circle cx="${cx + lean}" cy="${headY}" r="${headR}" fill="${color}" stroke="#000" stroke-width="6"/>
${face}
<text x="${cx}" y="${h * 0.05 + 30}" font-family="Arial, sans-serif" font-size="${w * 0.06}" font-weight="900" text-anchor="middle" fill="${color}">${tag}</text>
${ar}
${labelBlock(a, w, h * 0.995)}
</svg>`;
}

function closeup(a) {
  const { width: w, height: h, color, dark } = a;
  const surprised = a.id.endsWith('surprise');
  const eyeR = surprised ? h * 0.1 : h * 0.07;
  const pupil = surprised ? eyeR * 0.25 : eyeR * 0.55;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect x="4" y="4" width="${w - 8}" height="${h - 8}" fill="none" stroke="${color}" stroke-width="6" stroke-dasharray="24 14" rx="20"/>
<ellipse cx="${w / 2}" cy="${h * 0.62}" rx="${w * 0.26}" ry="${h * 0.48}" fill="${color}" stroke="#000" stroke-width="8"/>
<path d="M${w * 0.24} ${h * 0.35} Q${w / 2} ${h * -0.05} ${w * 0.76} ${h * 0.35} L${w * 0.7} ${h * 0.25} L${w * 0.6} ${h * 0.32} L${w / 2} ${h * 0.2} L${w * 0.4} ${h * 0.32} L${w * 0.3} ${h * 0.25} Z" fill="${dark}"/>
<ellipse cx="${w * 0.41}" cy="${h * 0.48}" rx="${eyeR * 1.4}" ry="${eyeR}" fill="#fff" stroke="#000" stroke-width="5"/><circle cx="${w * 0.41}" cy="${h * 0.48}" r="${pupil}" fill="#000"/>
<ellipse cx="${w * 0.59}" cy="${h * 0.48}" rx="${eyeR * 1.4}" ry="${eyeR}" fill="#fff" stroke="#000" stroke-width="5"/><circle cx="${w * 0.59}" cy="${h * 0.48}" r="${pupil}" fill="#000"/>
${surprised ? `<ellipse cx="${w / 2}" cy="${h * 0.72}" rx="${w * 0.04}" ry="${h * 0.07}" fill="#000"/><path d="M${w * 0.73} ${h * 0.3} q20 40 0 60 q-20 -20 0 -60" fill="#9ad0ff" stroke="#000" stroke-width="3"/>` : `<path d="M${w * 0.33} ${h * 0.36} L${w * 0.46} ${h * 0.41} M${w * 0.67} ${h * 0.36} L${w * 0.54} ${h * 0.41}" stroke="#000" stroke-width="12" stroke-linecap="round"/><path d="M${w * 0.44} ${h * 0.74} L${w * 0.56} ${h * 0.73}" stroke="#000" stroke-width="8"/>`}
${labelBlock(a, w, h)}
</svg>`;
}

function eyes(a) {
  const { width: w, height: h, color } = a;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="${w}" height="${h}" fill="${color}"/>
<rect x="6" y="6" width="${w - 12}" height="${h - 12}" fill="none" stroke="#000" stroke-width="8"/>
<path d="M${w * 0.12} ${h * 0.5} Q${w * 0.3} ${h * 0.15} ${w * 0.46} ${h * 0.5} Q${w * 0.3} ${h * 0.7} ${w * 0.12} ${h * 0.5} Z" fill="#fff" stroke="#000" stroke-width="8"/>
<path d="M${w * 0.54} ${h * 0.5} Q${w * 0.7} ${h * 0.15} ${w * 0.88} ${h * 0.5} Q${w * 0.7} ${h * 0.7} ${w * 0.54} ${h * 0.5} Z" fill="#fff" stroke="#000" stroke-width="8"/>
<circle cx="${w * 0.3}" cy="${h * 0.47}" r="${h * 0.13}" fill="#000"/><circle cx="${w * 0.7}" cy="${h * 0.47}" r="${h * 0.13}" fill="#000"/>
<circle cx="${w * 0.32}" cy="${h * 0.42}" r="${h * 0.04}" fill="#fff"/><circle cx="${w * 0.72}" cy="${h * 0.42}" r="${h * 0.04}" fill="#fff"/>
<path d="M${w * 0.1} ${h * 0.3} L${w * 0.45} ${h * 0.38} M${w * 0.9} ${h * 0.3} L${w * 0.55} ${h * 0.38}" stroke="#000" stroke-width="22" stroke-linecap="round"/>
${labelBlock(a, w * 0.6, h * 0.98).replace(/<rect /, `<rect transform="translate(${w * 0.2},0)" `).replace(/<text x="/g, `<text transform="translate(${w * 0.2},0)" x="`)}
</svg>`;
}

function pose(a) {
  const { width: w, height: h, color } = a;
  const win = a.id.endsWith('victory');
  const arms = win
    ? `<path d="M${w * 0.32} ${h * 0.36} L${w * 0.15} ${h * 0.08} M${w * 0.68} ${h * 0.36} L${w * 0.85} ${h * 0.08}" stroke="#000" stroke-width="${w * 0.07}" stroke-linecap="round"/><path d="M${w * 0.32} ${h * 0.36} L${w * 0.15} ${h * 0.08} M${w * 0.68} ${h * 0.36} L${w * 0.85} ${h * 0.08}" stroke="${color}" stroke-width="${w * 0.05}" stroke-linecap="round"/>`
    : `<path d="M${w * 0.35} ${h * 0.55} L${w * 0.25} ${h * 0.85} M${w * 0.65} ${h * 0.55} L${w * 0.75} ${h * 0.85}" stroke="#000" stroke-width="${w * 0.07}" stroke-linecap="round"/><path d="M${w * 0.35} ${h * 0.55} L${w * 0.25} ${h * 0.85} M${w * 0.65} ${h * 0.55} L${w * 0.75} ${h * 0.85}" stroke="${color}" stroke-width="${w * 0.05}" stroke-linecap="round"/>`;
  const bodyY = win ? 0 : h * 0.22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect x="4" y="4" width="${w - 8}" height="${h - 8}" fill="none" stroke="${color}" stroke-width="6" stroke-dasharray="24 14" rx="20"/>
${win ? `<g stroke="#ffd60a" stroke-width="10" opacity="0.7">${Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return `<line x1="${w / 2}" y1="${h * 0.3}" x2="${w / 2 + Math.cos(t) * w}" y2="${h * 0.3 + Math.sin(t) * w}"/>`; }).join('')}</g>` : ''}
${arms}
<path d="M${w * 0.3} ${h * 0.34 + bodyY} L${w * 0.7} ${h * 0.34 + bodyY} L${w * 0.64} ${h * 0.72} L${w * 0.36} ${h * 0.72} Z" fill="${color}" stroke="#000" stroke-width="8"/>
<path d="M${w * 0.38} ${h * 0.72} L${w * 0.33} ${h * 0.97} M${w * 0.62} ${h * 0.72} L${w * 0.67} ${h * 0.97}" stroke="#000" stroke-width="${w * 0.08}" stroke-linecap="round"/>
<circle cx="${w / 2}" cy="${h * 0.24 + bodyY}" r="${w * 0.12}" fill="${color}" stroke="#000" stroke-width="8"/>
<text x="${w / 2}" y="${h * 0.08}" font-family="Arial, sans-serif" font-size="${w * 0.07}" font-weight="900" text-anchor="middle" fill="${color}">${win ? 'VICTORIA' : 'DERROTA'}</text>
${labelBlock(a, w, h)}
</svg>`;
}

function topView(a) {
  const { width: w, height: h, color, dark } = a;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<ellipse cx="${w / 2}" cy="${h / 2 + 10}" rx="${w * 0.36}" ry="${h * 0.2}" fill="${color}" stroke="#000" stroke-width="6"/>
<circle cx="${w / 2}" cy="${h / 2}" r="${w * 0.17}" fill="${dark}" stroke="#000" stroke-width="6"/>
<polygon points="${w / 2},${h * 0.06} ${w * 0.4},${h * 0.22} ${w * 0.6},${h * 0.22}" fill="#ffd60a" stroke="#000" stroke-width="4"/>
<text x="${w / 2}" y="${h * 0.9}" font-family="Arial, sans-serif" font-size="${w * 0.07}" font-weight="700" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="1">${esc(a.characterKey === 'red' ? 'ROJO' : 'AZUL')} · CENITAL</text>
</svg>`;
}

const BG_COLORS = {
  title: ['#1b1036', '#e76f51'], street_main: ['#5b6c8f', '#2b2d42'], street_top: ['#3a3f58', '#3a3f58'],
  destiny: ['#000000', '#7a0010'], tension: ['#0d0d0d', '#3a0b45'], speed: ['#10203a', '#0a0a0a'],
  impact: ['#fff3b0', '#ff7b00'], victory: ['#ffd60a', '#ff9f1c'], defeat: ['#4a4e69', '#22223b'],
};

function background(a) {
  const { width: w, height: h } = a;
  const key = a.id.split('.')[1];
  const [c1, c2] = BG_COLORS[key] ?? ['#333', '#111'];
  let extra = '';
  if (key === 'street_main') {
    extra = `<polygon points="${w * 0.46},${h * 0.18} ${w * 0.54},${h * 0.18} ${w * 0.98},${h} ${w * 0.02},${h}" fill="#8d99ae" stroke="#000" stroke-width="6"/>
<line x1="${w / 2}" y1="${h * 0.18}" x2="${w / 2}" y2="${h}" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/>
<text x="${w * 0.25}" y="${h * 0.9}" font-family="Arial" font-size="56" fill="#fff" text-anchor="middle" opacity="0.7">CARRIL IZQUIERDO (pantalla)</text>
<text x="${w * 0.75}" y="${h * 0.9}" font-family="Arial" font-size="56" fill="#fff" text-anchor="middle" opacity="0.7">CARRIL DERECHO (pantalla)</text>`;
  } else if (key === 'street_top') {
    extra = `<rect x="${w * 0.2}" y="0" width="${w * 0.6}" height="${h}" fill="#8d99ae" stroke="#000" stroke-width="6"/>
<line x1="${w / 2}" y1="0" x2="${w / 2}" y2="${h}" stroke="#fff" stroke-width="10" stroke-dasharray="60 40"/>`;
  } else if (['tension', 'speed', 'destiny', 'impact'].includes(key)) {
    extra = `<g stroke="${key === 'impact' ? '#fff' : '#ffffff'}" stroke-opacity="0.25" stroke-width="8">${Array.from({ length: 36 }, (_, i) => { const t = (i / 36) * Math.PI * 2; return `<line x1="${w / 2 + Math.cos(t) * w * 0.15}" y1="${h / 2 + Math.sin(t) * h * 0.15}" x2="${w / 2 + Math.cos(t) * w}" y2="${h / 2 + Math.sin(t) * h}"/>`; }).join('')}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/>
${extra}
<rect x="${(w - 1080) / 2}" y="${(h - 1080) / 2}" width="1080" height="1080" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="4" stroke-dasharray="20 20"/>
<text x="${w / 2}" y="${(h - 1080) / 2 + 50}" font-family="Arial" font-size="36" fill="#fff" fill-opacity="0.6" text-anchor="middle">zona segura 1080×1080</text>
<g transform="translate(${w * 0.2},${h * 0.04})">${labelBlock(a, w * 0.6, h * 0.14, true)}</g>
</svg>`;
}

const ONO = { sfx_don: 'ドン', sfx_gogogo: 'ゴゴゴ', sfx_zuba: 'ズバッ', sfx_dododo: 'ドドド' };

function effect(a) {
  const { width: w, height: h } = a;
  const key = a.id.split('.')[1];
  let art = '';
  if (ONO[key]) {
    art = `<text x="${w / 2}" y="${h * 0.62}" font-family="'Noto Sans JP','Hiragino Sans','Yu Gothic',sans-serif" font-size="${h * 0.55}" font-weight="900" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke" transform="skewX(-12)">${ONO[key]}</text>`;
  } else if (key === 'speedlines') {
    art = `<g stroke="#fff" stroke-width="10" stroke-opacity="0.8">${Array.from({ length: 60 }, (_, i) => { const t = (i / 60) * Math.PI * 2; const r0 = w * (0.3 + ((i * 37) % 10) / 60); return `<line x1="${w / 2 + Math.cos(t) * r0}" y1="${h / 2 + Math.sin(t) * r0}" x2="${w / 2 + Math.cos(t) * w}" y2="${h / 2 + Math.sin(t) * h}"/>`; }).join('')}</g>`;
  } else if (key === 'impact') {
    const pts = Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; const r = i % 2 ? w * 0.22 : w * 0.46; return `${w / 2 + Math.cos(t) * r},${h / 2 + Math.sin(t) * r}`; }).join(' ');
    art = `<polygon points="${pts}" fill="#ffd60a" stroke="#000" stroke-width="10"/><circle cx="${w / 2}" cy="${h / 2}" r="${w * 0.12}" fill="#fff"/>`;
  } else if (key === 'flash') {
    art = `<polygon points="${w / 2},0 ${w * 0.55},${h * 0.45} ${w},${h / 2} ${w * 0.55},${h * 0.55} ${w / 2},${h} ${w * 0.45},${h * 0.55} 0,${h / 2} ${w * 0.45},${h * 0.45}" fill="#fff"/>`;
  } else if (key === 'dodge') {
    art = `<path d="M${w * 0.05} ${h * 0.3} L${w * 0.95} ${h * 0.3}" stroke="#7df9ff" stroke-width="30" stroke-linecap="round"/><path d="M${w * 0.95} ${h * 0.7} L${w * 0.05} ${h * 0.7}" stroke="#ffd60a" stroke-width="30" stroke-linecap="round"/>`;
  } else if (key === 'motion') {
    art = Array.from({ length: 5 }, (_, i) => `<line x1="${w * 0.05 + i * 20}" y1="${h * (0.2 + i * 0.15)}" x2="${w * 0.95}" y2="${h * (0.2 + i * 0.15)}" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-opacity="${0.3 + i * 0.12}"/>`).join('');
  } else if (key === 'particles') {
    art = Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 97) % w}" cy="${(i * 53) % h}" r="${6 + (i % 5) * 3}" fill="#fff" fill-opacity="0.8"/>`).join('');
  } else if (key === 'manga_transition') {
    art = `<polygon points="0,0 ${w * 0.6},0 ${w * 0.4},${h} 0,${h}" fill="#fff" stroke="#000" stroke-width="20"/><polygon points="${w * 0.62},0 ${w},0 ${w},${h} ${w * 0.42},${h}" fill="#111" stroke="#000" stroke-width="20"/>`;
  } else {
    art = `<rect x="${w * 0.2}" y="${h * 0.2}" width="${w * 0.6}" height="${h * 0.6}" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="20 10"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="none" stroke="#ff00ff" stroke-width="4" stroke-dasharray="16 10"/>
${art}
${ONO[key] || ['speedlines', 'manga_transition'].includes(key) ? '' : labelBlock(a, w, h, true)}
</svg>`;
}

const ICONS = {
  icon_left: (w) => arrow('L', w / 2, w / 2, w * 0.32, '#fff'),
  icon_right: (w) => arrow('R', w / 2, w / 2, w * 0.32, '#fff'),
  icon_keep: (w) => `<line x1="${w / 2}" y1="${w * 0.85}" x2="${w / 2}" y2="${w * 0.3}" stroke="#fff" stroke-width="${w * 0.1}" stroke-linecap="round"/><polygon points="${w / 2},${w * 0.1} ${w * 0.3},${w * 0.35} ${w * 0.7},${w * 0.35}" fill="#fff"/>`,
  icon_switch: (w) => arrow('S', w / 2, w / 2, w * 0.32, '#fff'),
  icon_sound_on: (w) => `<polygon points="${w * 0.15},${w * 0.38} ${w * 0.35},${w * 0.38} ${w * 0.55},${w * 0.18} ${w * 0.55},${w * 0.82} ${w * 0.35},${w * 0.62} ${w * 0.15},${w * 0.62}" fill="#fff"/><path d="M${w * 0.65} ${w * 0.35} q${w * 0.1} ${w * 0.15} 0 ${w * 0.3} M${w * 0.75} ${w * 0.25} q${w * 0.18} ${w * 0.25} 0 ${w * 0.5}" stroke="#fff" stroke-width="${w * 0.06}" fill="none"/>`,
  icon_sound_off: (w) => `<polygon points="${w * 0.15},${w * 0.38} ${w * 0.35},${w * 0.38} ${w * 0.55},${w * 0.18} ${w * 0.55},${w * 0.82} ${w * 0.35},${w * 0.62} ${w * 0.15},${w * 0.62}" fill="#fff"/><path d="M${w * 0.65} ${w * 0.35} L${w * 0.9} ${w * 0.65} M${w * 0.9} ${w * 0.35} L${w * 0.65} ${w * 0.65}" stroke="#ff4d4d" stroke-width="${w * 0.08}"/>`,
};

function ui(a) {
  const { width: w, height: h } = a;
  const key = a.id.split('.')[1];
  if (ICONS[key]) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="${w * 0.2}" fill="#222" stroke="#ff00ff" stroke-width="4" stroke-dasharray="10 6"/>${ICONS[key](w)}</svg>`;
  }
  if (key === 'logo') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="none" stroke="#ff00ff" stroke-width="4" stroke-dasharray="16 10"/><text x="${w / 2}" y="${h * 0.66}" font-family="Impact, Arial Black, sans-serif" font-size="${h * 0.5}" text-anchor="middle" fill="#ffd60a" stroke="#000" stroke-width="10" paint-order="stroke" transform="skewX(-10)">COLLISION</text></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="${Math.min(w, h) * 0.1}" fill="#1c1c1c" stroke="#ffffff" stroke-width="10"/>${labelBlock(a, w, h, true)}</svg>`;
}

const RENDER = { body, close: closeup, eyes, pose, top: topView, bg: background, fx: effect, ui };

const list = buildAssetList();
let count = 0;
for (const a of list) {
  const file = path.join(pub, a.path + '.svg');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, RENDER[a.kind](a));
  count++;
}
for (const d of ['audio/music', 'audio/sfx', 'audio/voice/red', 'audio/voice/blue']) {
  fs.mkdirSync(path.join(pub, d), { recursive: true });
}

const manifest = Object.fromEntries(
  list.map((a) => [a.id, { path: a.path, width: a.width, height: a.height, anchor: a.anchor, transparent: a.transparent, label: a.label }]),
);
fs.writeFileSync(path.join(root, 'src', 'assets', 'asset-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`✔ ${count} placeholders SVG generados en public/assets y manifiesto actualizado.`);
