import { describe, expect, it } from "bun:test";
import { fromDeckToCardInstances } from "./fromDeckToCardInstances";

describe("fromDeckToCardInstances", () => {
  // Plan 357: as a key it set the prototype, and the cards belonged to nobody.
  it("refuses an owner that can't be a key of its own", () => {
    expect(() => fromDeckToCardInstances([{ deck: [], owner: "__proto__" }] as never)).toThrow(
      "Invalid deck owner",
    );
    expect(
      Object.keys(fromDeckToCardInstances([{ deck: [], owner: "one" }] as never).owners),
    ).toEqual(["one"]);
  });
});
