import noShadcnLayout from './rules/no-shadcn-layout.js';
import sharedUiLayout from './rules/shared-ui-layout.js';
import stylexFileRoles from './rules/stylex-file-roles.js';

/** @type {import('eslint').ESLint.Plugin} */
const plugin = {
	meta: {
		name: 'eslint-plugin-chef',
		version: '1.0.0'
	},
	rules: {
		'stylex-file-roles': stylexFileRoles,
		'no-shadcn-layout': noShadcnLayout,
		'shared-ui-layout': sharedUiLayout
	}
};

export default plugin;
