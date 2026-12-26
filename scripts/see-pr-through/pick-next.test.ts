import { expect, test } from "vitest";
import { pickNext, type Entry } from "./pick-next";

// All fixture entries are queued within a day of NOW, so none is aged unless a test says so.
const NOW = Date.parse("2026-12-06T12:00:00Z");

const e = (pr: number, o: Partial<Entry> = {}): Entry => ({ pr, state: "waiting", draft: true, priority: "normal", blast: "small", linesChanged: 10, queuedAt: "2026-12-06T0" + pr + ":00:00Z", ...o });

test("priority from the work item wins over blast radius", () => {
  expect(pickNext([e(1, { blast: "small" }), e(2, { priority: "urgent", blast: "high", linesChanged: 900 })], NOW).pick?.pr).toBe(2);
});

test("equal priority: smaller blast first (small, medium, high)", () => {
  const r = pickNext([e(1, { blast: "high" }), e(2, { blast: "medium" }), e(3, { blast: "small" })], NOW);
  expect(r.order).toEqual([3, 2, 1]);
});

test("still tied: smaller PR size, then oldest first", () => {
  expect(pickNext([e(1, { linesChanged: 400 }), e(2, { linesChanged: 20 })], NOW).pick?.pr).toBe(2);
  expect(pickNext([e(3), e(2), e(4)], NOW).order).toEqual([2, 3, 4]);
});

test("skips blocked, non-default base, blockedBy, non-draft and non-waiting entries", () => {
  const r = pickNext([
    e(1, { priority: "urgent", blocked: true }),
    e(2, { priority: "urgent", baseIsDefault: false }),
    e(3, { priority: "urgent", blockedByOpen: true }),
    e(4, { priority: "urgent", draft: false }),
    e(5, { priority: "urgent", state: "merged" }),
    e(6),
  ], NOW);
  expect(r.pick?.pr).toBe(6);
  expect(r.skipped.map((s) => s.pr).sort((a, b) => a - b)).toEqual([1, 2, 3, 4]);
});

test("missing blast label or size sorts last within the tie", () => {
  expect(pickNext([e(1, { blast: null }), e(2, { blast: "medium" })], NOW).pick?.pr).toBe(2);
  expect(pickNext([e(1, { linesChanged: null }), e(2, { linesChanged: 500 })], NOW).pick?.pr).toBe(2);
});

test("nothing eligible: pick none", () => {
  expect(pickNext([e(1, { blocked: true })], NOW).pick).toBeNull();
});

test("same priority: a Draft waiting more than 1 day goes ahead of younger ones", () => {
  const old = e(1, { blast: "high", linesChanged: 900, queuedAt: "2026-12-04T00:00:00Z" });
  const young = e(2, { blast: "small", linesChanged: 5, queuedAt: "2026-12-06T00:00:00Z" });
  expect(pickNext([young, old], NOW).pick?.pr).toBe(1);
});

test("aging never beats a higher priority", () => {
  const old = e(1, { queuedAt: "2026-12-01T00:00:00Z" });
  const urgent = e(2, { priority: "urgent", queuedAt: "2026-12-06T11:00:00Z" });
  expect(pickNext([old, urgent], NOW).pick?.pr).toBe(2);
});

test("several aged Drafts: oldest aged first; exactly 1 day is not aged", () => {
  const a = e(1, { blast: "high", queuedAt: "2026-12-03T00:00:00Z" });
  const b = e(2, { blast: "small", queuedAt: "2026-12-04T00:00:00Z" });
  const c = e(3, { blast: "small", queuedAt: "2026-12-05T12:00:00Z" });
  expect(pickNext([c, b, a], NOW).order).toEqual([1, 2, 3]);
});
