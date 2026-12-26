import { isBannedShadcnModule, isShadcnUiPath, isUtilsFile } from '../paths.js';
import { fileAndModuleVisitors, moduleSourceNode } from '../visitors.js';

/** @param {import('../visitors.js').ChefAst} node */
function exportedName(node) {
	if (node.type === 'Identifier') return node.name;
	if (node.type === 'Literal') return node.value;
	return null;
}

/** @param {import('../visitors.js').ChefAst | undefined} id */
function isCnId(id) {
	return Boolean(id && id.type === 'Identifier' && id.name === 'cn');
}

/** @param {import('../visitors.js').ChefAst} node */
function namedExportIsCn(node) {
	const decl = node.declaration;
	if (decl?.type === 'FunctionDeclaration' && isCnId(decl.id)) return true;
	if (decl?.type === 'VariableDeclaration') {
		return (decl.declarations ?? []).some((item) => isCnId(item.id));
	}
	return (node.specifiers ?? []).some((spec) => spec.exported && exportedName(spec.exported) === 'cn');
}

/** @param {import('../visitors.js').ChefAst} node */
function defaultExportIsCn(node) {
	const decl = node.declaration;
	if (!decl) return false;
	return (decl.type === 'FunctionDeclaration' && isCnId(decl.id)) || isCnId(decl);
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
	meta: {
		type: 'problem',
		docs: {
			description: 'Ban shadcn-svelte leftover paths, cn helpers, and packages'
		},
		schema: [],
		messages: {
			uiPath: 'Do not add files under components/ui/. That shadcn-svelte layout is banned.',
			cnExport: 'Do not export cn from utils.ts. Chef Llama does not use a cn helper.',
			bannedImport:
				'Do not import "{{source}}". bits-ui, clsx, tailwind-merge, tailwind-variants, and $lib/components are banned.'
		}
	},
	create(context) {
		const filename = context.filename;
		const uiPath = isShadcnUiPath(filename);
		const utilsFile = isUtilsFile(filename);
		let reportedUi = false;

		/** @param {import('eslint').Rule.Node} node */
		function onFile(node) {
			if (!uiPath || reportedUi) return;
			reportedUi = true;
			context.report({ node, messageId: 'uiPath' });
		}

		/** @param {import('../visitors.js').ChefAst} node */
		function onModule(node) {
			if (utilsFile && node.type === 'ExportNamedDeclaration' && namedExportIsCn(node)) {
				context.report({
					node: /** @type {import('eslint').Rule.Node} */ (node),
					messageId: 'cnExport'
				});
			}
			const source = moduleSourceNode(node);
			if (source && isBannedShadcnModule(source.value ?? '')) {
				context.report({
					node: /** @type {import('eslint').Rule.Node} */ (source),
					messageId: 'bannedImport',
					data: { source: source.value }
				});
			}
		}

		const listeners = fileAndModuleVisitors(onFile, onModule);
		listeners.ExportDefaultDeclaration = (node) => {
			if (utilsFile && defaultExportIsCn(/** @type {import('../visitors.js').ChefAst} */ (node))) {
				context.report({ node, messageId: 'cnExport' });
			}
		};
		return listeners;
	}
};

export default rule;
