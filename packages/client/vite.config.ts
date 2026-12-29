import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/ws': {
        target: 'ws://localhost:4000',
        ws: true
      },
      '/api': {
        target: 'http://localhost:4000'
      }
    }
  },
  build: {
    outDir: 'dist',
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/localPlaytest')) return 'localPlaytest';
          if (id.includes('/packages/shared/') || id.includes('@lutik/shared')) {
            if (
              id.includes('/packages/shared/dist/index.') ||
              id.includes('/packages/shared/src/index.')
            ) {
              return undefined;
            }
            if (id.includes('/world.')) {
              return 'localPlaytest';
            }
            return 'shared';
          }
          if (
            id.includes('/src/ui/modals.ts') ||
            id.includes('/src/ui/modalShared') ||
            id.includes('/src/ui/modalPanels/') ||
            id.includes('/src/ui/worldMap')
          ) {
            return 'modals';
          }
          if (id.includes('/src/renderer')) return 'renderer';
          if (
            id.includes('/src/sprites') ||
            id.includes('/src/itemSprites') ||
            id.includes('/src/mountSprites') ||
            id.includes('/src/petSprites') ||
            id.includes('/src/characterSprites') ||
            id.includes('/src/ui/pixelIcons') ||
            id.includes('/src/ui/menuIcons') ||
            id.includes('/src/scenery')
          ) {
            return 'sprites';
          }
          if (id.includes('/src/music') || id.includes('/src/audio')) return 'audio';
          return undefined;
        }
      }
    }
  }
});
