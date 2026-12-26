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

const FENCE = /^[ \t]*(?:```|~~~)/;
const HEADING = /^##[ \t]+(.+?)[ \t]*#*[ \t]*$/;
const CLOSES = /\b(?:closed|closes|close|fixed|fixes|fix|resolved|resolves|resolve)(?::[ \t]+|[ \t]+)(?:[\w.-]+\/[\w.-]+)?#(\d+)/gi;
const WHOLE_REPO = new Set(["*", "**", "**/*", "./**", "."]);

export function splitSections(body: string): Record<string, string> {
  const text = body.replace(/<!--[\s\S]*?-->/g, "");
  const out: Record<string, string[]> = {};
  let current: string | null = null;
  let inFence = false;
  for (const line of text.split(/\r?\n/)) {
    if (FENCE.test(line)) inFence = !inFence;
    const h = !inFence ? HEADING.exec(line) : null;
    if (h) {
      current = h[1].trim().toLowerCase();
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
  const closes = [...context.matchAll(CLOSES)].map((m) => Number(m[1]));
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
