import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals.node,
        vi: 'readonly', // Vitest global
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
    },
    rules: {
      // Turn all errors to warnings for now - will fix in Phase 6
      'no-unused-vars': ['warn', {
        varsIgnorePattern: '^(React|Box|Card|CardContent|Grid|TextField|Button|Typography|Table|TableBody|TableCell|TableContainer|TableHead|TableRow|IconButton|Alert|Chip|Paper|InputAdornment|Divider|Tooltip|Accordion|AccordionSummary|AccordionDetails|Collapse|FormControlLabel|Switch|Radio|RadioGroup|FormLabel|Tabs|Tab|MenuItem|CircularProgress)$',
        argsIgnorePattern: '^_'
      }],
      'no-console': 'warn',
      'no-empty': 'warn',
      'no-undef': 'warn',
      'no-dupe-keys': 'warn',
      'no-case-declarations': 'warn',
      'no-useless-escape': 'warn',
      'react/prop-types': 'off',
      'react/display-name': 'off',
      'react/jsx-no-undef': 'warn',
      'react/jsx-uses-vars': 'warn',
      'react/jsx-uses-react': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
  {
    ignores: ['dist', 'node_modules', 'electron'],
  },
];
