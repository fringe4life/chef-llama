#!/usr/bin/env bun
// Idempotent init for PR babysit config, hold labels, and blast radius labels. Safe to run repeatedly.
// Usage: bun scripts/babysit-pr/init.ts [--repo <dir>] [--github <owner/name>]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DEFAULTS } from "./risk-tier";

export type Run = (cmd: string[]) => { code: number; out: string; err: string };

export const CONFIG_PATH = "docs/agents/pr-tiers.json";
export const LABELS = [
  { name: "needs-ruling", description: "PR requires a human ruling between options", color: "D93F0B" },
  { name: "needs-clarity", description: "PR intent, scope, or linked docs are unclear", color: "FBCA04" },
  // Blast radius labels, written only by scripts/babysit-pr/blast-radius.ts.
  { name: "door:one-way", description: "Blast radius: hard to reverse after merge", color: "B60205" },
  { name: "door:two-way", description: "Blast radius: easy to reverse after merge", color: "0E8A16" },
  { name: "blast:small", description: "Blast radius: no caller files outside Scope", color: "C2E0C6" },
  { name: "blast:medium", description: "Blast radius: 1 to 4 caller files outside Scope", color: "FBCA04" },
  { name: "blast:high", description: "Blast radius: 5 or more caller files outside Scope", color: "D93F0B" },
] as const;

const realRun: Run = (cmd) => {
  const r = Bun.spawnSync(cmd);
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
};

export function inferGithub(repo: string, run: Run = realRun): string | undefined {
  const r = run(["git", "-C", repo, "remote", "get-url", "origin"]);
  if (r.code !== 0) return undefined;
  const m = r.out.trim().match(/github\.com[:/]([^/]+)\/([^/\s]+?)(?:\.git)?\/?$/);
  return m ? m[1] + "/" + m[2] : undefined;
}

export function initRepo(opts: { repo: string; github?: string; run?: Run }): string[] {
  const run = opts.run ?? realRun;
  const repo = resolve(opts.repo);
  const logs: string[] = [];

  const configFull = join(repo, CONFIG_PATH);
  if (existsSync(configFull)) {
    logs.push(CONFIG_PATH + ": exists, left unchanged");
  } else {
    mkdirSync(dirname(configFull), { recursive: true });
    writeFileSync(configFull, JSON.stringify(DEFAULTS, null, 2) + "\n", { flag: "wx" });
    logs.push(CONFIG_PATH + ": created");
  }

  const github = opts.github ?? inferGithub(repo, run);
  if (!github) {
    logs.push("note: no GitHub repo given or inferred; label check skipped (pass --github <owner/name>)");
    return logs;
  }

  const auth = run(["gh", "auth", "status"]);
  if (auth.code !== 0) {
    logs.push("note: gh is not authenticated; labels not ensured on " + github + ". Run gh auth login, then rerun.");
    return logs;
  }

  for (const label of LABELS) {
    const r = run([
      "gh", "label", "create", label.name,
      "--repo", github,
      "--description", label.description,
      "--color", label.color,
      "--force",
    ]);
    if (r.code !== 0) {
      logs.push('note: could not ensure label "' + label.name + '" on ' + github + ": " + r.err.trim().split("\n")[0]);
    } else {
      logs.push('label "' + label.name + '": ensured on ' + github);
    }
  }
  return logs;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  for (const line of initRepo({ repo: opt("--repo") ?? ".", github: opt("--github") })) {
    console.log(line);
  }
}
