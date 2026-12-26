import {
	isStylexFile,
	isStylesFile,
	isSvelteFile,
	isSvelteTsFile,
	isTestFile,
	isTsLikeFile
} from '../paths.js';
import { collectStylexBindings, stylexApiName } from '../stylex-api.js';

const TOKEN_APIS = new Set(['defineVars', 'defineConsts', 'defineMarker']);

/** @param {string} filename */
function skipRecipeSuffix(filename) {
	return (
		isStylexFile(filename) ||
		isStylesFile(filename) ||
		isSvelteFile(filename) ||
		isSvelteTsFile(filename) ||
		isTestFile(filename) ||
		!isTsLikeFile(filename)
	);
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Keep StyleX create() recipes in *.styles.ts and tokens in *.stylex.ts'
		},
		schema: [],
		messages: {
			createInStylex:
				'Do not call stylex.create() in a *.stylex.ts file (even unexported). Put recipes in *.styles.ts.',
			recipeSuffix: 'Shared StyleX recipes must use the *.styles.ts filename suffix.',
			tokensInStyles: '{{name}} belongs in a *.stylex.ts file, not *.styles.ts.'
		}
	},
	create(context) {
		const filename = context.filename;
		const bindings = collectStylexBindings(context);
		const stylexFile = isStylexFile(filename);
		const stylesFile = isStylesFile(filename);
		const skipSuffix = skipRecipeSuffix(filename);

		return {
			CallExpression(node) {
				const api = stylexApiName(/** @type {import('../visitors.js').ChefAst} */ (node), bindings);
				if (api === 'create' && stylexFile) {
					context.report({ node, messageId: 'createInStylex' });
					return;
				}
				if (api === 'create' && !skipSuffix) {
					context.report({ node, messageId: 'recipeSuffix' });
					return;
				}
				if (api && TOKEN_APIS.has(api) && stylesFile) {
					context.report({ node, messageId: 'tokensInStyles', data: { name: api } });
				}
			}
		};
	}
};

export default rule;
