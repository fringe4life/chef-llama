#!/usr/bin/env bun
// Decide how open-pr opens a PR: Ready when the repo has no Ready PR, otherwise Draft and queued.
// Only PRs linked to a team-queue work item hold the Ready slot, so pass the PR numbers listed in
// the PR queue (@fringe4life/team-queue, export ./prs). Open PRs outside that list (Dependabot and
// other bot PRs) are ignored. A linked PR that is still a Draft does not hold the slot.
// Usage: gh pr list --state open --json number,isDraft | bun scripts/open-pr/slot.ts --linked 12,15 [--json]
//   or:  bun scripts/open-pr/slot.ts --linked 12,15 --prs <file.json>

export type OpenPr = { number: number; isDraft: boolean };

export function decideSlot(open: OpenPr[], linked: number[]): { slot: "ready" | "draft"; heldBy: number | null; ignored: number[] } {
  const set = new Set(linked);
  const readyLinked = open.filter((p) => !p.isDraft && set.has(p.number)).map((p) => p.number).sort((a, b) => a - b);
  const ignored = open.filter((p) => !p.isDraft && !set.has(p.number)).map((p) => p.number).sort((a, b) => a - b);
  return readyLinked.length ? { slot: "draft", heldBy: readyLinked[0], ignored } : { slot: "ready", heldBy: null, ignored };
}

export function parseLinked(s: string | undefined): number[] {
  return (s ?? "").split(",").map((x) => Number(x.trim().replace(/^#/, ""))).filter((n) => Number.isInteger(n) && n > 0);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const val = (f: string) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
  const linked = parseLinked(val("--linked"));
  const text = val("--prs") ? await Bun.file(val("--prs")!).text() : await Bun.stdin.text();
  const open = JSON.parse(text || "[]") as OpenPr[];
  const r = decideSlot(open, linked);
  if (args.includes("--json")) console.log(JSON.stringify(r));
  else if (r.slot === "ready") console.log("ready: no linked Ready PR" + (r.ignored.length ? " (ignored unlinked Ready PR " + r.ignored.map((n) => "#" + n).join(", ") + ")" : ""));
  else console.log("draft: Ready slot held by #" + r.heldBy + "; open as Draft and add to the PR queue");
}
