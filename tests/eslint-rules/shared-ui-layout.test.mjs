import { RuleTester } from 'eslint';
import svelteParser from 'svelte-eslint-parser';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
import rule from '../../eslint/rules/shared-ui-layout.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ts = new RuleTester({
	languageOptions: {
		ecmaVersion: 2024,
		sourceType: 'module',
		parser: tseslint.parser
	}
});

ts.run('chef/shared-ui-layout ts', rule, {
	valid: [
		{
			name: 'colocated styles in a primitive folder',
			code: 'export const styles = {};\n',
			filename:
				'/repo/src/shared/components/primitives/Button/Button.styles.ts'
		},
		{
			name: 'colocated helper .ts in a pattern folder',
			code: 'export const label = "Card";\n',
			filename: '/repo/src/shared/components/patterns/Card/label.ts'
		},
		{
			name: 'colocated rune inside its component folder',
			code: 'export function usePress() {}\n',
			filename:
				'/repo/src/shared/components/primitives/Button/usePress.svelte.ts'
		},
		{
			name: 'promoted rune under src/shared/runes/',
			code: 'export function useCycle() {}\n',
			filename: '/repo/src/shared/runes/useCycle.svelte.ts'
		},
		{
			name: 'promoted attachment under src/shared/attachments/',
			code: 'export function focus() {}\n',
			filename: '/repo/src/shared/attachments/focus.svelte.ts'
		},
		{
			name: 'same-folder rune import is allowed',
			code: "import { usePress } from './usePress.svelte.ts';\n",
			filename: '/repo/src/shared/components/primitives/Button/Button.ts'
		},
		{
			name: 'feature UI stays flat and is not required to use primitives/',
			code: 'export const Chip = {};\n',
			filename: '/repo/src/features/diet/components/chip.ts'
		},
		{
			name: 'feature-local rune is not a shared rune',
			code: 'export function useDiet() {}\n',
			filename: '/repo/src/features/diet/components/useDiet.svelte.ts'
		},
		{
			name: 'shared test file next to a primitive',
			code: 'export {};\n',
			filename:
				'/repo/src/shared/components/primitives/Button/Button.test.ts'
		}
	],
	invalid: [
		{
			name: 'css is not an allowed shared-ui file',
			code: 'export {};\n',
			filename: '/repo/src/shared/components/primitives/button.css',
			errors: [{ messageId: 'fileKind', data: { kind: 'primitives' } }]
		},
		{
			name: 'js is not an allowed shared-ui file',
			code: 'export {};\n',
			filename: '/repo/src/shared/components/patterns/card.js',
			errors: [{ messageId: 'fileKind', data: { kind: 'patterns' } }]
		},
		{
			name: 'rune sitting directly under src/shared/',
			code: 'export function useCycle() {}\n',
			filename: '/repo/src/shared/useCycle.svelte.ts',
			errors: [{ messageId: 'runeHome' }]
		},
		{
			name: 'rune sitting in primitives without a component folder',
			code: 'export function usePress() {}\n',
			filename: '/repo/src/shared/components/primitives/usePress.svelte.ts',
			errors: [{ messageId: 'runeHome' }]
		},
		{
			name: 'second importer of a colocated rune must promote it',
			code: "import { usePress } from '../../primitives/Button/usePress.svelte.ts';\n",
			filename: '/repo/src/shared/components/patterns/Card/Card.ts',
			errors: [{ messageId: 'promote' }]
		},
		{
			name: 'feature importing a colocated rune must promote it',
			code: "import { usePress } from '../../../shared/components/primitives/Button/usePress.svelte.ts';\n",
			filename: '/repo/src/features/diet/components/Row.ts',
			errors: [{ messageId: 'promote' }]
		}
	]
});

const svelte = new RuleTester({
	languageOptions: {
		ecmaVersion: 2024,
		sourceType: 'module',
		parser: svelteParser,
		parserOptions: {
			parser: tseslint.parser,
			extraFileExtensions: ['.svelte']
		}
	}
});

svelte.run('chef/shared-ui-layout svelte', rule, {
	valid: [
		{
			name: 'PascalCase primitive component',
			code: '<script lang="ts"></script>\n<button>Ok</button>\n',
			filename: '/repo/src/shared/components/primitives/Button/Button.svelte'
		},
		{
			name: 'PascalCase pattern component',
			code: '<script lang="ts"></script>\n<section></section>\n',
			filename: '/repo/src/shared/components/patterns/RecipeCard/RecipeCard.svelte'
		},
		{
			name: 'feature components may be kebab-case and flat',
			code: '<script lang="ts"></script>\n<span></span>\n',
			filename: '/repo/src/features/diet/components/chip-row.svelte'
		}
	],
	invalid: [
		{
			name: 'kebab-case svelte under primitives is banned',
			code: '<script lang="ts"></script>\n<button></button>\n',
			filename: '/repo/src/shared/components/primitives/icon-button.svelte',
			errors: [{ messageId: 'pascal', data: { kind: 'primitives' } }]
		},
		{
			name: 'camelCase svelte under patterns is banned',
			code: '<script lang="ts"></script>\n<div></div>\n',
			filename: '/repo/src/shared/components/patterns/recipeCard.svelte',
			errors: [{ messageId: 'pascal', data: { kind: 'patterns' } }]
		}
	]
});
