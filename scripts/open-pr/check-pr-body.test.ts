import { spawn } from "node:child_process";
import { accessSync, constants } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { checkBody, splitSections } from "./check-pr-body";

const dir = dirname(fileURLToPath(import.meta.url));

function bunExecutable(): string {
  if (process.execPath.endsWith("/bun") || process.execPath.endsWith("\\bun")) return process.execPath;
  const home = process.env.HOME ?? process.env.USERPROFILE ?? "";
  for (const candidate of [join(home, ".bun/bin/bun"), "/usr/local/bin/bun", "/usr/bin/bun"]) {
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      continue;
    }
  }
  throw new Error("bun executable not found at a fixed path");
}

const BUN = bunExecutable();

const good = [
  "## Context",
  "Closes #12",
  "Goal: ship the thing",
  "Docs: docs/topics/auth.md, docs/adr/0003-sessions.md",
  "",
  "## Scope",
  "- `src/lib/auth/**`",
  "- `docs/**`",
  "",
  "## Summary",
  "Adds the thing.",
  "",
  "## Test plan",
  "```sh",
  "bun test",
  "```",
].join("\n");

const without = (name: string) => good.replace(new RegExp("## " + name + "[\\s\\S]*?(?=\\n## |$)"), "");

test("a complete body passes and exposes scope globs", () => {
  const r = checkBody(good);
  expect(r.errors).toEqual([]);
  expect(r.parsed.closes).toEqual([12]);
  expect(r.parsed.globs).toEqual(["src/lib/auth/**", "docs/**"]);
});

test("each required section is enforced", () => {
  for (const name of ["Context", "Scope", "Summary", "Test plan"]) {
    const r = checkBody(without(name));
    expect(r.ok).toBe(false);
    expect(r.errors).toContain("missing section: ## " + name);
  }
});

test("empty section fails", () => {
  const r = checkBody(good.replace("Adds the thing.", ""));
  expect(r.errors).toContain("empty section: ## Summary");
});

test("Closes #N is required; Fixes and cross-repo forms count", () => {
  expect(checkBody(good.replace("Closes #12\n", "")).errors).toContain("Context: needs at least one 'Closes #N'");
  expect(checkBody(good.replace("Closes #12", "Fixes example-org/example-repo#9")).ok).toBe(true);
  expect(checkBody(good.replace("Closes #12", "Closes #N")).ok).toBe(false);
  expect(checkBody(good.replace("Closes #12", "See #12")).ok).toBe(false);
});

test("Goal and Docs lines are required; Docs accepts none", () => {
  expect(checkBody(good.replace("Goal: ship the thing\n", "")).errors).toContain("Context: needs a 'Goal: ...' line");
  expect(checkBody(good.replace(/Docs:.*\n/, "")).ok).toBe(false);
  expect(checkBody(good.replace(/Docs:.*\n/, "Docs: https://example.com\n")).ok).toBe(false);
  expect(checkBody(good.replace(/Docs:.*\n/, "Docs: none\n")).ok).toBe(true);
});

test("scope needs a glob bullet and refuses whole-repo globs", () => {
  const empty = good.replace(/- `src\/lib\/auth\/\*\*`\n- `docs\/\*\*`/, "everything");
  expect(checkBody(empty).errors.some((e) => e.startsWith("Scope: list at least one glob"))).toBe(true);
  const all = good.replace("src/lib/auth/**", "**");
  expect(checkBody(all).errors).toContain("Scope: glob '**' matches the whole repo");
});

test("HTML comments and fenced headings do not count as sections", () => {
  const commented = "<!--\n## Scope\n- `x/**`\n-->\n" + without("Scope");
  expect(checkBody(commented).errors).toContain("missing section: ## Scope");
  const fenced = "```md\n## Scope\n```\n" + without("Scope");
  expect(Object.keys(splitSections(fenced))).not.toContain("scope");
});

test("CLI exits 1 with errors and 0 when clean", async () => {
  const run = async (body: string) => {
    const p = spawn(BUN, [dir + "/check-pr-body.ts", "-"], { stdio: ["pipe", "pipe", "pipe"] });
    p.stdin.write(body);
    p.stdin.end();
    const chunks: Buffer[] = [];
    p.stdout.on("data", (c: Buffer) => chunks.push(c));
    const code = await new Promise<number>((resolve, reject) => {
      p.on("error", reject);
      p.on("close", (c) => resolve(c ?? 1));
    });
    return { code, out: Buffer.concat(chunks).toString() };
  };
  const bad = await run("## Summary\nx");
  expect(bad.code).toBe(1);
  expect(bad.out).toContain("missing section: ## Context");
  const ok = await run(good);
  expect(ok.code).toBe(0);
  expect(ok.out.trim()).toBe("ok: closes #12; 2 scope glob(s)");
});
