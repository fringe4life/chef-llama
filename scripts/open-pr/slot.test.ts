import { expect, test } from "bun:test";
import { decideSlot, parseLinked } from "./slot";

test("no linked Ready PR: open Ready", () => {
  expect(decideSlot([], [1]).slot).toBe("ready");
  expect(decideSlot([{ number: 1, isDraft: true }], [1]).slot).toBe("ready");
});

test("a linked Ready PR holds the slot: open Draft", () => {
  expect(decideSlot([{ number: 7, isDraft: false }], [7])).toEqual({ slot: "draft", heldBy: 7, ignored: [] });
});

test("Dependabot and other unlinked Ready PRs do not hold the slot", () => {
  expect(decideSlot([{ number: 9, isDraft: false }], [7])).toEqual({ slot: "ready", heldBy: null, ignored: [9] });
});

test("linked list parsing", () => {
  expect(parseLinked("#12, 15,,x")).toEqual([12, 15]);
  expect(parseLinked(undefined)).toEqual([]);
});
