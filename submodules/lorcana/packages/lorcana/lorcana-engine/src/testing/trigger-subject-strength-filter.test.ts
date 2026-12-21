// "chosen opposing character with less {S} than them" (Mr. Incredible Coconut): a
// strength-comparison filter can compare with the trigger subject's {S}.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, createMockCharacter } from "./index";

const P3 = "player_three";

const watcher = createMockCharacter({
  id: "subject-strength-watcher",
  name: "Watcher",
  cost: 1,
  abilities: [
    {
      type: "triggered",
      id: "subject-strength-watcher-1",
      text: "Whenever you play a character, exert chosen opposing character with less {S} than them.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "character" },
        timing: "whenever",
      },
      effect: {
        type: "exert",
        target: {
          selector: "chosen",
          count: 1,
          owner: "opponent",
          zones: ["play"],
          cardTypes: ["character"],
          filter: [{ type: "strength-comparison", comparison: "less", value: "trigger-subject" }],
        },
      },
    },
  ],
});
const entrant = createMockCharacter({
  id: "subject-strength-entrant",
  name: "Entrant",
  cost: 2,
  strength: 3,
});
const weaker = createMockCharacter({
  id: "subject-strength-weaker",
  name: "Weaker",
  cost: 1,
  strength: 2,
});
const asStrong = createMockCharacter({
  id: "subject-strength-as-strong",
  name: "As Strong",
  cost: 1,
  strength: 3,
});

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, hand: [entrant], inkwell: 2, play: [{ card: watcher, isDrying: false }] },
    { deck: 10 },
    {
      additionalPlayers: {
        [P3]: {
          deck: 10,
          play: [
            { card: weaker, isDrying: false },
            { card: asStrong, isDrying: false },
          ],
        },
      },
    },
  );
}

function resolveWith(game: LorcanaMultiplayerTestEngine, targetId: string) {
  const p1 = game.asPlayerOne();
  return p1.getBagEffects().some((bag) => bag.controllerId === PLAYER_ONE)
    ? p1.resolveNextBag({ targets: [targetId] })
    : p1.resolveNextPending({ targets: [targetId] });
}

describe('strength-comparison against "trigger-subject"', () => {
  it("a character with less {S} than the trigger subject can be chosen", () => {
    const game = setup();
    const [weakerId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(entrant)).toBeSuccessfulCommand();
    expect(resolveWith(game, weakerId!)).toBeSuccessfulCommand();
    expect(game.isExertedByInstance(weakerId!)).toBe(true);
  });

  it("a character with as much {S} as the trigger subject cannot", () => {
    const game = setup();
    const [, asStrongId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(entrant)).toBeSuccessfulCommand();
    resolveWith(game, asStrongId!);
    expect(game.isExertedByInstance(asStrongId!)).toBe(false);
  });
});
