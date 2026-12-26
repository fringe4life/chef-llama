#!/usr/bin/env bun
// Blast radius for one PR. Writes the door and blast labels itself; the agent never picks them.
// Caller files come from type-aware Fallow (fallow + fallow-type-aware):
//   fallow dead-code --trace-file <changed file> --format json                  (lists its exports)
//   fallow dead-code --symbol-impact <changed file>:<export> --type-aware --format json  (direct consumers)
// Usage: bun scripts/babysit-pr/blast-radius.ts --pr <number|url> [--repo <dir>] [--base <ref>] [--dry-run] [--json]
//        bun scripts/babysit-pr/blast-radius.ts --base <ref> [--body <file>] [--repo <dir>] [--dry-run] [--json]
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { matchesAny } from "./glob";
import { classify, DEFAULTS, parseConfig, type Tier, type TierConfig } from "./risk-tier";
import { splitSections } from "../open-pr/check-pr-body";

export type Size = "small" | "medium" | "high";
export type Door = "one-way" | "two-way";
export type Run = (cmd: string[]) => { code: number; out: string; err: string };

export const DOOR_LABELS: Record<Door, string> = { "one-way": "door:one-way", "two-way": "door:two-way" };
export const SIZE_LABELS: Record<Size, string> = { small: "blast:small", medium: "blast:medium", high: "blast:high" };
export const ALL_LABELS = [...Object.values(DOOR_LABELS), ...Object.values(SIZE_LABELS)];

// Draft defaults; Coinnich can change them. Count = caller files outside ## Scope.
export const SIZE_DEFAULTS = { mediumFrom: 1, highFrom: 5 };
export function sizeOf(outsideCallers: number): Size {
  if (outsideCallers >= SIZE_DEFAULTS.highFrom) return "high";
  if (outsideCallers >= SIZE_DEFAULTS.mediumFrom) return "medium";
  return "small";
}

const SOURCE = /\.(?:[cm]?[jt]sx?|svelte|vue|astro)$/;
const TEST = /(?:^|\/)(?:tests?|__tests__|e2e)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/;

export function agentDoor(body: string): Door | null {
  const m = /^\s*(?:[-*]\s*)?(?:\*\*)?door(?:\*\*)?\s*:\s*(one-way|two-way)\b/im.exec(body);
  return m ? (m[1].toLowerCase() as Door) : null;
}

export function scopeGlobs(body: string): string[] {
  const scope = splitSections(body)["scope"] ?? "";
  return [...scope.matchAll(/^\s*[-*]\s+`([^`]+)`/gm)].map((m) => m[1].trim());
}

export function doorOf(changed: string[], body: string, cfg: TierConfig): { door: Door; reason: string } {
  const hit = changed.map((f) => [f, matchesAny(f, cfg.high)] as const).find(([, g]) => g);
  if (hit) return { door: "one-way", reason: hit[0] + " matches high path " + hit[1] };
  const said = agentDoor(body);
  if (said) return { door: said, reason: "Door: " + said + " in the PR body" };
  return { door: "two-way", reason: "no high path and no Door line" };
}

export type Callers = { ok: true; files: string[]; skipped: string[] } | { ok: false; reason: string };

// Union of direct consumer files of every export in every changed source file,
// minus the changed files themselves and test files.
export function callerFiles(changed: string[], run: Run, repo: string): Callers {
  const changedSet = new Set(changed);
  const found = new Set<string>();
  const skipped: string[] = [];
  for (const file of changed.filter((f) => SOURCE.test(f))) {
    const t = run(["fallow", "dead-code", "--trace-file", file, "--format", "json", "--root", repo]);
    let exports: { name: string }[] = [];
    try {
      const j = JSON.parse(t.out);
      if (j?.error || !Array.isArray(j?.exports)) throw new Error(j?.message ?? "no exports list");
      exports = j.exports;
    } catch {
      skipped.push(file);
      continue;
    }
    for (const e of exports) {
      const r = run(["fallow", "dead-code", "--symbol-impact", file + ":" + e.name, "--type-aware", "--format", "json", "--root", repo]);
      let j: any;
      try { j = JSON.parse(r.out); } catch { return { ok: false, reason: "fallow symbol-impact gave no JSON for " + file + ":" + e.name }; }
      if (j?.error) return { ok: false, reason: "fallow symbol-impact failed for " + file + ":" + e.name + ": " + j.message };
      if (j?.identity?.mode !== "type-aware") return { ok: false, reason: "fallow did not run type-aware (is fallow-type-aware installed?)" };
      for (const c of j.direct_consumers ?? []) {
        const p = String(c.path);
        if (!changedSet.has(p) && !TEST.test(p)) found.add(p);
      }
    }
  }
  return { ok: true, files: [...found].sort(), skipped };
}

export function outsideScope(callers: string[], globs: string[]): string[] {
  if (globs.length === 0) return callers;
  return callers.filter((f) => !matchesAny(f, globs));
}

const RANK: Record<Tier, number> = { low: 0, medium: 1, high: 2 };
export function raiseTier(base: Tier, door: Door, outside: number, highPath: boolean): { tier: Tier; reason: string } {
  let floor: Tier = "low";
  const why: string[] = [];
  if (door === "one-way") { floor = "medium"; why.push("one-way"); }
  if (outside > 0) { floor = "medium"; why.push(outside + " caller file(s) outside Scope"); }
  if (highPath) { floor = "high"; why.push("high path"); }
  const tier = RANK[floor] > RANK[base] ? floor : base;
  return { tier, reason: tier === base ? "path tier " + base + " unchanged" : "raised from " + base + ": " + why.join(", ") };
}

export type Blast = {
  door: Door; doorReason: string;
  size: Size | null; outside: string[]; callers: string[] | null; callersNote: string | null; skipped: string[];
  tier: Tier; tierReason: string;
  labels: string[];
};

export function compute(input: { changed: string[]; body: string; cfg: TierConfig; callers: Callers }): Blast {
  const { door, reason: doorReason } = doorOf(input.changed, input.body, input.cfg);
  const highPath = input.changed.some((f) => matchesAny(f, input.cfg.high));
  const base = classify(input.changed, input.cfg).tier;
  let size: Size | null = null;
  let outside: string[] = [];
  let callers: string[] | null = null;
  let callersNote: string | null = null;
  if (input.callers.ok) {
    callers = input.callers.files;
    outside = outsideScope(callers, scopeGlobs(input.body));
    size = sizeOf(outside.length);
  } else callersNote = input.callers.reason;
  const t = raiseTier(base, door, outside.length, highPath);
  const labels = [DOOR_LABELS[door], ...(size ? [SIZE_LABELS[size]] : [])];
  return { door, doorReason, size, outside, callers, callersNote, skipped: input.callers.ok ? input.callers.skipped : [], tier: t.tier, tierReason: t.reason, labels };
}

// Labels to add and to remove so the PR carries exactly the computed door and blast labels.
export function labelDiff(current: string[], want: string[]): { add: string[]; remove: string[] } {
  const managed = ALL_LABELS.filter((l) => current.includes(l));
  return { add: want.filter((l) => !current.includes(l)), remove: managed.filter((l) => !want.includes(l)) };
}

const realRun: Run = (cmd) => {
  const r = Bun.spawnSync(cmd, { stderr: "pipe", stdout: "pipe" });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
};

function findFallow(repo: string): string | null {
  const local = join(repo, "node_modules", ".bin", "fallow");
  if (existsSync(local)) return local;
  return Bun.which("fallow");
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const val = (f: string) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
  const repo = resolve(val("--repo") ?? ".");
  const pr = val("--pr");
  const dry = args.includes("--dry-run");
  const json = args.includes("--json");

  let body = "";
  let changed: string[] = [];
  let current: string[] = [];
  let base = val("--base");
  if (pr) {
    const v = realRun(["gh", "pr", "view", pr, "--json", "body,labels,baseRefName,files"]);
    if (v.code !== 0) { console.error("blast-radius: gh pr view failed: " + v.err.split("\n")[0]); process.exit(2); }
    const j = JSON.parse(v.out);
    body = j.body ?? "";
    current = (j.labels ?? []).map((l: { name: string }) => l.name);
    base ??= j.baseRefName;
    changed = (j.files ?? []).map((f: { path: string }) => f.path);
  } else {
    if (!base) { console.error("usage: bun scripts/babysit-pr/blast-radius.ts (--pr <n> | --base <ref>) [--body <file>] [--dry-run] [--json]"); process.exit(2); }
    const d = realRun(["git", "-C", repo, "diff", "--name-only", base + "...HEAD"]);
    if (d.code !== 0) { console.error("blast-radius: git diff failed: " + d.err.split("\n")[0]); process.exit(2); }
    changed = d.out.split("\n").map((s) => s.trim()).filter(Boolean);
    if (val("--body")) body = await Bun.file(val("--body")!).text();
  }

  const cfgPath = join(repo, "docs/agents/pr-tiers.json");
  const cfg = existsSync(cfgPath) ? parseConfig(await Bun.file(cfgPath).text()) : DEFAULTS;

  const bin = findFallow(repo);
  let callers: Callers;
  if (!bin) callers = { ok: false, reason: "fallow not installed (needs fallow and fallow-type-aware)" };
  else {
    const st = realRun([bin, "type-aware", "status"]);
    callers = st.code !== 0 ? { ok: false, reason: "fallow-type-aware companion not available" } : callerFiles(changed, (cmd) => realRun([bin, ...cmd.slice(1)]), repo);
  }

  const b = compute({ changed, body, cfg, callers });
  const diff = pr ? labelDiff(current, b.labels) : { add: [], remove: [] };
  const applied: string[] = [];
  if (pr && !dry) {
    for (const l of diff.remove) { const r = realRun(["gh", "pr", "edit", pr, "--remove-label", l]); applied.push((r.code === 0 ? "removed " : "could not remove ") + l); }
    for (const l of diff.add) { const r = realRun(["gh", "pr", "edit", pr, "--add-label", l]); applied.push((r.code === 0 ? "added " : "could not add ") + l); }
  }

  if (json) console.log(JSON.stringify({ ...b, changed, current, ...diff, applied, dryRun: dry }));
  else {
    console.log("door: " + b.door + " (" + b.doorReason + ")");
    console.log(b.size ? "blast: " + b.size + " (" + b.outside.length + " caller file(s) outside Scope" + (b.outside.length ? ": " + b.outside.join(", ") : "") + ")" : "blast: unknown (" + b.callersNote + ")");
    console.log("tier: " + b.tier + " (" + b.tierReason + ")");
    if (b.skipped.length) console.log("note: fallow listed no exports for " + b.skipped.join(", ") + "; callers of those files are not counted");
    if (pr) console.log(dry ? "dry run: would add [" + diff.add.join(", ") + "] remove [" + diff.remove.join(", ") + "]" : applied.length ? "labels: " + applied.join("; ") : "labels: already correct");
  }
}
