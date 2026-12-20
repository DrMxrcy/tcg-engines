import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { cogsworthTalkingClock } from "./143-cogsworth-talking-clock";
import { theBeastIsMine } from "../../001/actions/099-the-beast-is-mine";
import { basilOfBakerStreet } from "./139-basil-of-baker-street";

const recklessCharacter = createMockCharacter({
  id: "cogsworth-test-reckless",
  name: "Reckless Character",
  cost: 2,
  abilities: [
    {
      id: "cogsworth-test-reckless-1",
      keyword: "Reckless",
      text: "Reckless",
      type: "keyword",
    },
  ],
});

const ordinaryCharacter = createMockCharacter({
  id: "cogsworth-test-ordinary",
  name: "Ordinary Character",
  cost: 2,
});

describe("Cogsworth - Talking Clock", () => {
  it('gives your Reckless characters "{E} — Gain 1 lore."', () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: cogsworthTalkingClock, isDrying: false },
        { card: recklessCharacter, isDrying: false },
        { card: ordinaryCharacter, isDrying: false },
      ],
    });

    const recklessId = testEngine.findCardInstanceId(recklessCharacter, "play", "player_one");
    const ordinaryId = testEngine.findCardInstanceId(ordinaryCharacter, "play", "player_one");

    expect(testEngine.asPlayerOne().activateAbility(recklessId, { abilityIndex: 0 }).success).toBe(
      true,
    );
    expect(testEngine.asPlayerOne().getLore("player_one")).toBe(1);
    expect(testEngine.asPlayerOne().isExerted(recklessId)).toBe(true);

    expect(testEngine.asPlayerOne().activateAbility(ordinaryId, { abilityIndex: 0 }).success).toBe(
      false,
    );
    expect(testEngine.asPlayerOne().getLore("player_one")).toBe(1);
  });

  it("ruling: using Wait a Minute is not questing, so Support does not trigger", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: cogsworthTalkingClock, isDrying: false },
          { card: basilOfBakerStreet, isDrying: false },
          { card: ordinaryCharacter, isDrying: false },
        ],
        deck: 2,
      },
      {
        hand: [theBeastIsMine],
        inkwell: theBeastIsMine.cost,
        deck: 2,
      },
    );

    // Opponent makes Basil Reckless during his next turn.
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().playCard(theBeastIsMine, { targets: [basilOfBakerStreet] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().hasKeyword(basilOfBakerStreet, "Reckless")).toBe(true);

    const loreBefore = testEngine.getLore("player_one");
    expect(
      testEngine.asPlayerOne().activateAbility(basilOfBakerStreet, { ability: "WAIT A MINUTE" }),
    ).toBeSuccessfulCommand();
    expect(testEngine.getLore("player_one")).toBe(loreBefore + 1);
    expect(testEngine.asPlayerOne().isExerted(basilOfBakerStreet)).toBe(true);
    // No Support trigger.
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });
});
