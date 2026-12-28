import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      'dist/**',
      'phase0/dist/**',
      'node_modules/**',
      // Temporary files written by Wrangler when it runs locally.
      '.wrangler/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        document: 'readonly',
        window: 'readonly',
        fetch: 'readonly',
        URLSearchParams: 'readonly',
        matchMedia: 'readonly',
        localStorage: 'readonly',
        getComputedStyle: 'readonly',
        URL: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // The subscription endpoint and its client script use standard web APIs
    // that exist in Node, in browsers and in Cloudflare Workers.
    files: ['phase0/functions/**/*.js', 'phase0/assets/scripts/**/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // Node scripts: the build, the static server and the test servers.
    files: ['phase0/scripts/**/*.mjs', 'phase0/tests/**/*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // Playwright evaluate() callbacks execute in the browser, not Node.
    files: ['tests/**/*.js', 'phase0/tests/**/*.js'],
    languageOptions: {
      globals: {
        document: 'readonly',
        getComputedStyle: 'readonly',
        localStorage: 'readonly',
        matchMedia: 'readonly',
      },
    },
  },
];
