/**
 * Plugin de Vite: lista los archivos que existen en /public/assets.
 *
 * Permite que el juego:
 *  - use automáticamente la ilustración definitiva (.webp/.png) si existe, y el placeholder .svg si no;
 *  - no intente reproducir audios que no existen (así no aparecen errores 404 en la consola).
 *
 * Si añades archivos mientras `npm run dev` está en marcha, la página se recarga sola.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';

const VIRTUAL_ID = 'virtual:asset-files';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

function listFiles(dir: string, base = dir): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, base));
    else if (!entry.name.startsWith('.') && !entry.name.endsWith('.md')) {
      out.push(path.relative(base, full).split(path.sep).join('/'));
    }
  }
  return out.sort();
}

export function assetFilesPlugin(): Plugin {
  let root = process.cwd();
  const assetsDir = () => path.join(root, 'public', 'assets');
  return {
    name: 'collision-asset-files',
    configResolved(cfg) {
      root = cfg.root;
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return `export default ${JSON.stringify(listFiles(assetsDir()))};`;
    },
    configureServer(server: ViteDevServer) {
      const onChange = (file: string) => {
        if (!file.startsWith(assetsDir())) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', onChange);
      server.watcher.on('unlink', onChange);
    },
  };
}
