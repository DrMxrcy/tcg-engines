import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { theQueenCommandingPresence } from "./026-the-queen-commanding-presence";
import {
  flounderVoiceOfReason,
  maleficentSorceress,
  mickeyMouseTrueFriend,
} from "../../001/characters";

const friendlyTarget = createMockCharacter({
  id: "queen-friendly-target",
  name: "Queen Friendly Target",
  cost: 2,
  strength: 2,
  willpower: 3,
  lore: 1,
});

const opposingTarget = createMockCharacter({
  id: "queen-opposing-target",
  name: "Queen Opposing Target",
  cost: 2,
  strength: 5,
  willpower: 5,
  lore: 1,
});

describe("The Queen - Commanding Presence", () => {
  it("collects targets one at a time and only resolves after both are chosen", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [theQueenCommandingPresence, friendlyTarget],
        deck: 1,
      },
      {
        play: [opposingTarget],
        deck: 1,
      },
    );

    expect(testEngine.asPlayerOne().quest(theQueenCommandingPresence)).toBeSuccessfulCommand();

    const [bagEffect] = testEngine.asPlayerOne().getBagEffects();
    expect(bagEffect).toBeDefined();
    if (!bagEffect) {
      return;
    }

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(theQueenCommandingPresence),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCard(opposingTarget)?.strength).toBe(
      opposingTarget.strength,
    );
    expect(testEngine.asPlayerOne().getCard(friendlyTarget)?.strength).toBe(
      friendlyTarget.strength,
    );

    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [opposingTarget] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCard(opposingTarget)?.strength).toBe(
      opposingTarget.strength,
    );
    expect(testEngine.asPlayerOne().getCard(friendlyTarget)?.strength).toBe(
      friendlyTarget.strength,
    );

    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [friendlyTarget] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().getCard(opposingTarget)?.strength).toBe(
      opposingTarget.strength - 4,
    );
    expect(testEngine.asPlayerOne().getCard(friendlyTarget)?.strength).toBe(
      friendlyTarget.strength + 4,
    );
  });

  it("ruling: -4 must go to an opposing character, +4 may go to any character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: theQueenCommandingPresence, isDrying: false }, flounderVoiceOfReason],
        deck: 1,
      },
      {
        play: [mickeyMouseTrueFriend, maleficentSorceress],
        deck: 1,
      },
    );

    expect(testEngine.asPlayerOne().quest(theQueenCommandingPresence)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(theQueenCommandingPresence),
    ).toBeSuccessfulCommand();

    // Your own character cannot receive the -4.
    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [flounderVoiceOfReason] }),
    ).not.toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [mickeyMouseTrueFriend] }),
    ).toBeSuccessfulCommand();

    // Any character, including an opposing one, can receive the +4.
    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [maleficentSorceress] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerTwo().getCardStrength(maleficentSorceress)).toBe(
      maleficentSorceress.strength + 4,
    );
    expect(testEngine.asPlayerOne().getCardStrength(flounderVoiceOfReason)).toBe(
      flounderVoiceOfReason.strength,
    );
  });
});
