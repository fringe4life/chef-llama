import js from '@eslint/js';
import css from '@eslint/css';
import stylexPlugin from '@stylexjs/eslint-plugin';
import compat from 'eslint-plugin-compat';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import svelteParser from 'svelte-eslint-parser';
import tseslint from 'typescript-eslint';
import chef from './eslint/plugin.js';

const jsFiles = ['**/*.{js,mjs,cjs,ts,mts,cts,svelte}'];
const svelteFiles = ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'];

/**
 * @param {import('eslint').Linter.Config[]} configs
 * @param {string[]} files
 */
function scoped(configs, files) {
	return configs.map((config) => (config.files ? config : { ...config, files }));
}

export default tseslint.config(
	{
		ignores: [
			'.svelte-kit/**',
			'build/**',
			'.wrangler/**',
			'node_modules/**',
			'spikes/**',
			'.kombai/**',
			'.cloudflare/**'
		]
	},
	{
		...js.configs.recommended,
		files: jsFiles
	},
	...scoped(tseslint.configs.recommended, jsFiles),
	...scoped(svelte.configs.recommended, svelteFiles),
	{
		...compat.configs['flat/recommended'],
		files: jsFiles,
		settings: { lintAllEsApis: true }
	},
	{
		files: jsFiles,
		plugins: {
			'@stylexjs': stylexPlugin,
			chef
		},
		rules: {
			'@stylexjs/valid-styles': 'error',
			'@stylexjs/enforce-extension': 'error',
			'@stylexjs/no-nonstandard-styles': 'error',
			'@stylexjs/no-lookahead-selectors': 'warn',
			'chef/stylex-file-roles': 'error',
			'chef/no-shadcn-layout': 'error',
			'chef/shared-ui-layout': 'error',
			'no-console': 'error'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parser: svelteParser,
			parserOptions: {
				parser: tseslint.parser,
				extraFileExtensions: ['.svelte']
			}
		}
	},
	{
		files: ['**/*.css'],
		plugins: { css },
		language: 'css/css',
		rules: {
			'css/use-baseline': ['error', { available: 2024 }]
		}
	},
	{
		files: ['scripts/**/*.mjs', 'tests/**/*.mjs', 'eslint/**/*.js'],
		languageOptions: {
			globals: globals.node
		},
		rules: {
			'no-console': 'off',
			'compat/compat': 'off'
		}
	},
	{
		files: ['**/*.hazardous.ts', '**/*.hazardous.svelte', '**/*.hazardous.svelte.ts'],
		rules: {
			'no-console': 'off'
		}
	}
);
