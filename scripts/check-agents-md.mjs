#!/usr/bin/env bun
/**
 * Guardrail for AGENTS.md size, line length, and docs topic index.
 * No dependencies. Exit 1 with clear messages on violation.
 */
import { execFileSync } from "node:child_process";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT_AGENTS_MAX = 30;
const NESTED_AGENTS_MAX = 40;
const LINE_MAX = 120;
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
		return s.isFile() ? "file" : s.isDirectory() ? "dir" : "other";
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
		let entries = [];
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
	return paths;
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

/** True when a real (not fenced-code) line is a `## Decided` heading. */
function hasDecidedHeading(text) {
	let fence = null;
	for (const line of text.split("\n")) {
		const marker = fenceMarker(line);
		if (marker) {
			if (fence === null) {
				// A backtick fence's info string may not contain backticks.
				if (!(marker.char === "`" && marker.info.includes("`"))) {
					fence = { char: marker.char, length: marker.length };
				}
			} else if (
				marker.char === fence.char &&
				marker.length >= fence.length &&
				marker.info.trim() === ""
			) {
				fence = null;
			}
			continue;
		}
		if (
			fence === null &&
			line.startsWith("## Decided") &&
			(line.length === "## Decided".length || line["## Decided".length] === " ")
		) {
			return true;
		}
	}
	return false;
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

async function main() {
	const rootAgentsPath = join(ROOT, "AGENTS.md");
	const rootKind = await pathKind("AGENTS.md");
	if (rootKind === "missing") {
		errors.push(`root AGENTS.md is missing${STAGED ? " from the Git index" : ""}`);
		printAndExit();
		return;
	}
	if (rootKind !== "file") {
		errors.push("root AGENTS.md is not a file");
		printAndExit();
		return;
	}

	const rootText = await readText("AGENTS.md");
	const rootLines = physicalLines(rootText);
	if (rootLines.length > ROOT_AGENTS_MAX) {
		errors.push(
			`root AGENTS.md has ${rootLines.length} physical lines (max ${ROOT_AGENTS_MAX}; blanks count)`,
		);
	}

	const agentsFiles = await collectAgentsFiles(ROOT);
	for (const file of agentsFiles) {
		const rel = relative(ROOT, file) || "AGENTS.md";
		const text =
			file === rootAgentsPath
				? rootText
				: STAGED && INDEX.has(rel)
					? await readText(rel)
					: await readFile(file, "utf8");
		const lines = physicalLines(text);
		const isRoot = rel === "AGENTS.md";
		if (!isRoot && lines.length > NESTED_AGENTS_MAX) {
			errors.push(
				`${rel} has ${lines.length} physical lines (max ${NESTED_AGENTS_MAX}; blanks count)`,
			);
		}
		for (let i = 0; i < lines.length; i++) {
			if (lines[i].length > LINE_MAX) {
				errors.push(
					`${rel}:${i + 1} is ${lines[i].length} chars (max ${LINE_MAX})`,
				);
			}
		}
	}

	const listed = listedDocsPaths(rootText);
	for (const path of [...listed].sort((a, b) => a.localeCompare(b))) {
		const kind = await pathKind(path);
		if (kind === "missing") {
			errors.push(`AGENTS.md lists ${path}, but that file does not exist`);
		} else if (kind !== "file") {
			errors.push(`AGENTS.md lists ${path}, but that path is not a regular file`);
		}
	}

	const docsFiles = await listDocsMarkdown();
	if (docsFiles === null) {
		errors.push("docs/ directory is missing");
		printAndExit();
		return;
	}

	for (const rel of docsFiles) {
		const text = await readText(rel);
		if (hasDecidedHeading(text) && !listed.has(rel)) {
			errors.push(
				`${rel} has a ## Decided heading but is not listed in AGENTS.md`,
			);
		}
	}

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

await main();
