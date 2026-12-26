// GitHub label writes over REST. `gh pr edit --add-label` goes through GraphQL `updatePullRequest`,
// which fails with "Resource not accessible by integration" under GitHub App / Cloud Agent tokens.
// REST `/issues/{n}/labels` works with those tokens when they have issues:write (or pull requests:write).
// When REST is refused too, use Kody `@fringe4life/see-pr-through/apply-pr-labels` (add/remove) or
// `@fringe4life/see-pr-through/seed-labels` (create the repo labels).

export type Run = (cmd: string[]) => { code: number; out: string; err: string };

export const KODY_APPLY_FALLBACK =
  "fallback: apply PR labels with Kody @fringe4life/see-pr-through/apply-pr-labels ({ owner, repo, pr, add, remove })";
const KODY_SEED_FALLBACK =
  "fallback: seed repo labels with Kody @fringe4life/see-pr-through/seed-labels ({ owner, repo })";

export type LabelSpec = { name: string; description: string; color: string };

// PR lifecycle labels used by open-pr, babysit-pr, and see-pr-through.
export const LIFECYCLE_LABELS: readonly LabelSpec[] = [
  { name: "needs-ruling", description: "PR requires a human ruling between options", color: "D93F0B" },
  { name: "needs-clarity", description: "PR intent, scope, or linked docs are unclear", color: "FBCA04" },
  // Blast radius labels, written only by scripts/babysit-pr/blast-radius.ts.
  { name: "door:one-way", description: "Blast radius: hard to reverse after merge", color: "B60205" },
  { name: "door:two-way", description: "Blast radius: easy to reverse after merge", color: "0E8A16" },
  { name: "blast:small", description: "Blast radius: no caller files outside Scope", color: "C2E0C6" },
  { name: "blast:medium", description: "Blast radius: 1 to 4 caller files outside Scope", color: "FBCA04" },
  { name: "blast:high", description: "Blast radius: 5 or more caller files outside Scope", color: "D93F0B" },
];

// owner/repo for REST paths: from a PR URL when given, else gh's placeholder for the current repo.
export function repoPath(pr?: string): string {
  const m = pr?.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
  return m ? m[1] + "/" + m[2] : "{owner}/{repo}";
}

export function prNumber(pr: string): string {
  const m = pr.match(/\/pull\/(\d+)/);
  return m ? m[1] : pr.replace(/^#/, "");
}

function reason(r: { err: string; out: string }): string {
  return (r.err.trim() || r.out.trim()).split("\n")[0] ?? "";
}

export function addPrLabels(run: Run, pr: string, labels: string[]): { ok: boolean; detail: string } {
  if (!labels.length) return { ok: true, detail: "" };
  const r = run(["gh", "api", "--method", "POST", "repos/" + repoPath(pr) + "/issues/" + prNumber(pr) + "/labels", ...labels.flatMap((l) => ["-f", "labels[]=" + l])]);
  return { ok: r.code === 0, detail: r.code === 0 ? "" : reason(r) };
}

export function removePrLabel(run: Run, pr: string, label: string): { ok: boolean; detail: string } {
  const r = run(["gh", "api", "--method", "DELETE", "repos/" + repoPath(pr) + "/issues/" + prNumber(pr) + "/labels/" + encodeURIComponent(label)]);
  // 404 means the label was not on the PR, which is the wanted end state.
  if (r.code === 0 || /HTTP 404|Label does not exist/i.test(r.err + r.out)) return { ok: true, detail: "" };
  return { ok: false, detail: reason(r) };
}

type Existing = { color?: string; description?: string | null };


type SeedStep = { log: string; failed: boolean };

function writeLabel(run: Run, github: string, spec: LabelSpec, verb: "create" | "update"): SeedStep {
  const fields = ["-f", "color=" + spec.color, "-f", "description=" + spec.description];
  const cmd = verb === "create"
    ? ["gh", "api", "--method", "POST", "repos/" + github + "/labels", "-f", "name=" + spec.name, ...fields]
    : ["gh", "api", "--method", "PATCH", "repos/" + github + "/labels/" + encodeURIComponent(spec.name), "-f", "new_name=" + spec.name, ...fields];
  const r = run(cmd);
  if (r.code === 0) return { log: 'label "' + spec.name + '": ' + verb + "d on " + github, failed: false };
  return { log: 'note: could not ' + verb + ' label "' + spec.name + '" on ' + github + ": " + reason(r), failed: true };
}

function seedOne(run: Run, github: string, spec: LabelSpec): SeedStep {
  const got = run(["gh", "api", "repos/" + github + "/labels/" + encodeURIComponent(spec.name)]);
  if (got.code !== 0) {
    if (/HTTP 404|Not Found/i.test(got.err + got.out)) return writeLabel(run, github, spec, "create");
    return { log: 'note: could not read label "' + spec.name + '" on ' + github + ": " + reason(got), failed: true };
  }
  let existing: Existing = {};
  try { existing = JSON.parse(got.out) as Existing; } catch { existing = {}; }
  const same = (existing.color ?? "").toLowerCase() === spec.color.toLowerCase() && (existing.description ?? "") === spec.description;
  if (same) return { log: 'label "' + spec.name + '": present on ' + github, failed: false };
  return writeLabel(run, github, spec, "update");
}

// Idempotent: create missing labels, fix color/description drift, leave matching labels alone.
export function seedLabels(run: Run, github: string, specs: readonly LabelSpec[] = LIFECYCLE_LABELS): string[] {
  const steps = specs.map((spec) => seedOne(run, github, spec));
  const logs = steps.map((s) => s.log);
  if (steps.some((s) => s.failed)) logs.push(KODY_SEED_FALLBACK);
  return logs;
}
