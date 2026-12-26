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

function fileCase(name, filename, code, messageId) {
	return { name, code, filename, errors: [{ messageId }] };
}

function importCase(source, filename) {
	return {
		name: `import ${source}`,
		code: `import x from ${JSON.stringify(source)};\n`,
		filename,
		errors: [{ messageId: 'bannedImport', data: { source } }]
	};
}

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
		fileCase(
			'any file under components/ui/ is banned',
			'/repo/src/lib/components/ui/button.ts',
			'export const Button = {};\n',
			'uiPath'
		),
		fileCase(
			'feature-level components/ui/ is still banned',
			'/repo/src/features/diet/components/ui/chip.ts',
			'export {};\n',
			'uiPath'
		),
		fileCase(
			'utils.ts exporting function cn',
			'/repo/src/lib/utils.ts',
			'export function cn() { return ""; }\n',
			'cnExport'
		),
		fileCase(
			'utils.ts exporting const cn',
			'/repo/src/lib/utils.ts',
			'export const cn = (...args) => args.join(" ");\n',
			'cnExport'
		),
		fileCase(
			'utils.ts re-exporting cn',
			'/repo/src/lib/utils.ts',
			'const cn = () => "";\nexport { cn };\n',
			'cnExport'
		),
		importCase('bits-ui', '/repo/src/routes/+page.svelte.ts'),
		importCase('bits-ui/dialog', '/repo/src/lib/dialog.ts'),
		importCase('clsx', '/repo/src/lib/classes.ts'),
		importCase('tailwind-merge', '/repo/src/lib/classes.ts'),
		importCase('tailwind-variants', '/repo/src/lib/classes.ts'),
		importCase('$lib/components', '/repo/src/routes/+page.ts'),
		importCase('$lib/components/ui/button', '/repo/src/routes/+page.ts')
	]
});
