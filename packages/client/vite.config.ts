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
    sourcemap: false
  }
});
