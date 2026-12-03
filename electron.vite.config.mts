import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';
import { BROWSER_TARGET, NODE_TARGET } from './vite-config.mjs';

export default defineConfig({
  main: {
    build: {
      target: NODE_TARGET,
      outDir: './out/main',
      lib: {
        entry: 'src/main/index.ts',
        formats: ['cjs'],
      },
      externalizeDeps: {
        // https://electron-vite.org/guide/dependency-handling#customizing
        // pure-ESM modules cannot be externalized, we need to bundle them,
        // until we can use native ESM in Electron main process
        exclude: ['electron-store'],
      },
    },
    resolve: {
      tsconfigPaths: true,
    },
  },
  preload: {
    build: {
      target: NODE_TARGET,
      outDir: './out/preload',
      lib: {
        entry: 'src/preload/index.ts',
        formats: ['cjs'],
      },
      // https://www.electronjs.org/docs/latest/tutorial/sandbox#preload-scripts
      // in sandbox mode, preload scripts run in a separate context,
      // `require` function is a polyfill with limited functionality,
      // we need to bundle all dependencies in preload scripts
      externalizeDeps: false,
    },
    resolve: {
      tsconfigPaths: true,
    },
  },
  renderer: {
    build: {
      target: BROWSER_TARGET,
      outDir: './out/renderer',
      rolldownOptions: {
        input: 'index.html',
      },
      copyPublicDir: true,
    },
    plugins: [react()],
    resolve: {
      tsconfigPaths: true,
    },
  },
});
