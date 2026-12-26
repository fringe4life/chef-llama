const STYLEX = '@stylexjs/stylex';

/** @param {import('./visitors.js').ChefAst} spec */
function importedName(spec) {
	if (spec.imported?.type === 'Identifier') return spec.imported.name ?? '';
	return spec.imported?.value ?? '';
}

/**
 * @param {import('./visitors.js').ChefAst} spec
 * @param {Set<string>} namespaces
 * @param {Map<string, string>} named
 */
function recordSpecifier(spec, namespaces, named) {
	if (spec.type === 'ImportNamespaceSpecifier' || spec.type === 'ImportDefaultSpecifier') {
		namespaces.add(spec.local?.name ?? '');
		return;
	}
	if (spec.type === 'ImportSpecifier') named.set(spec.local?.name ?? '', importedName(spec));
}

/** @param {import('eslint').Rule.RuleContext} context */
export function collectStylexBindings(context) {
	const namespaces = new Set();
	const named = new Map();
	for (const node of context.sourceCode.ast.body) {
		if (node.type !== 'ImportDeclaration' || node.source.value !== STYLEX) continue;
		for (const spec of node.specifiers) {
			recordSpecifier(/** @type {import('./visitors.js').ChefAst} */ (spec), namespaces, named);
		}
	}
	return { namespaces, named };
}

/**
 * @param {import('./visitors.js').ChefAst} node
 * @param {{ namespaces: Set<string>, named: Map<string, string> }} bindings
 */
export function stylexApiName(node, bindings) {
	if (node.type !== 'CallExpression') return null;
	const callee = node.callee;
	if (!callee) return null;
	if (callee.type === 'Identifier') return bindings.named.get(callee.name ?? '') ?? null;
	if (callee.type !== 'MemberExpression' || callee.computed) return null;
	if (callee.property?.type !== 'Identifier' || callee.object?.type !== 'Identifier') return null;
	const objectName = callee.object.name ?? '';
	if (!bindings.namespaces.has(objectName) && objectName !== 'stylex') return null;
	return callee.property.name ?? null;
}
