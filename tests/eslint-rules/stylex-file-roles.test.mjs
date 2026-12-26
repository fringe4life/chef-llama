import { RuleTester } from 'eslint';
import svelteParser from 'svelte-eslint-parser';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
import rule from '../../eslint/rules/stylex-file-roles.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const createCall = `import * as stylex from '@stylexjs/stylex';
stylex.create({ root: { color: 'red' } });
`;

const namedCreate = `import { create } from '@stylexjs/stylex';
create({ root: { color: 'red' } });
`;

const defineVars = `import * as stylex from '@stylexjs/stylex';
export const colors = stylex.defineVars({ '--primary': 'red' });
`;

const ts = new RuleTester({
	languageOptions: {
		ecmaVersion: 2024,
		sourceType: 'module',
		parser: tseslint.parser
	}
});

ts.run('chef/stylex-file-roles', rule, {
	valid: [
		{
			name: 'stylex.create in a *.styles.ts recipe file',
			code: createCall,
			filename: '/repo/src/lib/theme/typography.styles.ts'
		},
		{
			name: 'defineVars in a *.stylex.ts token file',
			code: defineVars,
			filename: '/repo/src/lib/theme/tokens.stylex.ts'
		},
		{
			name: 'stylex.create in a unit test file',
			code: createCall,
			filename: '/repo/src/lib/theme/typography.test.ts'
		},
		{
			name: 'stylex.create in a spec file',
			code: createCall,
			filename: '/repo/src/lib/theme/typography.spec.ts'
		},
		{
			name: 'named create import in *.styles.ts',
			code: namedCreate,
			filename: '/repo/src/shared/components/primitives/Button/Button.styles.ts'
		},
		{
			name: 'defineConsts in a *.stylex.ts file',
			code: `import * as stylex from '@stylexjs/stylex';
export const sizes = stylex.defineConsts({ sm: '12px' });
`,
			filename: '/repo/src/lib/theme/sizes.stylex.ts'
		},
		{
			name: 'defineMarker in a *.stylex.ts file',
			code: `import * as stylex from '@stylexjs/stylex';
export const mark = stylex.defineMarker();
`,
			filename: '/repo/src/lib/theme/mark.stylex.ts'
		},
		{
			name: 'stylex.create in a rune module is not a shared recipe',
			code: createCall,
			filename: '/repo/src/shared/runes/useInk.svelte.ts'
		}
	],
	invalid: [
		{
			name: 'stylex.create in a *.stylex.ts file, even unexported',
			code: createCall,
			filename: '/repo/src/lib/theme/tokens.stylex.ts',
			errors: [{ messageId: 'createInStylex' }]
		},
		{
			name: 'named create() in a *.stylex.ts file',
			code: namedCreate,
			filename: '/repo/src/lib/theme/tokens.stylex.ts',
			errors: [{ messageId: 'createInStylex' }]
		},
		{
			name: 'stylex.create in a plain .ts file must use *.styles.ts',
			code: createCall,
			filename: '/repo/src/lib/theme/typography.ts',
			errors: [{ messageId: 'recipeSuffix' }]
		},
		{
			name: 'defineVars in a *.styles.ts file',
			code: defineVars,
			filename: '/repo/src/lib/theme/typography.styles.ts',
			errors: [{ messageId: 'tokensInStyles', data: { name: 'defineVars' } }]
		},
		{
			name: 'defineConsts in a *.styles.ts file',
			code: `import * as stylex from '@stylexjs/stylex';
stylex.defineConsts({ sm: '12px' });
`,
			filename: '/repo/src/shared/Button.styles.ts',
			errors: [{ messageId: 'tokensInStyles', data: { name: 'defineConsts' } }]
		},
		{
			name: 'defineMarker in a *.styles.ts file',
			code: `import * as stylex from '@stylexjs/stylex';
stylex.defineMarker();
`,
			filename: '/repo/src/lib/theme/mark.styles.ts',
			errors: [{ messageId: 'tokensInStyles', data: { name: 'defineMarker' } }]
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

svelte.run('chef/stylex-file-roles in svelte', rule, {
	valid: [
		{
			name: 'stylex.create inside a .svelte component',
			code: `<script lang="ts">
	import * as stylex from '@stylexjs/stylex';
	const styles = stylex.create({ root: { color: 'red' } });
</script>
`,
			filename: '/repo/src/routes/+page.svelte'
		}
	],
	invalid: []
});
