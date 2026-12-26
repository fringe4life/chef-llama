#!/usr/bin/env bun
// Idempotent init for PR babysit config, hold labels, and blast radius labels. Safe to run repeatedly.
// Usage: bun scripts/babysit-pr/init.ts [--repo <dir>] [--github <owner/name>]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { flag } from "../open-pr/flag";
import { DEFAULTS } from "./risk-tier";
import { seedLabels } from "./labels";

export type Run = (cmd: string[]) => { code: number; out: string; err: string };

export const CONFIG_PATH = "docs/agents/pr-tiers.json";


const realRun: Run = (cmd) => {
  const r = Bun.spawnSync(cmd);
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
};

function inferGithub(repo: string, run: Run = realRun): string | undefined {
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

  logs.push(...seedLabels(run, github));
  return logs;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  for (const line of initRepo({ repo: flag(args, "--repo") ?? ".", github: flag(args, "--github") })) {
    console.log(line);
  }
}
