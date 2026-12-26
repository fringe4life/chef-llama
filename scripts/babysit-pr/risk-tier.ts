// Classify a PR's changed files: low, medium or high.
// high: any file matches a high glob. low: every file matches the low allowlist. Everything else: medium.
// Usage: bun scripts/babysit-pr/risk-tier.ts [--config docs/agents/pr-tiers.json] (--pr <n> | --base <ref> | <files...> | stdin)
import { matchesAny } from "./glob";

export type TierConfig = { low: string[]; high: string[] };
export type Tier = "low" | "medium" | "high";

export const DEFAULTS: TierConfig = {
  low: ["docs/**", "*.md", ".kombai/canvas/**", "design/**"],
  high: [
    ".github/workflows/**",
    "scripts/**",
    "**/scripts/**",
    "**/auth/**",
    "**/migrations/**",
    "package.json",
    "wrangler.*",
    "alchemy.*",
  ],
};

export function classify(files: string[], cfg: TierConfig = DEFAULTS): { tier: Tier; reason: string } {
  if (files.length === 0) return { tier: "medium", reason: "no changed files listed" };
  for (const f of files) {
    const hit = matchesAny(f, cfg.high);
    if (hit) return { tier: "high", reason: f + " matches " + hit };
  }
  const outside = files.find((f) => !matchesAny(f, cfg.low));
  if (outside) return { tier: "medium", reason: outside + " is outside the low allowlist" };
  return { tier: "low", reason: "all " + files.length + " file(s) match the low allowlist" };
}

export function parseConfig(raw: string): TierConfig {
  const j = JSON.parse(raw) as Partial<TierConfig>;
  for (const k of ["low", "high"] as const) {
    const v = j[k];
    if (v !== undefined && !(Array.isArray(v) && v.every((s) => typeof s === "string"))) throw new Error("pr-tiers: '" + k + "' must be an array of globs");
  }
  return { low: j.low ?? DEFAULTS.low, high: j.high ?? DEFAULTS.high };
}

function sh(cmd: string[]): string {
  const r = Bun.spawnSync(cmd);
  if (r.exitCode !== 0) throw new Error(cmd.join(" ") + ": " + r.stderr.toString().split("\n")[0]);
  return r.stdout.toString();
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const val = (flag: string) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
  const cfgPath = val("--config") ?? "docs/agents/pr-tiers.json";
  const cfgFile = Bun.file(cfgPath);
  const cfg = (await cfgFile.exists()) ? parseConfig(await cfgFile.text()) : DEFAULTS;
  const skip = new Set(["--config", "--pr", "--base"].flatMap((f) => (args.includes(f) ? [args.indexOf(f), args.indexOf(f) + 1] : [])));
  const positional = args.filter((_, i) => !skip.has(i));
  let text: string;
  if (val("--pr")) text = sh(["gh", "pr", "diff", val("--pr")!, "--name-only"]);
  else if (val("--base")) text = sh(["git", "diff", "--name-only", val("--base") + "...HEAD"]);
  else if (positional.length) text = positional.join("\n");
  else text = await Bun.stdin.text();
  const r = classify(text.split("\n").map((s) => s.trim()).filter(Boolean), cfg);
  console.log(r.tier + ": " + r.reason);
}
