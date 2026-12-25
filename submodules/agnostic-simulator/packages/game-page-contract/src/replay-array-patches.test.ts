import { expect, it } from "vitest";
import { applyReplayPatch } from "./replay-materializer";

it("plays historical array shrink patches without mutating the previous frame", () => {
  const initial = { hand: ["a", "b", "c", "d"], pitch: [] };
  expect(
    applyReplayPatch(initial, [
      { op: "replace", path: "/hand/1", value: "c" },
      { op: "replace", path: "/hand/2", value: "d" },
      { op: "replace", path: "/hand/length", value: 3 },
      { op: "add", path: "/pitch/0", value: "b" },
    ]),
  ).toEqual({ hand: ["a", "c", "d"], pitch: ["b"] });
  expect(initial.hand).toEqual(["a", "b", "c", "d"]);
});

it("does not interpret malformed array lengths as a valid replay transition", () => {
  expect(() =>
    applyReplayPatch({ hand: ["a"] }, [{ op: "replace", path: "/hand/length", value: 10 }]),
  ).toThrow("Invalid replay array path");
});

it("a patch from a replay file can't write to an object's prototype", () => {
  for (const path of [
    "/__proto__/polluted",
    "/a/__proto__/polluted",
    "/constructor/prototype/polluted",
  ]) {
    expect(() => applyReplayPatch({ a: {} }, [{ op: "add", path, value: true }])).toThrow();
  }
  expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
});

it.each([
  "/hand/1000000000",
  "/hand/-1",
  "/hand/",
  "/hand/1.0",
  "/hand/1e0",
  "/hand/0x1",
  "/hand/01",
  "/hand//name",
  "/hand/7/name",
])("refuses the list position in %s", (path) => {
  const state = { hand: [{ name: "a" }, { name: "b" }] };
  for (const patch of [
    { op: "replace", path, value: "x" },
    { op: "add", path, value: "x" },
    { op: "remove", path },
    { op: "copy", from: path, path: "/other" },
  ] as const) {
    expect(() => applyReplayPatch(state, [patch])).toThrow("Invalid replay array path");
  }
});

it("still appends, inserts and removes at the valid ends of a list", () => {
  expect(
    applyReplayPatch({ hand: ["a", "b"] }, [
      { op: "add", path: "/hand/2", value: "c" },
      { op: "add", path: "/hand/-", value: "d" },
      { op: "add", path: "/hand/0", value: "z" },
      { op: "remove", path: "/hand/4" },
    ]),
  ).toEqual({ hand: ["z", "a", "b", "c"] });
});
