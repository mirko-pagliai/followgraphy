import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
    globalIgnores(['lib/', 'snapshots/']),
    js.configs.recommended,
    stylistic.configs.customize({
        indent: 4,
        quotes: 'single',
        quoteProps: 'as-needed',
        semi: true,
        braceStyle: '1tbs',
        commaDangle: 'never',
        arrowParens: true,
        jsx: false
    }),
    {
        rules: {
            curly: 'error',
            eqeqeq: 'error',
            'no-var': 'error',
            'prefer-const': 'error',
            // Lists and calls may break lines where it reads best.
            '@stylistic/list-style': 'off',
            '@stylistic/padding-line-between-statements': [
                'error',
                { blankLine: 'always', prev: '*', next: 'return' }
            ]
        }
    },
    {
        // Classic scripts: pages opened from file:// cannot load modules.
        files: ['js/**/*.js'],
        languageOptions: {
            sourceType: 'script',
            globals: { ...globals.browser, JSZip: 'readonly' }
        },
        rules: { strict: ['error', 'function'] }
    },
    {
        files: ['tests/**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: { ...globals.node, JSZip: 'readonly' }
        },
        rules: { strict: ['error', 'global'] }
    }
]);
