import { describe, expect, test } from "bun:test";
import { agentDoor, callerFiles, compute, doorOf, labelDiff, outsideScope, raiseTier, scopeGlobs, sizeOf, type Run } from "./blast-radius";
import { DEFAULTS } from "./risk-tier";

const body = [
  "## Context", "Closes #1", "Goal: x", "Docs: none", "",
  "## Scope", "- \`src/lib/fmt/**\`", "- \`src/lib/cart.ts\`", "",
  "## Summary", "s", "", "## Test plan", "t",
].join("\n");

describe("size defaults", () => {
  test("small = 0, medium = 1..4, high = 5+", () => {
    expect([0, 1, 4, 5, 9].map(sizeOf)).toEqual(["small", "medium", "medium", "high", "high"]);
  });
});

describe("door", () => {
  test("high path forces one-way even if the body says two-way", () => {
    expect(doorOf([".github/workflows/ci.yml"], body + "\nDoor: two-way", DEFAULTS).door).toBe("one-way");
  });
  test("otherwise the agent's Door line, else two-way", () => {
    expect(doorOf(["src/app.ts"], body + "\nDoor: one-way", DEFAULTS).door).toBe("one-way");
    expect(doorOf(["src/app.ts"], body + "\n- **Door:** two-way", DEFAULTS).door).toBe("two-way");
    expect(doorOf(["src/app.ts"], body, DEFAULTS).door).toBe("two-way");
    expect(agentDoor("door: maybe")).toBeNull();
  });
});

describe("callers from type-aware Fallow", () => {
  const fake: Run = (cmd) => {
    if (cmd.includes("--trace-file")) return { code: 0, out: JSON.stringify({ exports: [{ name: "a" }, { name: "b" }] }), err: "" };
    if (cmd.includes("src/lib/fmt.ts:a")) return { code: 0, out: JSON.stringify({ identity: { mode: "type-aware" }, direct_consumers: [{ path: "src/lib/cart.ts" }, { path: "src/routes/page.ts" }, { path: "src/lib/fmt.test.ts" }] }), err: "" };
    return { code: 0, out: JSON.stringify({ identity: { mode: "type-aware" }, direct_consumers: [{ path: "src/routes/page.ts" }, { path: "src/admin/x.ts" }, { path: "tests/e2e.ts" }] }), err: "" };
  };
  test("unions direct consumers, drops changed files and tests, passes --type-aware", () => {
    const seen: string[][] = [];
    const r = callerFiles(["src/lib/fmt.ts", "README.md"], (c) => { seen.push(c); return fake(c); }, ".");
    expect(r).toEqual({ ok: true, files: ["src/admin/x.ts", "src/lib/cart.ts", "src/routes/page.ts"], skipped: [] });
    expect(seen.filter((c) => c.includes("--symbol-impact")).every((c) => c.includes("--type-aware"))).toBe(true);
  });
  test("refuses a non type-aware answer", () => {
    const r = callerFiles(["src/a.ts"], (c) => c.includes("--trace-file") ? fake(c) : { code: 0, out: JSON.stringify({ identity: { mode: "syntactic" }, direct_consumers: [] }), err: "" }, ".");
    expect(r.ok).toBe(false);
  });
  test("outside Scope uses the ## Scope globs", () => {
    expect(scopeGlobs(body)).toEqual(["src/lib/fmt/**", "src/lib/cart.ts"]);
    expect(outsideScope(["src/admin/x.ts", "src/lib/cart.ts", "src/lib/fmt/y.ts", "src/routes/page.ts"], scopeGlobs(body))).toEqual(["src/admin/x.ts", "src/routes/page.ts"]);
  });
});

describe("tier only rises", () => {
  test("one-way or outside callers raise low to medium; high path makes high; never lowers", () => {
    expect(raiseTier("low", "one-way", 0, false).tier).toBe("medium");
    expect(raiseTier("low", "two-way", 2, false).tier).toBe("medium");
    expect(raiseTier("low", "two-way", 0, false).tier).toBe("low");
    expect(raiseTier("medium", "two-way", 0, true).tier).toBe("high");
    expect(raiseTier("high", "two-way", 0, false).tier).toBe("high");
  });
});

describe("labels", () => {
  test("recomputes and corrects hand-edited labels", () => {
    expect(labelDiff(["blast:small", "door:one-way", "needs-ruling"], ["blast:high", "door:one-way"])).toEqual({ add: ["blast:high"], remove: ["blast:small"] });
    expect(labelDiff(["blast:small", "blast:high", "door:two-way"], ["blast:high", "door:two-way"])).toEqual({ add: [], remove: ["blast:small"] });
    expect(labelDiff([], ["door:two-way", "blast:small"])).toEqual({ add: ["door:two-way", "blast:small"], remove: [] });
  });
  test("unknown callers give a door label only, no size", () => {
    const b = compute({ changed: ["src/app.ts"], body, cfg: DEFAULTS, callers: { ok: false, reason: "fallow not installed" } });
    expect(b.labels).toEqual(["door:two-way"]);
    expect(b.size).toBeNull();
  });
  test("missing blast section in the body is fine", () => {
    const b = compute({ changed: ["src/app.ts"], body, cfg: DEFAULTS, callers: { ok: true, files: ["src/x.ts"], skipped: [] } });
    expect(b.labels).toEqual(["door:two-way", "blast:medium"]);
    expect(b.tier).toBe("medium");
  });
});
