// Plans 379, 380 and 381: what a player sends along with a card they play.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { developYourBrain } from "./001/actions/161-develop-your-brain";
import { bounce } from "./002/actions/097-bounce";
import { glimmerVsGlimmer } from "./005/actions/130-glimmer-vs-glimmer";
import { johnSmithUndauntedProtector } from "./011/characters/193-john-smith-undaunted-protector";

const mock = (id: string) => createMockCharacter({ id, name: id, cost: 1 });
const [mine, other, theirs, held] = ["mine", "other", "theirs", "held"].map(mock);

const looker = createMockCharacter({
  id: "looker",
  name: "looker",
  cost: 1,
  abilities: [
    {
      id: "look",
      type: "triggered",
      trigger: { event: "play", on: "SELF", timing: "when" },
      effect: {
        type: "scry",
        amount: 2,
        target: "CONTROLLER",
        destinations: [
          { zone: "deck-top", min: 1, max: 1 },
          { zone: "deck-bottom", remainder: true },
        ],
      },
    },
  ] as never,
});

describe("a guess at the cards on a deck, sent with the card that looks at them", () => {
  const play = (pick: (deck: string[]) => string[], sentByPlayer = true, extra = {}) => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [developYourBrain], inkwell: developYourBrain.cost, deck: 6 },
      { hand: [held!], deck: 6 },
    );
    const server = game.asServer();
    // The top of a deck is its last card.
    const deck = game.getCardInstanceIdsInZone("deck", PLAYER_ONE).toReversed();
    const [cardId] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const [chosen, ...rest] = pick(deck);
    const result = server.engine.executeMoveForPlayer(
      PLAYER_ONE,
      "playCard",
      {
        args: {
          cardId,
          cost: "standard",
          ...extra,
          destinations: [
            { zone: "hand", cards: [chosen] },
            { zone: "deck-bottom", cards: rest },
          ],
        },
      } as never,
      "player",
      { sentByPlayer },
    );
    const { G } = server.getState();
    return { game, server, deck, result, pending: G.pendingEffects };
  };

  it("is played as an answer when it is right", () => {
    const { game, deck, result, pending } = play(([first, second]) => [first!, second!]);
    expect(result.success).toBe(true);
    expect(pending).toHaveLength(0);
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toEqual([deck[0]!]);
  });

  it("costs the play when it is wrong: the player looks and is asked", () => {
    for (const pick of [
      (deck: string[]) => [deck[2]!, deck[3]!],
      (deck: string[]) => [deck[0]!, deck[4]!],
    ]) {
      const { game, server, result, pending } = play(pick);
      expect(result.success).toBe(true);
      expect(result.success && result.result?.undoable).toBe(false);
      expect(pending).toHaveLength(1);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(0);
      const [offer] = server.enumerateAutomatedActionsForCurrentActor().candidates;
      expect(server.executeAutomatedActionCandidateForCurrentActor(offer!).success).toBe(true);
      expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
    }
  });

  it("costs the play whatever else the player sends", () => {
    const { result, pending } = play((deck) => [deck[2]!, deck[3]!], true, { effectId: "x" });
    expect(result.success).toBe(true);
    expect(pending).toHaveLength(1);
  });

  it("is not kept in the history, which can be played again", () => {
    const { server } = play((deck) => [deck[2]!, deck[3]!]);
    const [last] = server.engine.getMoveHistory(1);
    expect(last).toMatchObject({ moveId: "playCard" });
    expect(JSON.stringify(last!.input)).not.toContain("destinations");
  });

  it("costs the answer of a trigger too", () => {
    for (const extra of [{}, { effectId: "x" }]) {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [looker], inkwell: looker.cost, deck: 6 },
        { deck: 6 },
      );
      const server = game.asServer();
      const [cardId] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
      const send = (moveId: string, args: Record<string, unknown>) =>
        server.engine.executeMoveForPlayer(PLAYER_ONE, moveId, { args } as never, "player", {
          sentByPlayer: true,
        });
      expect(send("playCard", { cardId, cost: "standard" }).success).toBe(true);
      const [trigger] = server.getState().G.triggeredAbilities.bag.items;
      const deck = game.getCardInstanceIdsInZone("deck", PLAYER_ONE).toReversed();
      const destinations = [
        { zone: "deck-top", cards: [deck[3]] },
        { zone: "deck-bottom", cards: [deck[4]] },
      ];
      const answer = send("resolveBag", { bagId: trigger!.id, ...extra, params: { destinations } });
      expect(answer.success).toBe(true);
      expect(server.getState().G.pendingEffects).toHaveLength(1);
    }
  });

  it("is still refused when the host itself sends it", () => {
    const { game, result } = play((deck) => [deck[2]!, deck[3]!], false);
    expect(result.success).toBe(false);
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
  });
});

describe("a character that must be chosen if able", () => {
  for (const card of [glimmerVsGlimmer, bounce]) {
    it(`does not stop ${card.name} from choosing the player's own character first`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [card], inkwell: card.cost, play: [mine!, other!], deck: 4 },
        { play: [johnSmithUndauntedProtector, theirs!], deck: 4 },
      );
      const player = game.asPlayerOne();
      const id = game.findCardInstanceId(mine!, "play", PLAYER_ONE);
      const wrong = game.findCardInstanceId(theirs!, "play", PLAYER_TWO);
      expect(player.playCard(card, { targets: [id, wrong] })).not.toBeSuccessfulCommand();
      expect(player.playCard(card, { targets: [id] })).toBeSuccessfulCommand();
    });
  }
});

describe("targets sent with a character", () => {
  it("are read by nothing, whatever they name, so the answer tells nothing", () => {
    const states = ["nothing", "own", "hand", "deck", "unknown"].map((kind) => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [mine!], inkwell: 1, play: [other!], deck: 4 },
        { hand: [held!], deck: 4 },
      );
      const server = game.asServer();
      const targets = {
        nothing: undefined,
        own: game.getCardInstanceIdsInZone("play", PLAYER_ONE),
        hand: game.getCardInstanceIdsInZone("hand", PLAYER_TWO),
        deck: game.getCardInstanceIdsInZone("deck", PLAYER_TWO).slice(0, 1),
        unknown: ["no-such-card"],
      }[kind];
      const [cardId] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
      const result = server.engine.executeMoveForPlayer(
        PLAYER_ONE,
        "playCard",
        { args: { cardId, cost: "standard", ...(targets ? { targets } : {}) } } as never,
        "player",
        { sentByPlayer: true },
      );
      expect(result.success).toBe(true);
      const { G, ctx } = server.getState();
      return JSON.stringify([G, ctx.zones]);
    });
    expect(new Set(states).size).toBe(1);
  });
});
