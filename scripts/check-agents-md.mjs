#!/usr/bin/env bun
/**
 * Guardrail for AGENTS.md size, line length, docs topic index, and front-door links.
 * No dependencies. Exit 1 with clear messages on violation.
 */
import { execFileSync } from "node:child_process";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ROOT_AGENTS_MAX = 30;
const NESTED_AGENTS_MAX = 40;
const LINE_MAX = 120;
const FRONT_DOORS = ["AGENTS.md", "CONTRIBUTING.md"];
const errors = [];
// Flag args only; lint-staged may append staged filenames — ignore those.
const FLAGS = process.argv.slice(2).filter((arg) => arg.startsWith("-"));
// --staged (pre-commit): read AGENTS.md and docs from the Git index, not the working tree.
const STAGED = FLAGS.includes("--staged");

const GIT_BIN = "/usr/bin/git";

function git(args) {
	return execFileSync(GIT_BIN, args, {
		cwd: ROOT,
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
		env: { PATH: "/usr/bin:/bin", HOME: process.env.HOME ?? "" },
	});
}

/** Map of repo-relative path -> Git mode for every file in the index. */
function indexEntries() {
	const map = new Map();
	for (const record of git(["ls-files", "-s", "-z"]).split("\0")) {
		if (!record) continue;
		const tab = record.indexOf("\t");
		const mode = record.slice(0, record.indexOf(" "));
		map.set(record.slice(tab + 1), mode);
	}
	return map;
}

const INDEX = STAGED ? indexEntries() : null;

function isRegularMode(mode) {
	return mode === "100644" || mode === "100755";
}

/** "file" | "dir" | "other" | "missing" for a repo-relative path. */
async function pathKind(rel) {
	if (STAGED) {
		if (INDEX.has(rel)) return isRegularMode(INDEX.get(rel)) ? "file" : "other";
		const prefix = `${rel}/`;
		for (const path of INDEX.keys()) if (path.startsWith(prefix)) return "dir";
		return "missing";
	}
	try {
		const s = await stat(join(ROOT, rel));
		if (s.isFile()) return "file";
		if (s.isDirectory()) return "dir";
		return "other";
	} catch {
		return "missing";
	}
}

async function readText(rel) {
	if (STAGED) return git(["show", `:${rel}`]);
	return readFile(join(ROOT, rel), "utf8");
}

/** Markdown files (repo-relative) under docs/, recursively. */
async function listDocsMarkdown() {
	const out = [];
	if (STAGED) {
		for (const [path, mode] of INDEX) {
			if (path.startsWith("docs/") && path.endsWith(".md") && isRegularMode(mode)) out.push(path);
		}
		return out.sort((a, b) => a.localeCompare(b));
	}
	async function walk(dir, rel) {
		let entries;
		try {
			entries = await readdir(dir, { withFileTypes: true });
		} catch {
			return false;
		}
		for (const entry of entries) {
			const childRel = `${rel}/${entry.name}`;
			if (entry.isDirectory()) await walk(join(dir, entry.name), childRel);
			else if (entry.isFile() && entry.name.endsWith(".md")) out.push(childRel);
		}
		return true;
	}
	const ok = await walk(join(ROOT, "docs"), "docs");
	if (!ok) return null;
	return out.sort((a, b) => a.localeCompare(b));
}

function physicalLines(text) {
	if (text.length === 0) return [];
	const lines = text.split("\n");
	if (lines.at(-1) === "") lines.pop();
	return lines;
}

function listedDocsPaths(agentsText) {
	const paths = new Set();
	const re = /`docs\/[^`\n]+\.md`/g;
	for (const match of agentsText.matchAll(re)) {
		paths.add(match[0].slice(1, -1));
	}
	for (const href of markdownHrefs(agentsText)) {
		if (isAbsoluteOrSchemeHref(href)) continue;
		const resolved = resolveLocalHref("AGENTS.md", href);
		if (resolved.error || !resolved.rel) continue;
		if (resolved.rel.startsWith("docs/") && resolved.rel.endsWith(".md")) {
			paths.add(resolved.rel);
		}
	}
	return paths;
}

export function physicalLineCountErrors(rel, text, max) {
	const count = physicalLines(text).length;
	if (count > max) {
		return [`${rel} has ${count} physical lines (max ${max}; blanks count)`];
	}
	return [];
}

function decodeHrefPart(value) {
	try {
		return { value: decodeURIComponent(value) };
	} catch {
		return { error: "invalid URL escape" };
	}
}

function resolveLocalHref(sourceRel, href) {
	const hashAt = href.indexOf("#");
	const rawPath = hashAt === -1 ? href : href.slice(0, hashAt);
	const rawHash = hashAt === -1 ? "" : href.slice(hashAt + 1);
	const pathDec = rawPath ? decodeHrefPart(rawPath) : { value: "" };
	if (pathDec.error) return { error: pathDec.error };
	const hashDec = rawHash ? decodeHrefPart(rawHash) : { value: "" };
	if (hashDec.error) return { error: hashDec.error };
	const sourceDir = posix.dirname(sourceRel);
	const rel = pathDec.value
		? posix.normalize(posix.join(sourceDir, pathDec.value))
		: sourceRel;
	return { rel, hash: hashDec.value ?? "" };
}

/**
 * Fail when a markdown link in `sourceRel` points at a missing repo file or heading.
 * `files` maps repo-relative paths to file text, or null when the path is missing.
 */
export function localMarkdownLinkErrors(sourceRel, text, files) {
	const errors = [];
	const idCache = new Map();
	for (const href of markdownHrefs(text)) {
		if (isAbsoluteOrSchemeHref(href)) continue;
		const resolved = resolveLocalHref(sourceRel, href);
		if (resolved.error) {
			errors.push(`${sourceRel} links to ${href}, which has an invalid URL escape`);
			continue;
		}
		const { rel, hash } = resolved;
		if (rel === ".." || rel.startsWith("../")) {
			errors.push(`${sourceRel} links to ${href}, which is outside the repo`);
			continue;
		}
		if (!files.has(rel) || files.get(rel) === null) {
			errors.push(`${sourceRel} links to ${href}, but that file does not exist`);
			continue;
		}
		if (!hash) continue;
		let ids = idCache.get(rel);
		if (!ids) {
			ids = headingIds(files.get(rel));
			idCache.set(rel, ids);
		}
		if (!ids.has(hash)) {
			errors.push(`${sourceRel} links to ${href}, but that heading does not exist`);
		}
	}
	return errors;
}

/** Parse an opening/closing fence marker; null if the line is not a fence. */
function fenceMarker(line) {
	let i = 0;
	while (i < 3 && line[i] === " ") i += 1;
	const ch = line[i];
	if (ch !== "`" && ch !== "~") return null;
	let j = i;
	while (line[j] === ch) j += 1;
	if (j - i < 3) return null;
	return { char: ch, length: j - i, info: line.slice(j) };
}

/**
 * Advance fence state for one line.
 * Returns { fence, skip } — skip means the line is a fence marker (never content).
 */
function advanceFence(fence, line) {
	const marker = fenceMarker(line);
	if (!marker) return { fence, skip: false };
	if (fence === null) {
		// A backtick fence's info string may not contain backticks.
		if (!(marker.char === "`" && marker.info.includes("`"))) {
			return { fence: { char: marker.char, length: marker.length }, skip: true };
		}
		return { fence: null, skip: true };
	}
	if (
		marker.char === fence.char &&
		marker.length >= fence.length &&
		marker.info.trim() === ""
	) {
		return { fence: null, skip: true };
	}
	return { fence, skip: true };
}

/** Yield each non-fenced line of markdown text. */
function* unfencedLines(text) {
	let fence = null;
	for (const line of text.split("\n")) {
		const next = advanceFence(fence, line);
		fence = next.fence;
		if (next.skip) continue;
		if (fence !== null) continue;
		yield line;
	}
}

/** True when a real (not fenced-code) line is a `## Decided` heading. */
function hasDecidedHeading(text) {
	for (const line of unfencedLines(text)) {
		if (
			line.startsWith("## Decided") &&
			(line.length === "## Decided".length || line["## Decided".length] === " ")
		) {
			return true;
		}
	}
	return false;
}

/** GFM heading id: lowercase, drop punctuation, each remaining space becomes a hyphen. */
function stripAtxClosingHashes(title) {
	let hashStart = title.length;
	while (hashStart > 0 && title[hashStart - 1] === "#") hashStart -= 1;
	if (hashStart === title.length) return title;
	let spaceStart = hashStart;
	while (
		spaceStart > 0 &&
		(title[spaceStart - 1] === " " || title[spaceStart - 1] === "\t")
	) {
		spaceStart -= 1;
	}
	if (spaceStart === hashStart) return title;
	return title.slice(0, spaceStart);
}

export function headingSlug(raw) {
	const title = stripAtxClosingHashes(raw.trimEnd());
	return title
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "")
		.trim()
		.replace(/\s/g, "-");
}

/** ATX heading line: 1–6 hashes, space, title (no regex backtracking). */
function atxHeadingTitle(line) {
	let i = 0;
	while (i < line.length && i < 6 && line[i] === "#") i += 1;
	if (i === 0 || i > 6) return null;
	if (line[i] !== " " && line[i] !== "\t") return null;
	while (i < line.length && (line[i] === " " || line[i] === "\t")) i += 1;
	const title = line.slice(i);
	return title.length > 0 ? title : null;
}

/** Heading ids in a markdown file, skipping fenced code. Duplicates get -1, -2, … */
export function headingIds(text) {
	const ids = new Set();
	const counts = new Map();
	for (const line of unfencedLines(text)) {
		const title = atxHeadingTitle(line);
		if (!title) continue;
		const slug = headingSlug(title.trim());
		if (!slug) continue;
		const n = counts.get(slug) ?? 0;
		counts.set(slug, n + 1);
		ids.add(n === 0 ? slug : `${slug}-${n}`);
	}
	return ids;
}

/** Replace inline code spans with spaces so `[text](href)` examples are not links. */
function stripInlineCode(line) {
	let out = "";
	let i = 0;
	while (i < line.length) {
		if (line[i] !== "`") {
			out += line[i];
			i += 1;
			continue;
		}
		let ticks = 1;
		while (i + ticks < line.length && line[i + ticks] === "`") ticks += 1;
		const close = line.indexOf("`".repeat(ticks), i + ticks);
		if (close === -1) {
			out += line.slice(i);
			break;
		}
		out += " ".repeat(close + ticks - i);
		i = close + ticks;
	}
	return out;
}

function linkScanText(text) {
	const lines = [];
	for (const line of unfencedLines(text)) {
		lines.push(stripInlineCode(line));
	}
	return lines.join("\n");
}

function collapseLabel(label) {
	return label.trim().toLowerCase().replace(/\s+/g, " ");
}

function collectReferenceDestinations(scanText) {
	const defs = new Map();
	for (const line of scanText.split("\n")) {
		const match = /^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?/.exec(line);
		if (!match) continue;
		const label = collapseLabel(match[1]);
		if (!defs.has(label)) defs.set(label, match[2]);
	}
	return defs;
}

function unwrapAngleHref(href) {
	if (href.startsWith("<") && href.endsWith(">")) return href.slice(1, -1);
	return href;
}

function readParenHref(scan, close) {
	const end = scan.indexOf(")", close + 2);
	if (end === -1) return null;
	const inside = scan.slice(close + 2, end).trim();
	return {
		href: unwrapAngleHref(inside.split(/\s+/, 1)[0] ?? ""),
		next: end + 1,
	};
}

function readBracketRef(scan, start, close, defs) {
	const end = scan.indexOf("]", close + 2);
	if (end === -1) return null;
	const ref = scan.slice(close + 2, end);
	const label = collapseLabel(ref || scan.slice(start + 1, close));
	return { href: defs.get(label), next: end + 1 };
}

function pushHref(hrefs, href) {
	if (href) hrefs.push(href);
}

function nextMarkdownHref(scan, i, defs) {
	if (scan[i] !== "[" || (i > 0 && scan[i - 1] === "!")) return { next: i + 1 };
	const close = scan.indexOf("]", i + 1);
	if (close === -1) return { stop: true };
	const after = scan[close + 1];
	if (after === "(") {
		const parsed = readParenHref(scan, close);
		return parsed ? { href: parsed.href, next: parsed.next } : { stop: true };
	}
	if (after === "[") {
		const parsed = readBracketRef(scan, i, close, defs);
		return parsed ? { href: parsed.href, next: parsed.next } : { stop: true };
	}
	if (after === ":") return { next: close + 1 };
	return {
		href: defs.get(collapseLabel(scan.slice(i + 1, close))),
		next: close + 1,
	};
}

/** Collect markdown link targets, skipping fenced/inline code and resolving references. */
export function markdownHrefs(text) {
	const scan = linkScanText(text);
	const defs = collectReferenceDestinations(scan);
	const hrefs = [];
	let i = 0;
	while (i < scan.length) {
		const step = nextMarkdownHref(scan, i, defs);
		if (step.stop) break;
		pushHref(hrefs, step.href);
		i = step.next;
	}
	return hrefs;
}

function isAbsoluteOrSchemeHref(href) {
	return /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("/");
}

/**
 * Fail when a docs/DECISIONS.md markdown link points at a missing file or heading.
 * `files` maps repo-relative paths to file text, or null when the path is missing.
 */
export function decisionLinkErrors(indexText, files) {
	const errors = [];
	const idCache = new Map();
	for (const href of markdownHrefs(indexText)) {
		if (isAbsoluteOrSchemeHref(href)) continue;
		const resolved = resolveLocalHref("docs/DECISIONS.md", href);
		if (resolved.error) {
			errors.push(
				`docs/DECISIONS.md links to ${href}, which has an invalid URL escape`,
			);
			continue;
		}
		const { rel, hash } = resolved;
		if (rel === ".." || rel.startsWith("../")) {
			errors.push(
				`docs/DECISIONS.md links to ${href}, which is outside the repo docs tree`,
			);
			continue;
		}
		if (!files.has(rel) || files.get(rel) === null) {
			errors.push(`docs/DECISIONS.md links to ${href}, but that file does not exist`);
			continue;
		}
		if (!hash) continue;
		let ids = idCache.get(rel);
		if (!ids) {
			ids = headingIds(files.get(rel));
			idCache.set(rel, ids);
		}
		if (!ids.has(hash)) {
			errors.push(
				`docs/DECISIONS.md links to ${href}, but that heading does not exist`,
			);
		}
	}
	return errors;
}

async function collectAgentsFiles(dir) {
	const out = [];
	const entries = await readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		if (entry.name === "node_modules" || entry.name === ".git") continue;
		const full = join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...(await collectAgentsFiles(full)));
		} else if (entry.name === "AGENTS.md") {
			out.push(full);
		}
	}
	return out;
}

async function requireRootAgentsText() {
	const rootKind = await pathKind("AGENTS.md");
	if (rootKind === "missing") {
		errors.push(`root AGENTS.md is missing${STAGED ? " from the Git index" : ""}`);
		return null;
	}
	if (rootKind !== "file") {
		errors.push("root AGENTS.md is not a file");
		return null;
	}
	return readText("AGENTS.md");
}

async function agentsFileText(file, rel, rootAgentsPath, rootText) {
	if (file === rootAgentsPath) return rootText;
	if (STAGED && INDEX.has(rel)) return readText(rel);
	return readFile(file, "utf8");
}

function agentsFileCapErrors(rel, lines) {
	const out = [];
	if (rel !== "AGENTS.md" && lines.length > NESTED_AGENTS_MAX) {
		out.push(
			`${rel} has ${lines.length} physical lines (max ${NESTED_AGENTS_MAX}; blanks count)`,
		);
	}
	for (let i = 0; i < lines.length; i++) {
		if (lines[i].length > LINE_MAX) {
			out.push(`${rel}:${i + 1} is ${lines[i].length} chars (max ${LINE_MAX})`);
		}
	}
	return out;
}

async function checkAgentsFiles(rootText) {
	const rootAgentsPath = join(ROOT, "AGENTS.md");
	const agentsFiles = await collectAgentsFiles(ROOT);
	for (const file of agentsFiles) {
		const rel = relative(ROOT, file) || "AGENTS.md";
		const text = await agentsFileText(file, rel, rootAgentsPath, rootText);
		errors.push(...agentsFileCapErrors(rel, physicalLines(text)));
	}
}

async function checkListedDocs(listed) {
	for (const path of [...listed].sort((a, b) => a.localeCompare(b))) {
		const kind = await pathKind(path);
		if (kind === "missing") {
			errors.push(`AGENTS.md lists ${path}, but that file does not exist`);
		} else if (kind !== "file") {
			errors.push(`AGENTS.md lists ${path}, but that path is not a regular file`);
		}
	}
}

async function checkDecidedDocsListed(listed) {
	const docsFiles = await listDocsMarkdown();
	if (docsFiles === null) {
		errors.push("docs/ directory is missing");
		return false;
	}
	for (const rel of docsFiles) {
		const text = await readText(rel);
		if (hasDecidedHeading(text) && !listed.has(rel)) {
			errors.push(
				`${rel} has a ## Decided heading but is not listed in AGENTS.md`,
			);
		}
	}
	return true;
}

async function loadLocalLinkTargets(sourceRel, text, files) {
	for (const href of markdownHrefs(text)) {
		if (isAbsoluteOrSchemeHref(href)) continue;
		const resolved = resolveLocalHref(sourceRel, href);
		if (resolved.error) continue;
		const rel = resolved.rel;
		if (rel === ".." || rel.startsWith("../") || files.has(rel)) continue;
		const kind = await pathKind(rel);
		files.set(rel, kind === "file" ? await readText(rel) : null);
	}
}

async function checkDecisionsIndex() {
	if ((await pathKind("docs/DECISIONS.md")) !== "file") return;
	const indexText = await readText("docs/DECISIONS.md");
	const files = new Map();
	await loadLocalLinkTargets("docs/DECISIONS.md", indexText, files);
	errors.push(...decisionLinkErrors(indexText, files));
}

async function checkFrontDoors(rootText) {
	const frontDoorFiles = new Map();
	for (const rel of FRONT_DOORS) {
		if ((await pathKind(rel)) !== "file") continue;
		const text = rel === "AGENTS.md" ? rootText : await readText(rel);
		frontDoorFiles.set(rel, text);
		await loadLocalLinkTargets(rel, text, frontDoorFiles);
		errors.push(...localMarkdownLinkErrors(rel, text, frontDoorFiles));
	}
}

async function main() {
	const rootText = await requireRootAgentsText();
	if (rootText === null) {
		printAndExit();
		return;
	}

	errors.push(
		...physicalLineCountErrors("AGENTS.md", rootText, ROOT_AGENTS_MAX),
	);
	await checkAgentsFiles(rootText);

	const listed = listedDocsPaths(rootText);
	await checkListedDocs(listed);
	if (!(await checkDecidedDocsListed(listed))) {
		printAndExit();
		return;
	}

	await checkDecisionsIndex();
	await checkFrontDoors(rootText);
	printAndExit();
}

function printAndExit() {
	if (errors.length === 0) {
		console.log("check-agents-md: ok");
		process.exit(0);
	}
	console.error("check-agents-md: failed");
	for (const error of errors) {
		console.error(`- ${error}`);
	}
	process.exit(1);
}

const isMain =
	process.argv[1] !== undefined &&
	resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);

if (isMain) await main();
