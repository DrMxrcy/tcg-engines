import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_TWO,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { peteGamesReferee } from "./195-pete-games-referee";
import { robinHoodSharpshooter } from "./118-robin-hood-sharpshooter";

// Two distinct free-playable actions at both ends of P2's 5-card deck: whichever one P2
// draws at turn start, the other is still among the 4 cards Robin Hood looks at.
const gainLore = [{ type: "action", effect: { type: "gain-lore", amount: 3, target: "CONTROLLER" } }];
const actionA = createMockSong({ id: "r3-scry-action-a", name: "R3 Action A", cost: 5, text: "Gain 3 lore.", abilities: gainLore as never });
const actionB = createMockSong({ id: "r3-scry-action-b", name: "R3 Action B", cost: 5, text: "Gain 3 lore.", abilities: gainLore as never });
const fillerA = createMockCharacter({ id: "r3-scry-filler-a", name: "R3 Filler A", cost: 1 });
const fillerB = createMockCharacter({ id: "r3-scry-filler-b", name: "R3 Filler B", cost: 2 });
const fillerC = createMockCharacter({ id: "r3-scry-filler-c", name: "R3 Filler C", cost: 3 });

describe("scry 'play for free' destination under a cant-play-actions restriction", () => {
  it("does not resolve an action the player is forbidden to play (Pete - Games Referee vs Robin Hood - Sharpshooter)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [peteGamesReferee], inkwell: peteGamesReferee.cost, deck: [peteGamesReferee, peteGamesReferee] },
      {
        play: [{ card: robinHoodSharpshooter, isDrying: false }],
        deck: [actionA, fillerA, fillerB, fillerC, actionB],
      },
    );

    expect(testEngine.asPlayerOne().playCard(peteGamesReferee)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().hasPlayerRestriction(PLAYER_TWO, "cant-play-actions")).toBe(true);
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
    expect(p2.getLore(PLAYER_TWO)).toBe(loreBefore); // BUG: loreBefore + 3
    // Today the command succeeds, the action's effect resolves (+3 lore), a cardPlayed
    // event is emitted, and the card never leaves the deck:
    console.log("accepted:", result.success, "zone of the 'played' action:", p2.getCardZone(action));
  });
});
