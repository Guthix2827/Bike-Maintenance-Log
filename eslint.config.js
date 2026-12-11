// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');
const stylistic = require('@stylistic/eslint-plugin');
const noEmptyLinesBetweenTypeMembers = require('./eslint-rules/no-empty-lines-between-type-members');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    rules: {
      'react/no-unescaped-entities': 'off',
    },
  },
  prettierConfig,
  {
    plugins: {
      '@stylistic': stylistic.default ?? stylistic,
      local: {
        rules: {
          'no-empty-lines-between-type-members': noEmptyLinesBetweenTypeMembers,
        },
      },
    },
    rules: {
      'local/no-empty-lines-between-type-members': 'error',
      '@stylistic/list-style': [
        'error',
        {
          overrides: {
            '{}': {
              singleLine: {
                spacing: 'always',
              },
            },
          },
        },
      ],
      '@stylistic/padding-line-between-statements': [
        'error',
        {
          blankLine: 'never',
          prev: 'import',
          next: 'import',
        },
        {
          blankLine: 'never',
          prev: ['const', 'let', 'var'],
          next: ['const', 'let', 'var', 'expression'],
        },
        {
          blankLine: 'never',
          prev: 'expression',
          next: 'expression',
        },
        {
          blankLine: 'never',
          prev: 'expression',
          next: 'return',
        },
      ],
      '@stylistic/no-multiple-empty-lines': [
        'error',
        {
          max: 1,
          maxBOF: 0,
          maxEOF: 0,
        },
      ],
    },
  },
]);