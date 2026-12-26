#!/usr/bin/env bun
// Pick the next queued Draft PR to promote, by the team-queue order:
//   1. priority copied from the work item: urgent > high > normal > low
//   2. aged first: a Draft waiting longer than 1 day goes ahead of younger Drafts of the same priority,
//      oldest aged Draft first
//   3. smaller blast radius first: small, medium, high (missing blast label sorts as high)
//   4. smaller PR size first: lines added plus deleted (missing size sorts last)
//   5. oldest first (queuedAt)
// Eligible: waiting Draft, not blocked (no needs-ruling / needs-clarity), base is the default branch,
// and its work item is not blockedBy unfinished work. Blast radius never sets priority; it only breaks ties.
// Usage: bun scripts/see-pr-through/pick-next.ts <entries.json|-> [--json] [--now <iso>] [--age-days <n>]
// Age is measured from queuedAt to now. Default age limit: 1 day.
// Entry: { pr, state: "waiting"|"ready"|"merged"|"closed", draft, blocked?, baseIsDefault?, blockedByOpen?, priority?, blast?, linesChanged?, queuedAt }
import { flag } from "../open-pr/flag";

export type Priority = "low" | "normal" | "high" | "urgent";
export type Entry = {
  pr: number;
  state: "waiting" | "ready" | "merged" | "closed";
  draft: boolean;
  blocked?: boolean;
  baseIsDefault?: boolean;
  blockedByOpen?: boolean;
  priority?: Priority;
  blast?: "small" | "medium" | "high" | null;
  linesChanged?: number | null;
  queuedAt: string;
};

const PRIORITY: Record<Priority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
const SIZE = { small: 0, medium: 1, high: 2 } as const;
const AGE_LIMIT_DAYS = 1;
const DAY_MS = 86_400_000;

function ineligibility(e: Entry): string | undefined {
  if (e.state !== "waiting") return "state " + e.state;
  if (!e.draft) return "not a Draft";
  if (e.blocked) return "blocked (needs-ruling or needs-clarity)";
  if (e.baseIsDefault === false) return "base is not the default branch";
  if (e.blockedByOpen) return "work item blockedBy unfinished work";
  return undefined;
}

function sortKey(e: Entry, now: number, ageDays: number): number[] {
  const queued = Date.parse(e.queuedAt);
  const aged = now - queued > ageDays * DAY_MS ? 1 : 0;
  return [
    PRIORITY[e.priority ?? "normal"],
    1 - aged,
    aged ? queued : 0,
    SIZE[e.blast ?? "high"],
    e.linesChanged ?? Number.POSITIVE_INFINITY,
    queued,
    e.pr,
  ];
}

function compareKeys(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    if (d) return d;
  }
  return 0;
}

export function pickNext(entries: Entry[], now = Date.now(), ageDays = AGE_LIMIT_DAYS): { pick: Entry | null; order: number[]; skipped: { pr: number; reason: string }[] } {
  const skipped: { pr: number; reason: string }[] = [];
  const waiting: Entry[] = [];
  for (const e of entries) {
    const why = ineligibility(e);
    if (!why) waiting.push(e);
    else if (e.state === "waiting") skipped.push({ pr: e.pr, reason: why });
  }
  waiting.sort((a, b) => compareKeys(sortKey(a, now, ageDays), sortKey(b, now, ageDays)));
  return { pick: waiting[0] ?? null, order: waiting.map((e) => e.pr), skipped };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  const text = file && file !== "-" ? await Bun.file(file).text() : await Bun.stdin.text();
  const entries = JSON.parse(text) as Entry[];
  const nowArg = flag(args, "--now");
  const ageArg = flag(args, "--age-days");
  const r = pickNext(entries, nowArg ? Date.parse(nowArg) : Date.now(), ageArg ? Number(ageArg) : AGE_LIMIT_DAYS);
  if (args.includes("--json")) console.log(JSON.stringify(r));
  else {
    console.log(r.pick ? "pick: #" + r.pick.pr : "pick: none");
    if (r.order.length > 1) console.log("order: " + r.order.map((n) => "#" + n).join(", "));
    for (const s of r.skipped) console.log("skip: #" + s.pr + " " + s.reason);
  }
}
