import {
	baseName,
	componentFolderKey,
	isAllowedSharedUiName,
	isPascalCaseSvelteName,
	isPromotedRuneHome,
	isRuneOrAttachmentModule,
	isSvelteFile,
	isUnderSharedUi,
	isUnderSrcShared,
	resolveRelative,
	toPosix
} from '../paths.js';
import { fileAndModuleVisitors, moduleSourceNode } from '../visitors.js';

/** @param {string} source */
function importLooksLikeRune(source) {
	return source.endsWith('.svelte.ts') || /\.attachment(\.svelte)?\.[cm]?ts$/.test(source);
}

/**
 * @param {string} posix
 * @param {string} kind
 * @param {string | null} importerFolder
 */
/**
 * @param {string} posix
 * @param {string} kind
 */
function sharedUiKindIssue(posix, kind) {
	if (!isUnderSharedUi(posix)) return null;
	const name = baseName(posix);
	if (!isAllowedSharedUiName(name)) return { messageId: 'fileKind', data: { kind } };
	if (isSvelteFile(posix) && !isPascalCaseSvelteName(name)) {
		return { messageId: 'pascal', data: { kind } };
	}
	return null;
}

/**
 * @param {string} posix
 * @param {string | null} importerFolder
 */
function strayRuneIssue(posix, importerFolder) {
	const stray =
		isUnderSrcShared(posix) &&
		isRuneOrAttachmentModule(posix) &&
		!isPromotedRuneHome(posix) &&
		!importerFolder;
	return stray ? { messageId: 'runeHome' } : null;
}

/**
 * @param {string} posix
 * @param {string} kind
 * @param {string | null} importerFolder
 */
function layoutIssue(posix, kind, importerFolder) {
	return sharedUiKindIssue(posix, kind) ?? strayRuneIssue(posix, importerFolder);
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Enforce shared primitives/patterns folders, PascalCase components, and rune homes'
		},
		schema: [],
		messages: {
			fileKind:
				'Under src/shared/components/{{kind}}/ allow only .svelte, .svelte.ts, .ts, .styles.ts, and *.test.ts/*.spec.ts files.',
			pascal: 'Svelte components under src/shared/components/{{kind}}/ must be PascalCase.',
			runeHome:
				'Shared *.svelte.ts rune modules and attachment modules must live in a component folder under src/shared/components/{primitives,patterns}/<Component>/, or in src/shared/runes/ or src/shared/attachments/.',
			promote:
				'This colocated rune or attachment is imported from outside its component folder. Promote it to src/shared/runes/ or src/shared/attachments/ (a second importer is the promotion trigger).'
		}
	},
	create(context) {
		const posix = toPosix(context.filename);
		const kindMatch = posix.match(
			/(?:^|\/)src\/shared\/components\/(primitives|patterns)(?:\/|$)/
		);
		const kind = kindMatch ? kindMatch[1] : 'primitives';
		const importerFolder = componentFolderKey(posix);
		let reportedFile = false;

		/** @param {import('eslint').Rule.Node} node */
		function onFile(node) {
			if (reportedFile) return;
			reportedFile = true;
			const issue = layoutIssue(posix, kind, importerFolder);
			if (issue) context.report({ node, ...issue });
		}

		/** @param {import('../visitors.js').ChefAst} node */
		function onModule(node) {
			const sourceNode = moduleSourceNode(node);
			if (!sourceNode) return;
			const source = sourceNode.value ?? '';
			if (!source.startsWith('.') || !importLooksLikeRune(source)) return;
			const resolved = resolveRelative(posix, source);
			const importedFolder = componentFolderKey(resolved);
			if (!importedFolder || importedFolder === importerFolder) return;
			if (!isRuneOrAttachmentModule(resolved)) return;
			context.report({
				node: /** @type {import('eslint').Rule.Node} */ (sourceNode),
				messageId: 'promote'
			});
		}

		return fileAndModuleVisitors(onFile, onModule);
	}
};

export default rule;
