import { htmlConfig, jsonConfig, testsConfig, typescriptConfig } from '@coryrylan/tools/eslint';
import { elementsRecommended } from '@nvidia-elements/lint/eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  { ignores: ['**/src-tauri/target/', '**/src-tauri/gen/', '**/vite.config.ts', 'oxfmt.config.ts'] },
  { basePath: 'projects/app', extends: [elementsRecommended] },
  { basePath: 'projects/docs', extends: [elementsRecommended] },
  ...typescriptConfig,
  ...testsConfig,
  ...htmlConfig,
  ...jsonConfig
]);
