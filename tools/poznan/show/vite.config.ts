import { defineConfig } from 'vite';
export default defineConfig({ root: 'tools/poznan/show', base: './', publicDir: false, build: { outDir: '../../../city-pictures/poznan/show', emptyOutDir: true, assetsInlineLimit: 0 } });
