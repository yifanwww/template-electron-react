import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { BROWSER_TARGET, NODE_TARGET } from './vite-config.mjs';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    mockReset: true,
    restoreMocks: true,
    coverage: {
      include: ['src/{main,preload,shared}/**/*.ts', 'src/renderer/**/*.{ts,tsx}'],
      exclude: [
        'src/**/__mocks__/**/*.{ts,tsx}',
        'src/**/__tests__/**/*.{ts,tsx}',
        'src/**/*.{spec,test}.{ts,tsx}',
        'src/**/*.d.ts',
      ],
    },
    projects: [
      {
        extends: true,
        build: { target: NODE_TARGET },
        test: {
          name: 'node',
          environment: 'node',
          // Let the store tests mock node:fs for both reads and atomic writes.
          server: {
            deps: { inline: ['electron-store', 'conf', 'atomically', 'stubborn-fs'] },
          },
          include: ['src/{main,preload,shared}/**/*.{spec,test}.ts'],
        },
      },
      {
        extends: true,
        build: { target: BROWSER_TARGET },
        plugins: [react()],
        test: {
          name: 'jsdom',
          environment: 'jsdom',
          include: ['src/renderer/**/*.{spec,test}.{ts,tsx}'],
          setupFiles: ['./src/test-jsdom.setup.ts'],
        },
      },
    ],
  },
});
