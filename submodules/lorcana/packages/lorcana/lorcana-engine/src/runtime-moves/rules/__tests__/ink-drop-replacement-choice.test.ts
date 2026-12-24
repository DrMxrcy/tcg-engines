// CR 7.7: an optional replacement changes the incoming event before it occurs.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "../../../testing";

const replacementSource = createMockCharacter({
  id: "ink-drop-replacement-source",
  name: "Replacement Source",
  cost: 1,
  abilities: [
    {
      type: "static",
      name: "Supercharge",
      text: "If you would get an ink drop, you may put the top card of your deck into your inkwell facedown and exerted instead.",
      effect: {
        type: "restriction",
        restriction: "would-gain-ink-drop-replacement",
        target: "SELF",
      },
    },
  ],
});
const sharedGain = createMockAction({
  id: "shared-ink-drop-gain",
  name: "Shared Gain",
  cost: 1,
  text: "Each player gets 2 ink drops.",
  abilities: [
    {
      type: "action",
      text: "Each player gets 2 ink drops.",
      effect: { type: "gain-ink-drop", amount: 2, target: "EACH_PLAYER" },
    },
  ],
});

describe("optional ink-drop replacement choices", () => {
  it("lets each affected player choose and does not repeat the choice for a declined drop", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [replacementSource],
        hand: [sharedGain],
        inkwell: 1,
        deck: 4,
      },
      { play: [replacementSource], deck: 4 },
    );
    expect(game.asPlayerOne().playCard(sharedGain)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().resolveNextPending({ choiceIndex: 0 })).not.toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(game.getInkDrops(PLAYER_ONE)).toBe(1);
    expect(game.getInkDrops(PLAYER_TWO)).toBe(1);
    expect(game.asPlayerOne().getZonesCardCount().deck).toBe(3);
    expect(game.asPlayerTwo().getZonesCardCount().deck).toBe(3);
    expect(game.asServer().getState().G.turnMetadata.inkDropsGainedThisTurn).toEqual({
      [PLAYER_ONE]: 1,
      [PLAYER_TWO]: 1,
    });
    game.dispose();
  });
});

// Plan 300: with several opponents, the one who would get the drop decides.
describe("ink-drop replacement with three players", () => {
  const PLAYER_THREE = "player_three";
  const drops = (id: string, target: unknown) =>
    createMockAction({
      id,
      name: id,
      cost: 0,
      abilities: [
        { type: "action", effect: { type: "gain-ink-drop", amount: 1, target } },
      ] as never,
    });
  const deckOf = (game: LorcanaMultiplayerTestEngine, player: string) =>
    game.getCardInstanceIdsInZone("deck", player).length;
  const create = (action: ReturnType<typeof drops>, twoReplaces: boolean) =>
    LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [action], deck: 4 },
      { play: twoReplaces ? [replacementSource] : [], deck: 4 },
      { additionalPlayers: { [PLAYER_THREE]: { play: [replacementSource], deck: 4 } } },
    );

  for (const twoReplaces of [false, true]) {
    for (const choiceIndex of [0, 1]) {
      it(`the chosen third player gets the prompt and the result (choice ${choiceIndex}, second player ${twoReplaces ? "also" : "doesn't"} replace)`, () => {
        const gift = drops("gift", { selector: "chosen", count: 1, excludeSelf: true });
        const game = create(gift, twoReplaces);
        expect(
          game.asPlayerOne().playCard(gift, { targets: [PLAYER_THREE] }),
        ).toBeSuccessfulCommand();
        expect(game.asPlayerTwo().resolveNextPending({ choiceIndex })).not.toBeSuccessfulCommand();
        expect(
          game.asLorcanaPlayer(PLAYER_THREE).resolveNextPending({ choiceIndex }),
        ).toBeSuccessfulCommand();
        expect([deckOf(game, PLAYER_TWO), deckOf(game, PLAYER_THREE)]).toEqual([
          4,
          choiceIndex === 0 ? 3 : 4,
        ]);
        expect([game.getInkDrops(PLAYER_TWO), game.getInkDrops(PLAYER_THREE)]).toEqual([
          0,
          choiceIndex,
        ]);
        game.dispose();
      });
    }
  }

  it("each opponent chooses for their own drop", () => {
    const rain = drops("rain", "EACH_OPPONENT");
    const game = create(rain, true);
    expect(game.asPlayerOne().playCard(rain)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(
      game.asLorcanaPlayer(PLAYER_THREE).resolveNextPending({ choiceIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect([deckOf(game, PLAYER_TWO), deckOf(game, PLAYER_THREE)]).toEqual([4, 3]);
    expect([game.getInkDrops(PLAYER_TWO), game.getInkDrops(PLAYER_THREE)]).toEqual([1, 0]);
    game.dispose();
  });

  it("a player who can't replace still gets the drop", () => {
    const rain = drops("rain", "EACH_OPPONENT");
    const game = create(rain, false);
    expect(game.asPlayerOne().playCard(rain)).toBeSuccessfulCommand();
    expect(
      game.asLorcanaPlayer(PLAYER_THREE).resolveNextPending({ choiceIndex: 1 }),
    ).toBeSuccessfulCommand();
    expect([game.getInkDrops(PLAYER_TWO), game.getInkDrops(PLAYER_THREE)]).toEqual([1, 1]);
    game.dispose();
  });
});
