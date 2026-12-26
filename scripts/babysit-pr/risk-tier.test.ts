import { expect, test } from "bun:test";
import { globToRegExp, matchesAny } from "./glob";
import { classify, DEFAULTS, parseConfig } from "./risk-tier";

test("glob: basename patterns match anywhere, ** crosses dirs, * does not", () => {
  expect(globToRegExp("*.md").test("packages/a/README.md")).toBe(true);
  expect(globToRegExp("package.json").test("apps/web/package.json")).toBe(true);
  expect(globToRegExp("wrangler.*").test("wrangler.jsonc")).toBe(true);
  expect(globToRegExp("docs/**").test("docs/adr/0001.md")).toBe(true);
  expect(globToRegExp("docs/**").test("src/docs/a.md")).toBe(false);
  expect(globToRegExp("src/*.ts").test("src/a/b.ts")).toBe(false);
  expect(matchesAny("src/lib/auth/session.ts", ["**/auth/**"])).toBe("**/auth/**");
});

test("low needs every file on the allowlist", () => {
  expect(classify(["docs/a.md", "README.md", ".kombai/canvas/home.json"]).tier).toBe("low");
  expect(classify(["docs/a.md", "src/app.ts"]).tier).toBe("medium");
});

test("high beats low, anywhere in the list", () => {
  for (const f of [".github/workflows/ci.yml", "scripts/run.sh", "apps/api/scripts/x.ts", "src/lib/auth/a.ts", "db/migrations/001.sql", "package.json", "packages/a/package.json", "wrangler.jsonc", "alchemy.run.ts"]) {
    expect(classify(["docs/a.md", f]).tier).toBe("high");
  }
});

test("unmatched defaults to medium, never low; empty list is medium", () => {
  expect(classify(["src/app.ts"]).tier).toBe("medium");
  expect(classify([]).tier).toBe("medium");
});

test("a repo config replaces the defaults per key", () => {
  const cfg = parseConfig(JSON.stringify({ high: ["infra/**"] }));
  expect(cfg.low).toEqual(DEFAULTS.low);
  expect(classify(["infra/main.tf"], cfg).tier).toBe("high");
  expect(classify(["package.json"], cfg).tier).toBe("medium");
  expect(() => parseConfig('{"low":"docs/**"}')).toThrow();
});
