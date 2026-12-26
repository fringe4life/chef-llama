import { expect, test } from "vitest";
import { decideGuard } from "./guard";

const sha = "a".repeat(40);
const other = "b".repeat(40);

test("merged or closed PR never proceeds", () => {
  expect(decideGuard({ pr: { state: "MERGED", merged: true, headSha: sha } }).reason).toBe("already-merged");
  expect(decideGuard({ pr: { state: "CLOSED", headSha: sha } }).reason).toBe("already-closed");
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, guard: { state: "merged", terminal: true } }).proceed).toBe(false);
});

test("another live run on the same head SHA blocks; own run does not", () => {
  const guard = { state: "ready", inFlight: { runId: "run-1", headSha: sha } };
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, guard, runId: "run-2" }).reason).toBe("in-flight");
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, guard, runId: "run-1" }).proceed).toBe(true);
});

test("a run on an older head SHA does not block the new head", () => {
  const guard = { state: "ready", inFlight: { runId: "run-1", headSha: other } };
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, guard, runId: "run-2" }).proceed).toBe(true);
});

test("push stops when the head moved or the claim was lost", () => {
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, phase: "push", startHeadSha: other }).reason).toBe("head-changed");
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, phase: "push", runId: "run-1", guard: { inFlight: null } }).reason).toBe("claim-released");
  expect(decideGuard({ pr: { state: "OPEN", headSha: sha }, phase: "push", runId: "run-1", guard: { inFlight: { runId: "run-1", headSha: sha } } }).proceed).toBe(true);
});
