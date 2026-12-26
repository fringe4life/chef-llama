import { expect, test } from "bun:test";
import { parseRounds, stopCheck } from "./rounds";

const notes = (...t: [number, number][]) => t.map(([c, th], i) => "round " + (i + 1) + ": checks=" + c + " threads=" + th);

test("stops after three non-improving fix rounds", () => {
  const r = parseRounds(notes([2, 1], [2, 1], [1, 2], [3, 0]));
  expect(stopCheck(r)).toEqual({ stop: true, reason: "3 non-improving fix rounds" });
});

test("an improving round resets the streak", () => {
  const r = parseRounds(notes([2, 1], [2, 1], [3, 0], [1, 0], [1, 0]));
  expect(stopCheck(r).stop).toBe(false);
});

test("two non-improving rounds continue; clean never stops", () => {
  expect(stopCheck(parseRounds(notes([1, 1], [1, 1], [1, 1]))).stop).toBe(false);
  expect(stopCheck(parseRounds(notes([1, 1], [1, 1], [1, 1], [0, 0]))).stop).toBe(false);
});

test("parser ignores other notes, dedupes by round number and sorts", () => {
  const r = parseRounds(["tier: medium", "round 2: checks=1 threads=0", "round 1: checks=2 threads=0", "round 2: checks=0 threads=0"]);
  expect(r).toEqual([{ n: 1, checks: 2, threads: 0 }, { n: 2, checks: 0, threads: 0 }]);
});
