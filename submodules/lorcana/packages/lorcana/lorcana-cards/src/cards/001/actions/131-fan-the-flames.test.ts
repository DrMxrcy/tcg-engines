import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { moanaOfMotunui } from "../characters";
import { fanTheFlames } from "./131-fan-the-flames";
import { elsaSpiritOfWinter } from "../characters/042-elsa-spirit-of-winter";
const frozenOne = createMockCharacter({
  id: "fan-the-flames-frozen-1",
  name: "Frozen One",
  cost: 2,
});
const frozenTwo = createMockCharacter({
  id: "fan-the-flames-frozen-2",
  name: "Frozen Two",
  cost: 2,
});

describe("Fan the Flames", () => {
  it("readies chosen character and prevents it from questing this turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [fanTheFlames],
      inkwell: fanTheFlames.cost,
      deck: [moanaOfMotunui, moanaOfMotunui],
      play: [moanaOfMotunui],
    });

    testEngine.asServer().manualExertCard(moanaOfMotunui);
    expect(testEngine.asPlayerOne().isExerted(moanaOfMotunui)).toBe(true);
    expect(testEngine.asPlayerOne().getCard(moanaOfMotunui)?.hasQuestRestriction).toEqual(false);

    const playResult = testEngine.asPlayerOne().playCard(fanTheFlames, {
      targets: [moanaOfMotunui],
    });

    expect(playResult).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().isExerted(moanaOfMotunui)).toBe(false);
    expect(testEngine.asPlayerOne().getCard(moanaOfMotunui)?.hasQuestRestriction).toEqual(true);

    testEngine.asPlayerOne().passTurn();
    expect(testEngine.asPlayerOne().getCard(moanaOfMotunui)?.hasQuestRestriction).toEqual(false);
  });
  it("ruling: characters exerted by Deep Freeze can be readied by Fan the Flames on their next turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [elsaSpiritOfWinter],
        inkwell: elsaSpiritOfWinter.cost,
        deck: 2,
      },
      {
        hand: [fanTheFlames],
        inkwell: fanTheFlames.cost,
        play: [frozenOne, frozenTwo],
        deck: 2,
      },
    );

    expect(testEngine.asPlayerOne().playCard(elsaSpiritOfWinter)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(elsaSpiritOfWinter, {
        targets: [frozenOne, frozenTwo],
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().isExerted(frozenOne)).toBe(true);
    expect(testEngine.asPlayerTwo().isExerted(frozenTwo)).toBe(true);

    expect(
      testEngine.asPlayerTwo().playCard(fanTheFlames, { targets: [frozenOne] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().isExerted(frozenOne)).toBe(false);
    expect(testEngine.asPlayerTwo().isExerted(frozenTwo)).toBe(true);
  });
});
