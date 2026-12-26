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
export const AGE_LIMIT_DAYS = 1;
const DAY_MS = 86_400_000;

export function aged(e: Entry, now: number, ageDays = AGE_LIMIT_DAYS): boolean {
  return now - Date.parse(e.queuedAt) > ageDays * DAY_MS;
}

export function eligible(e: Entry): boolean {
  return e.state === "waiting" && e.draft && !e.blocked && e.baseIsDefault !== false && !e.blockedByOpen;
}

export function compare(a: Entry, b: Entry, now = Date.now(), ageDays = AGE_LIMIT_DAYS): number {
  const aa = aged(a, now, ageDays);
  const ba = aged(b, now, ageDays);
  return (
    PRIORITY[a.priority ?? "normal"] - PRIORITY[b.priority ?? "normal"] ||
    Number(ba) - Number(aa) ||
    (aa && ba ? Date.parse(a.queuedAt) - Date.parse(b.queuedAt) : 0) ||
    SIZE[a.blast ?? "high"] - SIZE[b.blast ?? "high"] ||
    (a.linesChanged ?? Infinity) - (b.linesChanged ?? Infinity) ||
    Date.parse(a.queuedAt) - Date.parse(b.queuedAt) ||
    a.pr - b.pr
  );
}

export function pickNext(entries: Entry[], now = Date.now(), ageDays = AGE_LIMIT_DAYS): { pick: Entry | null; order: number[]; skipped: { pr: number; reason: string }[] } {
  const skipped: { pr: number; reason: string }[] = [];
  for (const e of entries) {
    if (eligible(e)) continue;
    const reason =
      e.state !== "waiting" ? "state " + e.state
      : !e.draft ? "not a Draft"
      : e.blocked ? "blocked (needs-ruling or needs-clarity)"
      : e.baseIsDefault === false ? "base is not the default branch"
      : "work item blockedBy unfinished work";
    if (e.state === "waiting") skipped.push({ pr: e.pr, reason });
  }
  const order = entries.filter(eligible).sort((a, b) => compare(a, b, now, ageDays));
  return { pick: order[0] ?? null, order: order.map((e) => e.pr), skipped };
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  const text = file && file !== "-" ? await Bun.file(file).text() : await Bun.stdin.text();
  const entries = JSON.parse(text) as Entry[];
  const opt = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const nowArg = opt("--now");
  const ageArg = opt("--age-days");
  const r = pickNext(entries, nowArg ? Date.parse(nowArg) : Date.now(), ageArg ? Number(ageArg) : AGE_LIMIT_DAYS);
  if (args.includes("--json")) console.log(JSON.stringify(r));
  else {
    console.log(r.pick ? "pick: #" + r.pick.pr : "pick: none");
    if (r.order.length > 1) console.log("order: " + r.order.map((n) => "#" + n).join(", "));
    for (const s of r.skipped) console.log("skip: #" + s.pr + " " + s.reason);
  }
}
