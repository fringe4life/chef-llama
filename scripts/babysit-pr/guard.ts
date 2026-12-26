// Fix-run guard for PR babysit. Decides whether this run may start or push.
// Reads GitHub PR state (gh) and, when given, the team-queue fix-run guard state.
// Usage:
//   bun scripts/babysit-pr/guard.ts --pr <number> [--repo <owner/name>] [--phase start|push]
//     [--run-id <id>] [--guard-json <file|->]
// --guard-json is the result of @fringe4life/team-queue/prs getInFlightFixRun (or inspect-pr's fixRun),
// passed in by the caller because this script has no Kody access.
// Prints one JSON line { proceed, reason, headSha, runId } and exits 0 to proceed, 3 to stop.
import { readFileSync } from "node:fs";
import { flag } from "../open-pr/flag";

export type GuardView = {
  state?: string | null;
  headSha?: string | null;
  inFlight?: { runId: string; headSha: string } | null;
  terminal?: boolean;
} | null;

export type PrView = { state: string; merged?: boolean; headSha: string };

export type GuardDecision = { proceed: boolean; reason: string; headSha: string; runId: string | null };

export function decideGuard(input: {
  pr: PrView;
  guard?: GuardView;
  runId?: string | null;
  phase?: "start" | "push";
  startHeadSha?: string | null;
}): GuardDecision {
  const headSha = input.pr.headSha.toLowerCase();
  const runId = input.runId ?? null;
  const state = input.pr.state.toUpperCase();
  if (input.pr.merged || state === "MERGED") return { proceed: false, reason: "already-merged", headSha, runId };
  if (state === "CLOSED") return { proceed: false, reason: "already-closed", headSha, runId };
  const g = input.guard ?? null;
  if (g?.terminal || g?.state === "merged" || g?.state === "closed") {
    return { proceed: false, reason: g?.state === "closed" ? "already-closed" : "already-merged", headSha, runId };
  }
  if (input.phase === "push" && input.startHeadSha && input.startHeadSha.toLowerCase() !== headSha) {
    return { proceed: false, reason: "head-changed", headSha, runId };
  }
  const held = g?.inFlight ?? null;
  if (held && held.headSha.toLowerCase() === headSha && (!runId || held.runId !== runId)) {
    return { proceed: false, reason: "in-flight", headSha, runId };
  }
  if (input.phase === "push" && runId && held && held.runId !== runId) {
    return { proceed: false, reason: "lost-claim", headSha, runId };
  }
  if (input.phase === "push" && runId && g && !held) {
    return { proceed: false, reason: "claim-released", headSha, runId };
  }
  return { proceed: true, reason: "ok", headSha, runId };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const pr = flag(args, "--pr");
  if (!pr || !/^\d+$/.test(pr)) {
    console.error("usage: bun scripts/babysit-pr/guard.ts --pr <number> [--repo <owner/name>] [--phase start|push] [--run-id <id>] [--start-head <sha>] [--guard-json <file|->]");
    process.exit(2);
  }
  const repo = flag(args, "--repo");
  const cmd = ["gh", "pr", "view", pr, "--json", "state,mergedAt,headRefOid", ...(repo ? ["--repo", repo] : [])];
  const r = Bun.spawnSync(cmd);
  if (r.exitCode !== 0) {
    console.error("guard: could not read PR: " + r.stderr.toString().trim().split("\n")[0]);
    process.exit(2);
  }
  const view = JSON.parse(r.stdout.toString()) as { state: string; mergedAt: string | null; headRefOid: string };
  const guardPath = flag(args, "--guard-json");
  let guard: GuardView = null;
  if (guardPath) {
    const text = guardPath === "-" ? readFileSync(0, "utf8") : readFileSync(guardPath, "utf8");
    const parsed = JSON.parse(text) as GuardView & { fixRun?: GuardView };
    guard = parsed && "fixRun" in parsed && parsed.fixRun !== undefined ? parsed.fixRun : parsed;
  }
  const phase = flag(args, "--phase") === "push" ? "push" : "start";
  const decision = decideGuard({
    pr: { state: view.state, merged: !!view.mergedAt || view.state === "MERGED", headSha: view.headRefOid },
    guard,
    runId: flag(args, "--run-id") ?? null,
    phase,
    startHeadSha: flag(args, "--start-head") ?? null,
  });
  console.log(JSON.stringify(decision));
  process.exit(decision.proceed ? 0 : 3);
}
