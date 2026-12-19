// CR 8.1.2 (2.3.0): a keyword without +N doesn't stack. If a card with such a keyword would get it
// again, the instance with the longer duration applies and the other ceases to exist, so the
// longer grant survives the shorter one expiring.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from "../../testing";

const supportTarget = createMockCharacter({
  id: "cr812-support-target",
  name: "Support Target",
  cost: 2,
  strength: 2,
  willpower: 3,
});

const printedSupport = createMockCharacter({
  id: "cr812-printed-support",
  name: "Printed Support",
  cost: 2,
  strength: 1,
  willpower: 3,
  abilities: [{ type: "keyword", keyword: "Support" }],
});

function grantSupport(id: string, duration: "this-turn" | "until-start-of-next-turn") {
  return createMockAction({
    id,
    name: id,
    cost: 0,
    abilities: [
      {
        type: "action",
        effect: { type: "gain-keyword", keyword: "Support", duration, target: "CHOSEN_CHARACTER" },
      },
    ],
  });
}

const supportThisTurn = grantSupport("cr812-support-this-turn", "this-turn");
const supportUntilNextTurn = grantSupport("cr812-support-next-turn", "until-start-of-next-turn");

describe("CR 8.1.2 - non-stacking keyword durations", () => {
  for (const order of [
    [supportThisTurn, supportUntilNextTurn],
    [supportUntilNextTurn, supportThisTurn],
  ]) {
    it(`the longer grant survives the shorter one expiring (${order[0]!.id} first)`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: supportTarget, isDrying: false }], hand: [...order], deck: 5 },
        { deck: 5 },
      );
      for (const grant of order) {
        expect(
          engine.asPlayerOne().playCard(grant, { targets: [supportTarget] }),
        ).toBeSuccessfulCommand();
      }
      expect(engine.hasKeyword(supportTarget, "Support")).toBe(true);

      // End of this turn: the "this turn" grant is gone, the longer one still applies.
      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(engine.hasKeyword(supportTarget, "Support")).toBe(true);

      // Start of the controller's next turn: the longer grant ends too.
      expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(engine.hasKeyword(supportTarget, "Support")).toBe(false);
    });
  }

  it("CR 8.1.2 example: printed Support outlasts an end-of-turn Support grant", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: printedSupport, isDrying: false }], hand: [supportThisTurn], deck: 5 },
      { deck: 5 },
    );
    expect(
      engine.asPlayerOne().playCard(supportThisTurn, { targets: [printedSupport] }),
    ).toBeSuccessfulCommand();
    expect(engine.hasKeyword(printedSupport, "Support")).toBe(true);
    expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(engine.hasKeyword(printedSupport, "Support")).toBe(true);
    expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(engine.hasKeyword(printedSupport, "Support")).toBe(true);
  });
});
