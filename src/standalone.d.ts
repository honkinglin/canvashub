/** `import code from './render.ts?standalone'` → readable IIFE source string (see plugins/standalone-effect.ts). */
declare module '*?standalone' {
  const code: string;
  export default code;
}
