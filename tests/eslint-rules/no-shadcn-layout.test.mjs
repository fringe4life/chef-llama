import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
import rule from '../../eslint/rules/no-shadcn-layout.js';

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

ts.run('chef/no-shadcn-layout', rule, {
	valid: [
		{
			name: 'theme defineVars may use shadcn-style token names',
			code: `import * as stylex from '@stylexjs/stylex';
export const colors = stylex.defineVars({
	'--primary': 'red',
	'--background': 'white'
});
`,
			filename: '/repo/src/lib/theme/tokens.stylex.ts'
		},
		{
			name: 'utils.ts without a cn export is allowed',
			code: 'export const trim = (value) => value.trim();\n',
			filename: '/repo/src/lib/utils.ts'
		},
		{
			name: 'cn exported from a non-utils file is allowed',
			code: 'export const cn = () => "";\n',
			filename: '/repo/src/lib/class-names.ts'
		},
		{
			name: 'ordinary component import is allowed',
			code: "import { Button } from '../../shared/components/primitives/Button/Button.svelte';\n",
			filename: '/repo/src/features/diet/components/Row.svelte.ts'
		}
	],
	invalid: [
		{
			name: 'any file under components/ui/ is banned',
			code: 'export const Button = {};\n',
			filename: '/repo/src/lib/components/ui/button.ts',
			errors: [{ messageId: 'uiPath' }]
		},
		{
			name: 'feature-level components/ui/ is still banned',
			code: 'export {};\n',
			filename: '/repo/src/features/diet/components/ui/chip.ts',
			errors: [{ messageId: 'uiPath' }]
		},
		{
			name: 'utils.ts exporting function cn',
			code: 'export function cn() { return ""; }\n',
			filename: '/repo/src/lib/utils.ts',
			errors: [{ messageId: 'cnExport' }]
		},
		{
			name: 'utils.ts exporting const cn',
			code: 'export const cn = (...args) => args.join(" ");\n',
			filename: '/repo/src/lib/utils.ts',
			errors: [{ messageId: 'cnExport' }]
		},
		{
			name: 'utils.ts re-exporting cn',
			code: 'const cn = () => "";\nexport { cn };\n',
			filename: '/repo/src/lib/utils.ts',
			errors: [{ messageId: 'cnExport' }]
		},
		{
			name: 'import bits-ui',
			code: "import { Button } from 'bits-ui';\n",
			filename: '/repo/src/routes/+page.svelte.ts',
			errors: [{ messageId: 'bannedImport', data: { source: 'bits-ui' } }]
		},
		{
			name: 'import bits-ui subpath',
			code: "import * as Dialog from 'bits-ui/dialog';\n",
			filename: '/repo/src/lib/dialog.ts',
			errors: [{ messageId: 'bannedImport', data: { source: 'bits-ui/dialog' } }]
		},
		{
			name: 'import clsx',
			code: "import clsx from 'clsx';\n",
			filename: '/repo/src/lib/classes.ts',
			errors: [{ messageId: 'bannedImport', data: { source: 'clsx' } }]
		},
		{
			name: 'import tailwind-merge',
			code: "import { twMerge } from 'tailwind-merge';\n",
			filename: '/repo/src/lib/classes.ts',
			errors: [{ messageId: 'bannedImport', data: { source: 'tailwind-merge' } }]
		},
		{
			name: 'import tailwind-variants',
			code: "import { tv } from 'tailwind-variants';\n",
			filename: '/repo/src/lib/classes.ts',
			errors: [{ messageId: 'bannedImport', data: { source: 'tailwind-variants' } }]
		},
		{
			name: 'import $lib/components',
			code: "import { Button } from '$lib/components';\n",
			filename: '/repo/src/routes/+page.ts',
			errors: [{ messageId: 'bannedImport', data: { source: '$lib/components' } }]
		},
		{
			name: 'import $lib/components subpath',
			code: "import { Button } from '$lib/components/ui/button';\n",
			filename: '/repo/src/routes/+page.ts',
			errors: [{ messageId: 'bannedImport', data: { source: '$lib/components/ui/button' } }]
		}
	]
});
