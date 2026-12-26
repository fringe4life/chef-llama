import { afterAll, expect, test } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONFIG_PATH, initRepo, type Run } from "./init";
import { DEFAULTS } from "./risk-tier";

const dirs: string[] = [];
afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function tempRepo(): string {
  const d = mkdtempSync(join(tmpdir(), "babysit-init-"));
  dirs.push(d);
  return d;
}

test("creates docs/agents/pr-tiers.json once and leaves existing file unchanged", () => {
  const dir = tempRepo();
  const calls: string[] = [];
  const run: Run = (cmd) => {
    calls.push(cmd.join(" "));
    if (cmd[0] === "git") return { code: 0, out: "git@github.com:fringe4life/van-life.git\n", err: "" };
    if (cmd[1] === "api" && cmd[2]?.startsWith("repos/fringe4life/van-life/labels/")) return { code: 1, out: "", err: "gh: Not Found (HTTP 404)" };
    return { code: 0, out: "", err: "" };
  };

  const first = initRepo({ repo: dir, run });
  expect(calls.length).toBeGreaterThan(0);
  expect(first).toContain(CONFIG_PATH + ": created");
  expect(first).toContain('label "needs-ruling": created on fringe4life/van-life');
  expect(first).toContain('label "needs-clarity": created on fringe4life/van-life');
  for (const l of ["door:one-way", "door:two-way", "blast:small", "blast:medium", "blast:high"]) expect(first).toContain(`label "${l}": created on fringe4life/van-life`);
  expect(JSON.parse(readFileSync(join(dir, CONFIG_PATH), "utf8"))).toEqual(DEFAULTS);

  const second = initRepo({ repo: dir, run });
  expect(second).toContain(CONFIG_PATH + ": exists, left unchanged");
});

test("reports the Kody fallback when gh cannot write labels", () => {
  const dir = tempRepo();
  const run: Run = (cmd) => {
    if (cmd[0] === "git") return { code: 0, out: "", err: "" };
    return { code: 1, out: "", err: "gh: Resource not accessible by integration (HTTP 403)" };
  };
  const logs = initRepo({ repo: dir, github: "fringe4life/firstroad", run });
  expect(logs.some((l) => l.includes("see-pr-through/seed-labels"))).toBe(true);
});
