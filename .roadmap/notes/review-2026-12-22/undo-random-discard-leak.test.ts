// Place in: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/007/characters/
// Run (from submodules/lorcana): bun test --cwd packages/lorcana/lorcana-cards src/cards/007/characters/undo-random-discard-leak.test.ts
// Modelled on 115-lady-tremaine-bitterly-jealous.test.ts (same imports, same fixture).
//
// Bug: a random discard from the OPPONENT's hand marks no undo barrier
// (discard-effect.ts:370-389 uses framework.random.shuffle + zones.moveCard; zone-operations.ts
// marks barriers only in drawCards/mill/reveal/search/lookAt). The actor sees which hidden card
// was discarded, then undoes the ability and gets it back.
// Failing output that proves it: "expect(received).toBe(expected) Expected: false Received: true"
// on the canUndo assertion (and the undo then succeeds, restoring the opponent's hand).
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { ladyTremaineBitterlyJealous } from "./115-lady-tremaine-bitterly-jealous";

const damagedTarget = createMockCharacter({
  id: "undo-leak-damaged-target",
  name: "Damaged Target",
  cost: 3,
  strength: 2,
  willpower: 5,
  lore: 1,
});

const opponentHandCardA = createMockCharacter({
  id: "undo-leak-opp-hand-a",
  name: "Opponent Hand Card A",
  cost: 2,
  strength: 1,
  willpower: 1,
  lore: 1,
});

const opponentHandCardB = createMockCharacter({
  id: "undo-leak-opp-hand-b",
  name: "Opponent Hand Card B",
  cost: 2,
  strength: 1,
  willpower: 1,
  lore: 1,
});

describe("undo barrier: random discard from an opponent's hand", () => {
  it("an ability that made the opponent discard at random cannot be undone", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: ladyTremaineBitterlyJealous, exerted: false }],
        deck: 2,
      },
      {
        play: [{ card: damagedTarget, damage: 1 }],
        hand: [opponentHandCardA, opponentHandCardB],
        deck: 2,
      },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(ladyTremaineBitterlyJealous, {
        ability: "THAT'S QUITE ENOUGH",
        targets: [damagedTarget],
      }),
    ).toBeSuccessfulCommand();

    // Precondition: a hidden card of the opponent's hand is now face up in their discard.
    expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(1);

    // The random outcome revealed hidden information to player one: it must be an undo barrier.
    expect(testEngine.asPlayerOne().canUndo()).toBe(false);
  });

  it("undoing it would put the revealed card back into the opponent's hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [{ card: ladyTremaineBitterlyJealous, exerted: false }],
        deck: 2,
      },
      {
        play: [{ card: damagedTarget, damage: 1 }],
        hand: [opponentHandCardA, opponentHandCardB],
        deck: 2,
      },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(ladyTremaineBitterlyJealous, {
        ability: "THAT'S QUITE ENOUGH",
        targets: [damagedTarget],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(1);

    // Must be refused. On the bug it succeeds and the discard pile is empty again.
    testEngine.asPlayerOne().undo();
    expect(testEngine.asPlayerTwo().getZonesCardCount().discard).toBe(1);
  });
});
