/// <reference types="vite/client" />

declare module 'virtual:asset-files' {
  /** Rutas relativas a /public/assets de todos los archivos existentes. */
  const files: string[];
  export default files;
}
