/** @param {string} filePath */
export function toPosix(filePath) {
	return String(filePath ?? '').replaceAll('\\', '/');
}

/** @param {string} filePath */
export function baseName(filePath) {
	const posix = toPosix(filePath);
	const slash = posix.lastIndexOf('/');
	return slash === -1 ? posix : posix.slice(slash + 1);
}

/** @param {string} filePath */
export function isTestFile(filePath) {
	return /\.(test|spec)\.[cm]?[jt]sx?$/.test(baseName(filePath));
}

/** @param {string} filePath */
export function isStylexFile(filePath) {
	return /\.stylex\.[cm]?ts$/.test(baseName(filePath));
}

/** @param {string} filePath */
export function isStylesFile(filePath) {
	return /\.styles\.[cm]?ts$/.test(baseName(filePath)) && !isStylexFile(filePath);
}

/** @param {string} filePath */
export function isSvelteFile(filePath) {
	return toPosix(filePath).endsWith('.svelte');
}

/** @param {string} filePath */
export function isSvelteTsFile(filePath) {
	return toPosix(filePath).endsWith('.svelte.ts');
}

/** @param {string} filePath */
export function isTsLikeFile(filePath) {
	return /\.[cm]?tsx?$/.test(baseName(filePath));
}

/** @param {string} name */
export function isAllowedSharedUiName(name) {
	if (/\.(test|spec)\.ts$/.test(name)) return true;
	if (name.endsWith('.svelte.ts')) return true;
	if (name.endsWith('.styles.ts')) return true;
	if (name.endsWith('.svelte')) return true;
	if (name.endsWith('.ts')) return true;
	return false;
}

/** @param {string} name */
export function isPascalCaseSvelteName(name) {
	return /^[A-Z][A-Za-z0-9]*(\.hazardous)?\.svelte$/.test(name);
}

/** @param {string} filePath */
export function isUnderSharedUi(filePath) {
	return /(?:^|\/)src\/shared\/components\/(primitives|patterns)(?:\/|$)/.test(
		toPosix(filePath)
	);
}

/** @param {string} filePath */
export function componentFolderKey(filePath) {
	const match = toPosix(filePath).match(
		/(?:^|\/)src\/shared\/components\/(primitives|patterns)\/([^/]+)\//
	);
	return match ? `${match[1]}/${match[2]}` : null;
}

/** @param {string} filePath */
export function isUnderSrcShared(filePath) {
	return /(?:^|\/)src\/shared\//.test(toPosix(filePath));
}

/** @param {string} filePath */
export function isPromotedRuneHome(filePath) {
	const posix = toPosix(filePath);
	return (
		/(?:^|\/)src\/shared\/runes\//.test(posix) ||
		/(?:^|\/)src\/shared\/attachments\//.test(posix)
	);
}

/** @param {string} filePath */
export function isRuneOrAttachmentModule(filePath) {
	const posix = toPosix(filePath);
	if (posix.endsWith('.svelte.ts')) return true;
	return /\.attachment(\.svelte)?\.[cm]?ts$/.test(posix);
}

/** @param {string} filePath */
export function isShadcnUiPath(filePath) {
	return /(?:^|\/)components\/ui(?:\/|$)/.test(toPosix(filePath));
}

/** @param {string} filePath */
export function isUtilsFile(filePath) {
	return baseName(filePath) === 'utils.ts';
}

/** @param {string} path */
function posixNormalize(path) {
	const abs = path.startsWith('/');
	const parts = [];
	for (const part of path.split('/')) {
		if (!part || part === '.') continue;
		if (part === '..') {
			if (parts.length) parts.pop();
			continue;
		}
		parts.push(part);
	}
	return `${abs ? '/' : ''}${parts.join('/')}`;
}

/**
 * @param {string} fromFile
 * @param {string} source
 */
export function resolveRelative(fromFile, source) {
	const posix = toPosix(fromFile);
	const dir = posix.slice(0, posix.lastIndexOf('/') + 1);
	return posixNormalize(`${dir}${source}`);
}

/** @param {string} source */
export function isBannedShadcnModule(source) {
	return (
		/^bits-ui(?:\/|$)/.test(source) ||
		/^clsx(?:\/|$)/.test(source) ||
		/^tailwind-merge(?:\/|$)/.test(source) ||
		/^tailwind-variants(?:\/|$)/.test(source) ||
		/^\$lib\/components(?:\/|$)/.test(source)
	);
}
