import js from '@eslint/js';
import globals from 'globals';
import {defineConfig} from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.{js,mjs,cjs,jsx}', 'eslint.config.mjs'],
    languageOptions: {
      globals: {
        ...globals.browser,
        process: 'readonly',
        io: "readonly",
      },
    },
    ...js.configs.recommended, // Use the recommended config from @eslint/js
    rules: {
      'no-trailing-spaces': 'error',
      "indent": ["error", 2],
      "no-tabs": "error"
    },
  },
]);
