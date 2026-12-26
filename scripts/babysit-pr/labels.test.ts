import { expect, test } from "vitest";
import { addPrLabels, LIFECYCLE_LABELS, prNumber, removePrLabel, repoPath, seedLabels, type Run } from "./labels";

type Call = string[];

function recorder(handler: (cmd: Call) => { code: number; out?: string; err?: string }): { run: Run; calls: Call[] } {
  const calls: Call[] = [];
  const run: Run = (cmd) => {
    calls.push(cmd);
    const r = handler(cmd);
    return { code: r.code, out: r.out ?? "", err: r.err ?? "" };
  };
  return { run, calls };
}

test("label writes use REST issues endpoints, never gh pr edit", () => {
  const { run, calls } = recorder(() => ({ code: 0 }));
  expect(addPrLabels(run, "168", ["door:two-way", "blast:small"]).ok).toBe(true);
  expect(removePrLabel(run, "https://github.com/fringe4life/chef-llama/pull/168", "blast:medium").ok).toBe(true);
  expect(calls[0]).toEqual(["gh", "api", "--method", "POST", "repos/{owner}/{repo}/issues/168/labels", "-f", "labels[]=door:two-way", "-f", "labels[]=blast:small"]);
  expect(calls[1]).toEqual(["gh", "api", "--method", "DELETE", "repos/fringe4life/chef-llama/issues/168/labels/blast%3Amedium"]);
  expect(calls.flat().includes("edit")).toBe(false);
});

test("removing a label that is not on the PR is fine; other failures are reported", () => {
  expect(removePrLabel(recorder(() => ({ code: 1, err: "gh: Label does not exist (HTTP 404)" })).run, "1", "blast:small").ok).toBe(true);
  const r = removePrLabel(recorder(() => ({ code: 1, err: "gh: Resource not accessible by integration (HTTP 403)" })).run, "1", "blast:small");
  expect(r.ok).toBe(false);
  expect(r.detail).toContain("403");
});

test("pr refs parse numbers and repos", () => {
  expect(prNumber("#12")).toBe("12");
  expect(repoPath("12")).toBe("{owner}/{repo}");
  expect(repoPath("https://github.com/fringe4life/chef-llama/pull/12")).toBe("fringe4life/chef-llama");
});

test("seedLabels creates missing labels, leaves matching ones, fixes drift", () => {
  const { run, calls } = recorder((cmd) => {
    if (cmd[2]?.endsWith("/labels/needs-ruling")) return { code: 0, out: JSON.stringify({ color: "d93f0b", description: "PR requires a human ruling between options" }) };
    if (cmd[2]?.endsWith("/labels/needs-clarity")) return { code: 0, out: JSON.stringify({ color: "FBCA04", description: "old" }) };
    if (cmd[1] === "api" && cmd[2]?.includes("/labels/")) return { code: 1, err: "gh: Not Found (HTTP 404)" };
    return { code: 0 };
  });
  const logs = seedLabels(run, "fringe4life/chef-llama");
  expect(logs).toContain('label "needs-ruling": present on fringe4life/chef-llama');
  expect(logs).toContain('label "needs-clarity": updated on fringe4life/chef-llama');
  for (const l of ["door:one-way", "door:two-way", "blast:small", "blast:medium", "blast:high"]) expect(logs).toContain('label "' + l + '": created on fringe4life/chef-llama');
  expect(calls.some((c) => c.includes("PATCH"))).toBe(true);
  expect(LIFECYCLE_LABELS).toHaveLength(7);
});

test("seedLabels points to the Kody fallback when a write fails", () => {
  const { run } = recorder((cmd) => cmd[2]?.includes("/labels/") && cmd[1] === "api" && !cmd.includes("POST") ? { code: 1, err: "gh: Not Found (HTTP 404)" } : { code: 1, err: "gh: Resource not accessible by integration (HTTP 403)" });
  const logs = seedLabels(run, "fringe4life/chef-llama");
  expect(logs.some((l) => l.includes("see-pr-through/seed-labels"))).toBe(true);
});
