// Fails when a PR body lacks the intent downstream PR automation needs.
// Usage: bun scripts/open-pr/check-pr-body.ts <file|-> [--json]
//        bun scripts/open-pr/check-pr-body.ts --pr <number|url> [--json]
import { globBullets, labeledValue } from "./field";
import { flag } from "./flag";

const REQUIRED = ["Context", "Scope", "Summary", "Test plan"] as const;

export type Parsed = {
  sections: Record<string, string>;
  closes: number[];
  goal: string | null;
  docs: string | null;
  globs: string[];
};
export type Result = { ok: boolean; errors: string[]; parsed: Parsed };

const CLOSE_WORD = /^(?:closes?|closed|fixes|fixed|fix|resolves?|resolved)$/i;
const WORD = /\b[A-Za-z]+\b/g;
const WHOLE_REPO = new Set(["*", "**", "**/*", "./**", "."]);

function isSpace(c: string | undefined): boolean {
  return c === " " || c === "\t" || c === "\n" || c === "\r";
}

function stripHtmlComments(body: string): string {
  let out = "";
  let i = 0;
  while (i < body.length) {
    const start = body.indexOf("<!--", i);
    if (start < 0) return out + body.slice(i);
    out += body.slice(i, start);
    const end = body.indexOf("-->", start + 4);
    if (end < 0) return out;
    i = end + 3;
  }
  return out;
}

function isFence(line: string): boolean {
  const t = line.trimStart();
  return t.startsWith("```") || t.startsWith("~~~");
}

function sectionHeading(line: string): string | null {
  if (!line.startsWith("##")) return null;
  if (line[2] !== " " && line[2] !== "\t") return null;
  let rest = line.slice(3);
  while (rest.endsWith("#") || rest.endsWith(" ") || rest.endsWith("\t")) rest = rest.slice(0, -1);
  rest = rest.trim();
  return rest ? rest.toLowerCase() : null;
}

function skipCloseSep(s: string): number | null {
  let i = 0;
  while (isSpace(s[i])) i++;
  if (s[i] === ":") {
    i++;
    while (isSpace(s[i])) i++;
  }
  if (i === 0) return null;
  if (s[0] === ":" && i === 1) return null;
  return i;
}

function isRepoChar(c: string): boolean {
  return (c >= "A" && c <= "Z") || (c >= "a" && c <= "z") || (c >= "0" && c <= "9") || c === "_" || c === "." || c === "-";
}

function repoPrefixOk(prefix: string): boolean {
  const slash = prefix.indexOf("/");
  if (slash <= 0 || slash !== prefix.lastIndexOf("/")) return false;
  const owner = prefix.slice(0, slash);
  const repo = prefix.slice(slash + 1);
  if (!owner || !repo) return false;
  for (const c of owner) if (!isRepoChar(c)) return false;
  for (const c of repo) if (!isRepoChar(c)) return false;
  return true;
}

function digitsFrom(s: string, from: number): number | null {
  let n = "";
  for (let j = from; j < s.length; j++) {
    const c = s[j];
    if (c < "0" || c > "9") break;
    n += c;
  }
  return n ? Number(n) : null;
}

function findCloses(text: string): number[] {
  const out: number[] = [];
  for (const m of text.matchAll(WORD)) {
    if (!CLOSE_WORD.test(m[0])) continue;
    const rest = text.slice(m.index + m[0].length);
    const i = skipCloseSep(rest);
    if (i == null) continue;
    const hash = rest.indexOf("#", i);
    if (hash < 0) continue;
    const prefix = rest.slice(i, hash);
    if (prefix && !repoPrefixOk(prefix)) continue;
    const n = digitsFrom(rest, hash + 1);
    if (n != null) out.push(n);
  }
  return out;
}

export function splitSections(body: string): Record<string, string> {
  const text = stripHtmlComments(body);
  const out: Record<string, string[]> = {};
  let current: string | null = null;
  let inFence = false;
  for (const line of text.split(/\r?\n/)) {
    if (isFence(line)) inFence = !inFence;
    const h = !inFence ? sectionHeading(line) : null;
    if (h) {
      current = h;
      out[current] ??= [];
    } else if (current) out[current].push(line);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join("\n").trim()]));
}

function missingSections(sections: Record<string, string>): string[] {
  const errors: string[] = [];
  for (const name of REQUIRED) {
    const text = sections[name.toLowerCase()];
    if (text === undefined) errors.push("missing section: ## " + name);
    else if (text === "") errors.push("empty section: ## " + name);
  }
  return errors;
}

function parseContext(context: string): { closes: number[]; goal: string | null; docs: string | null; errors: string[] } {
  const closes = findCloses(context);
  const goal = labeledValue(context, "goal");
  const docs = labeledValue(context, "docs");
  const errors: string[] = [];
  if (!context) return { closes, goal, docs, errors };
  if (closes.length === 0) errors.push("Context: needs at least one 'Closes #N'");
  if (!goal) errors.push("Context: needs a 'Goal: ...' line");
  if (!docs) errors.push("Context: needs a 'Docs: ...' line (docs/ links or 'none')");
  else if (!/docs\//i.test(docs) && !/^none\b/i.test(docs)) {
    errors.push("Context: 'Docs:' must link a docs/ path or say 'none'");
  }
  return { closes, goal, docs, errors };
}

function parseScope(scope: string): { globs: string[]; errors: string[] } {
  const globs = globBullets(scope);
  const errors: string[] = [];
  if (scope && globs.length === 0) errors.push("Scope: list at least one glob as a bullet, like - `src/lib/**`");
  for (const g of globs) if (WHOLE_REPO.has(g)) errors.push("Scope: glob '" + g + "' matches the whole repo");
  return { globs, errors };
}

export function checkBody(body: string): Result {
  const sections = splitSections(body);
  const ctx = parseContext(sections["context"] ?? "");
  const sc = parseScope(sections["scope"] ?? "");
  const errors = [...missingSections(sections), ...ctx.errors, ...sc.errors];
  return { ok: errors.length === 0, errors, parsed: { sections, closes: ctx.closes, goal: ctx.goal, docs: ctx.docs, globs: sc.globs } };
}

function readPr(pr: string): string {
  const r = Bun.spawnSync(["gh", "pr", "view", pr, "--json", "body", "-q", ".body"]);
  if (r.exitCode !== 0) throw new Error("gh pr view failed: " + r.stderr.toString().split("\n")[0]);
  return r.stdout.toString();
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const pr = flag(args, "--pr");
  const rest = args.filter((a) => !a.startsWith("--") && a !== pr);
  let body: string;
  if (pr) body = readPr(pr);
  else if (rest[0] && rest[0] !== "-") body = await Bun.file(rest[0]).text();
  else body = await Bun.stdin.text();
  const r = checkBody(body);
  if (args.includes("--json")) console.log(JSON.stringify({ ok: r.ok, errors: r.errors, closes: r.parsed.closes, globs: r.parsed.globs, goal: r.parsed.goal, docs: r.parsed.docs }));
  else if (r.ok) console.log("ok: closes #" + r.parsed.closes.join(", #") + "; " + r.parsed.globs.length + " scope glob(s)");
  else for (const e of r.errors) console.log(e);
  process.exit(r.ok ? 0 : 1);
}
