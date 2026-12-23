import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(
    ['**/*.cjs', '**/*.js', '**/*.mjs', '.agents/', 'coverage/', 'out/', 'release/', 'scripts/', 'working/'],
    'app-eslint/ignores',
  ),
  {
    name: 'app-eslint/settings',
    settings: {
      'import-x/internal-regex': '^@(main|preload|renderer|shared)/',
      'import-x/resolver-next': [createTypeScriptImportResolver({ project: './tsconfig.json' })],
    },
  },
  {
    name: 'app-eslint/main',
    files: ['src/main/**/*.ts', 'src/preload/**/*.ts'],
    extends: tseslint.configs.recommended,
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    name: 'app-eslint/renderer',
    files: ['src/renderer/**/*.{ts,tsx}'],
    extends: tseslint.configs.recommended,
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    name: 'app-eslint/shared',
    files: ['src/shared/**/*.ts'],
    extends: tseslint.configs.recommended,
  },
  {
    name: 'app-eslint/architectural-boundaries',
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'import-x': importX,
    },
    rules: {
      // https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-restricted-paths.md
      // Enforces ARCHITECTURE.md process-layer import boundaries:
      //   main     → shared only (no renderer, no preload)
      //   renderer → shared only (no main, no preload)
      //   preload  → shared only (no main, no renderer)
      //   shared   → nothing from src/
      'import-x/no-restricted-paths': [
        'error',
        {
          zones: [
            // main cannot import from renderer or preload
            {
              target: './src/main',
              from: './src/{preload,renderer}/**/*',
              message: 'Main process files cannot import from renderer or preload files.',
            },
            // renderer cannot import from main or preload
            {
              target: './src/renderer',
              from: './src/{main,preload}/**/*',
              message: 'Renderer process files cannot import from main or preload files.',
            },
            // preload cannot import from main or renderer
            {
              target: './src/preload',
              from: './src/{main,renderer}/**/*',
              message: 'Preload process files cannot import from main or renderer files.',
            },
            // shared cannot import from main, renderer, or preload
            {
              target: './src/shared',
              from: './src/{main,preload,renderer}/**/*',
              message: 'Shared files cannot import from main, preload, or renderer files.',
            },
          ],
        },
      ],
    },
  },
]);
