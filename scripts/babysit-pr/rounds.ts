// Stop rule for PR babysit rounds. Each wake logs one note: "round N: checks=A threads=B"
// (failing checks and open in-scope threads seen at the start of that round).
// A fix round is non-improving when the total is not lower than the round before.
// Usage: bun scripts/babysit-pr/rounds.ts "<note>" "<note>" ...
export type Round = { n: number; checks: number; threads: number };

export function parseRounds(notes: string[]): Round[] {
  const byN = new Map<number, Round>();
  for (const note of notes) {
    const m = /round\s+(\d+):\s*checks=(\d+)\s+threads=(\d+)/i.exec(note);
    if (m) byN.set(Number(m[1]), { n: Number(m[1]), checks: Number(m[2]), threads: Number(m[3]) });
  }
  return [...byN.values()].sort((a, b) => a.n - b.n);
}

export function stopCheck(rounds: Round[], limit = 3): { stop: boolean; reason: string } {
  const total = (r: Round) => r.checks + r.threads;
  let streak = 0;
  for (let i = rounds.length - 1; i > 0; i--) {
    if (total(rounds[i]) >= total(rounds[i - 1])) streak++;
    else break;
  }
  const last = rounds[rounds.length - 1];
  if (last && total(last) === 0) return { stop: false, reason: "clean" };
  return streak >= limit ? { stop: true, reason: streak + " non-improving fix rounds" } : { stop: false, reason: streak + " non-improving so far" };
}

if (import.meta.main) {
  const r = stopCheck(parseRounds(process.argv.slice(2)));
  console.log((r.stop ? "stop: " : "continue: ") + r.reason);
}
