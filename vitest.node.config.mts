import { defineConfig } from 'vitest/config';
import { NODE_TARGET } from './vite-config.mjs';

export default defineConfig({
  build: {
    target: NODE_TARGET,
  },
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ['src/main/**/*.{spec,test}.ts', 'src/preload/**/*.{spec,test}.ts', 'src/shared/**/*.{spec,test}.ts'],
    environment: 'node',

    coverage: {
      include: ['src/main/**/*.ts', 'src/preload/**/*.ts', 'src/shared/**/*.ts'],
      exclude: ['src/**/__mocks__/**/*.ts', 'src/**/__tests__/**/*.ts', 'src/**/*.{spec,test}.ts', 'src/**/*.d.ts'],
    },

    // https://vitest.dev/config/mockreset.html
    mockReset: true,
    // https://vitest.dev/config/restoremocks.html
    restoreMocks: true,
  },
});
