#!/usr/bin/env bun
/**
 * Husky commit-identity helpers. prepare-commit-msg writes the single
 * Co-authored-by trailer; commit-msg rejects Proton Mail domains and
 * verifies bot author/committer plus that trailer (local backup of
 * checks/identity). Never print a personal address.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_TRAILER =
	"Co-authored-by: Coinnich <chefllamanz@gmail.com>";
export const BOT_NAME = "fringe4life";
export const BOT_EMAIL = "9681404+fringe4life@users.noreply.github.com";

const GIT_BIN = "/usr/bin/git";
const CO_AUTHOR_RE = /^co-authored-by:\s+/i;
const PREPARE_SOURCES = new Set([
	"",
	"message",
	"template",
	"merge",
	"squash",
	"commit",
]);

export function hasProtonMailDomain(value) {
	const text = String(value ?? "");
	const lower = text.toLowerCase();
	// checks/identity personal-address matches this token anywhere, any case.
	if (lower.includes("protonmail")) return true;
	return /@(?:proton\.me|pm\.me)(?![a-z0-9.-])/i.test(text);
}

function visibleLines(message) {
	return String(message ?? "")
		.split("\n")
		.filter((line) => !line.startsWith("#"));
}

function visibleBody(message) {
	return visibleLines(message)
		.filter((line) => line.trim() !== "")
		.join("\n");
}

function isCoAuthorLine(line) {
	return CO_AUTHOR_RE.test(line.trim());
}

function trailerLines(message) {
	return visibleLines(message)
		.map((line) => line.trim())
		.filter((line) => isCoAuthorLine(line));
}

function keepTrailerLine(line, seenRequired) {
	if (line.startsWith("#") || !isCoAuthorLine(line)) {
		return { line, seenRequired };
	}
	if (line.trim() === REQUIRED_TRAILER && !seenRequired) {
		return { line: REQUIRED_TRAILER, seenRequired: true };
	}
	return { line: null, seenRequired };
}

function stripExtraTrailers(message) {
	const kept = [];
	let seenRequired = false;
	for (const line of message.split("\n")) {
		const next = keepTrailerLine(line, seenRequired);
		seenRequired = next.seenRequired;
		if (next.line !== null) kept.push(next.line);
	}
	while (kept.length > 0 && kept.at(-1) === "") kept.pop();
	return { kept, seenRequired };
}

function withRequiredTrailer(kept) {
	const commentAt = kept.findIndex((line) => line.startsWith("#"));
	const insertAt = commentAt === -1 ? kept.length : commentAt;
	const before = kept.slice(0, insertAt);
	const after = kept.slice(insertAt);
	if (before.length > 0 && before.at(-1) !== "") before.push("");
	before.push(REQUIRED_TRAILER);
	if (after.length > 0 && after[0] !== "") before.push("");
	return `${[...before, ...after].join("\n")}\n`;
}

function finalizeMessage(kept) {
	const body = kept.join("\n");
	return body.endsWith("\n") ? body : `${body}\n`;
}

export function prepareCommitMessage(message, source = "") {
	const src = source ?? "";
	const original = String(message ?? "");
	if (!PREPARE_SOURCES.has(src) || visibleBody(original) === "") {
		return original;
	}
	const { kept, seenRequired } = stripExtraTrailers(original);
	if (!seenRequired) return withRequiredTrailer(kept);
	return finalizeMessage(kept);
}

function gitVar(name) {
	try {
		return execFileSync(GIT_BIN, ["var", name], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		}).trim();
	} catch {
		return "";
	}
}

function parseIdent(ident) {
	const match = /^(.*) <([^>]*)>/.exec(ident);
	if (!match) return { name: "", email: "" };
	return { name: match[1], email: match[2] };
}

function readGitIdentity(env = process.env) {
	const author = parseIdent(gitVar("GIT_AUTHOR_IDENT"));
	const committer = parseIdent(gitVar("GIT_COMMITTER_IDENT"));
	return {
		authorName: env.GIT_AUTHOR_NAME || author.name,
		authorEmail: env.GIT_AUTHOR_EMAIL || author.email,
		committerName: env.GIT_COMMITTER_NAME || committer.name,
		committerEmail: env.GIT_COMMITTER_EMAIL || committer.email,
	};
}

export function checkCommitMessage(message, identity) {
	const errors = [];
	const fields = [
		identity.authorName,
		identity.authorEmail,
		identity.committerName,
		identity.committerEmail,
		message,
	];
	if (fields.some((field) => hasProtonMailDomain(field))) {
		errors.push(
			"Proton Mail domain is not allowed in author, committer, or message",
		);
	}
	if (
		identity.authorEmail !== BOT_EMAIL ||
		identity.committerEmail !== BOT_EMAIL
	) {
		errors.push("author and committer must use the bot noreply address");
	}
	if (identity.authorName !== BOT_NAME || identity.committerName !== BOT_NAME) {
		errors.push("author and committer must use the bot name");
	}
	const trailers = trailerLines(message);
	if (trailers.length === 0) {
		errors.push("missing the required Co-authored-by trailer");
	} else if (trailers.length !== 1) {
		errors.push("expected exactly one Co-authored-by trailer");
	} else if (trailers[0] !== REQUIRED_TRAILER) {
		errors.push("Co-authored-by trailer is not the required single trailer");
	}
	return errors;
}

function usageAndExit() {
	console.error(
		"usage: bun scripts/commit-identity.mjs prepare-commit-msg <file> [source] [sha]",
	);
	console.error(
		"       bun scripts/commit-identity.mjs commit-msg <file>",
	);
	process.exit(1);
}

function allowedHookFileName(file) {
	const name = basename(String(file ?? ""));
	if (name === "COMMIT_EDITMSG") return "COMMIT_EDITMSG";
	if (name === "MERGE_MSG") return "MERGE_MSG";
	if (name === "SQUASH_MSG") return "SQUASH_MSG";
	return null;
}

function hookMessagePath(name) {
	try {
		const gitPath = execFileSync(GIT_BIN, ["rev-parse", "--git-path", name], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		}).trim();
		return resolve(gitPath);
	} catch {
		console.error("commit-identity: not a git directory");
		process.exit(1);
	}
}

function runPrepare(name, source) {
	const messageFile = hookMessagePath(name);
	const current = readFileSync(messageFile, "utf8");
	const next = prepareCommitMessage(current, source ?? "");
	if (next !== current) writeFileSync(messageFile, next);
}

function runCommitMsg(name) {
	const message = readFileSync(hookMessagePath(name), "utf8");
	const errors = checkCommitMessage(message, readGitIdentity());
	if (errors.length === 0) return;
	console.error("commit-msg: identity check failed");
	for (const error of errors) console.error(`- ${error}`);
	process.exit(1);
}

const isMain =
	process.argv[1] !== undefined &&
	resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);

if (isMain) {
	const [, , command, file, source] = process.argv;
	const name = allowedHookFileName(file);
	if (!command || !file) usageAndExit();
	if (name === null) {
		console.error("commit-identity: commit message file name is not allowed");
		process.exit(1);
	}
	if (command === "prepare-commit-msg") runPrepare(name, source);
	else if (command === "commit-msg") runCommitMsg(name);
	else usageAndExit();
}
