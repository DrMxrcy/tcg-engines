import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { peteGamesReferee } from "./195-pete-games-referee";
import { tianaCelebratingPrincess } from "../../002/characters/196-tiana-celebrating-princess";
import { robinHoodSharpshooter } from "./118-robin-hood-sharpshooter";

// Two distinct free-playable actions at both ends of P2's 5-card deck: whichever one P2
// draws at turn start, the other is still among the 4 cards Robin Hood looks at.
const gainLore = [
  { type: "action", effect: { type: "gain-lore", amount: 3, target: "CONTROLLER" } },
];
const actionA = createMockSong({
  id: "pete-scry-action-a",
  name: "Action A",
  cost: 5,
  text: "Gain 3 lore.",
  abilities: gainLore as never,
});
const actionB = createMockSong({
  id: "pete-scry-action-b",
  name: "Action B",
  cost: 5,
  text: "Gain 3 lore.",
  abilities: gainLore as never,
});
const fillerA = createMockCharacter({ id: "pete-scry-filler-a", name: "Filler A", cost: 1 });
const fillerB = createMockCharacter({ id: "pete-scry-filler-b", name: "Filler B", cost: 2 });
const fillerC = createMockCharacter({ id: "pete-scry-filler-c", name: "Filler C", cost: 3 });

describe("scry 'play for free' destination under a cant-play-actions restriction", () => {
  it("does not resolve an action the player is forbidden to play (Pete - Games Referee vs Robin Hood - Sharpshooter)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [peteGamesReferee],
        inkwell: peteGamesReferee.cost,
        deck: [peteGamesReferee, peteGamesReferee],
      },
      {
        play: [{ card: robinHoodSharpshooter, isDrying: false }],
        deck: [actionA, fillerA, fillerB, fillerC, actionB],
      },
    );

    expect(testEngine.asPlayerOne().playCard(peteGamesReferee)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().hasPlayerRestriction(PLAYER_TWO, "cant-play-actions")).toBe(
      true,
    );
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    const p2 = testEngine.asPlayerTwo();
    expect(p2.quest(robinHoodSharpshooter)).toBeSuccessfulCommand();
    expect(p2.resolvePendingByCard(robinHoodSharpshooter)).toBeSuccessfulCommand();

    const loreBefore = p2.getLore(PLAYER_TWO);
    // Whichever action is among the looked-at cards: the other attempt is refused
    // ("Selected scry cards must come from the looked-at cards"). The discard
    // destination is `remainder: true`, so it needs no explicit list.
    let action = actionA;
    let result = p2.resolveNextPending({ destinations: [{ zone: "play", cards: [actionA] }] });
    if (!result.success) {
      action = actionB;
      result = p2.resolveNextPending({ destinations: [{ zone: "play", cards: [actionB] }] });
    }

    // Either the selection is refused, or it is accepted and the action is NOT played.
    // In both cases the forbidden action's effect must not resolve.
    expect(p2.getLore(PLAYER_TWO)).toBe(loreBefore);
    expect(p2.getCardZone(action)).not.toBe("play");
  });

  it("refuses the action under a static restriction (Tiana - Celebrating Princess)", () => {
    const setup = (tianaExerted: boolean) => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: robinHoodSharpshooter, isDrying: false }],
          deck: [fillerA, fillerB, fillerC, actionA],
        },
        { play: [{ card: tianaCelebratingPrincess, exerted: tianaExerted }], deck: 2 },
      );
      const player = testEngine.asPlayerOne();
      expect(player.quest(robinHoodSharpshooter)).toBeSuccessfulCommand();
      expect(player.resolvePendingByCard(robinHoodSharpshooter)).toBeSuccessfulCommand();
      return player;
    };

    const restricted = setup(true);
    const loreBefore = restricted.getLore(PLAYER_ONE);
    expect(
      restricted.resolveNextPending({ destinations: [{ zone: "play", cards: [actionA] }] }).success,
    ).toBe(false);
    expect(restricted.getLore(PLAYER_ONE)).toBe(loreBefore);
    // The player is not stuck: choosing no card resolves the effect.
    expect(restricted.resolveNextPending({ destinations: [] })).toBeSuccessfulCommand();

    const free = setup(false);
    const freeLoreBefore = free.getLore(PLAYER_ONE);
    expect(
      free.resolveNextPending({ destinations: [{ zone: "play", cards: [actionA] }] }),
    ).toBeSuccessfulCommand();
    expect(free.getLore(PLAYER_ONE)).toBe(freeLoreBefore + 3);
    expect(free.getCardZone(actionA)).toBe("discard");
  });
});
