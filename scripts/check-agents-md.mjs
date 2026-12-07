#!/usr/bin/env bun
/**
 * Guardrail for AGENTS.md size, line length, and docs topic index.
 * No dependencies. Exit 1 with clear messages on violation.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT_AGENTS_MAX = 30;
const NESTED_AGENTS_MAX = 40;
const LINE_MAX = 120;
const errors = [];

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

function hasDecidedHeading(text) {
	return /^## Decided(?:\s|$)/m.test(text);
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
	let rootStat;
	try {
		rootStat = await stat(rootAgentsPath);
	} catch {
		errors.push("root AGENTS.md is missing");
		printAndExit();
		return;
	}
	if (!rootStat.isFile()) {
		errors.push("root AGENTS.md is not a file");
		printAndExit();
		return;
	}

	const rootText = await readFile(rootAgentsPath, "utf8");
	const rootLines = physicalLines(rootText);
	if (rootLines.length > ROOT_AGENTS_MAX) {
		errors.push(
			`root AGENTS.md has ${rootLines.length} physical lines (max ${ROOT_AGENTS_MAX}; blanks count)`,
		);
	}

	const agentsFiles = await collectAgentsFiles(ROOT);
	for (const file of agentsFiles) {
		const rel = relative(ROOT, file) || "AGENTS.md";
		const text = file === rootAgentsPath ? rootText : await readFile(file, "utf8");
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
		try {
			await stat(join(ROOT, path));
		} catch {
			errors.push(`AGENTS.md lists ${path}, but that file does not exist`);
		}
	}

	const docsDir = join(ROOT, "docs");
	let docsEntries = [];
	try {
		docsEntries = await readdir(docsDir, { withFileTypes: true });
	} catch {
		errors.push("docs/ directory is missing");
		printAndExit();
		return;
	}

	for (const entry of docsEntries) {
		if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
		const rel = `docs/${entry.name}`;
		const text = await readFile(join(docsDir, entry.name), "utf8");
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
