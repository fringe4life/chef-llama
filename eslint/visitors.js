/**
 * @typedef {object} ChefAst
 * @property {string} type
 * @property {string} [name]
 * @property {string} [value]
 * @property {boolean} [computed]
 * @property {ChefAst} [source]
 * @property {ChefAst} [declaration]
 * @property {ChefAst} [id]
 * @property {ChefAst} [callee]
 * @property {ChefAst} [object]
 * @property {ChefAst} [property]
 * @property {ChefAst} [local]
 * @property {ChefAst} [imported]
 * @property {ChefAst} [exported]
 * @property {ChefAst[]} [specifiers]
 * @property {ChefAst[]} [declarations]
 */

/**
 * @param {(node: import('eslint').Rule.Node) => void} onFile
 * @param {(node: ChefAst) => void} [onModule]
 * @returns {import('eslint').Rule.RuleListener}
 */
export function fileAndModuleVisitors(onFile, onModule) {
	/** @type {Record<string, (node: import('eslint').Rule.Node) => void>} */
	const visitors = { Program: onFile, StyleSheet: onFile };
	if (onModule) {
		const moduleListener = /** @type {(node: import('eslint').Rule.Node) => void} */ (onModule);
		visitors.ImportDeclaration = moduleListener;
		visitors.ExportNamedDeclaration = moduleListener;
		visitors.ExportAllDeclaration = moduleListener;
	}
	return /** @type {import('eslint').Rule.RuleListener} */ (
		/** @type {unknown} */ (visitors)
	);
}

/** @param {ChefAst} node */
export function moduleSourceNode(node) {
	const source = node.source;
	if (!source || typeof source.value !== 'string') return null;
	return source;
}
