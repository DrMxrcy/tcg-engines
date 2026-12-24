import { describe, expect, it } from "bun:test";
import { createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from ".";

const loreFor = (on: "SELF" | "OPPONENT", timing: "whenever") => ({
  type: "triggered" as const,
  trigger: { event: "quest" as const, on, timing },
  effect: { type: "gain-lore" as const, amount: 1, target: "CONTROLLER" as const },
});
const quester = createMockCharacter({
  id: "undo-quester",
  name: "Quester",
  cost: 1,
  lore: 1,
  abilities: [loreFor("SELF", "whenever")],
});
const watcher = createMockCharacter({
  id: "undo-watcher",
  name: "Watcher",
  cost: 1,
  abilities: [loreFor("OPPONENT", "whenever")],
});

const triggeredCharacter = createMockCharacter({
  id: "undo-triggered-character",
  name: "Undo Triggered Character",
  cost: 2,
  strength: 2,
  willpower: 2,
  lore: 1,
  abilities: [
    {
      id: "undo-triggered-character-on-play",
      name: "ON PLAY",
      text: "ON PLAY When you play this character, draw a card.",
      type: "triggered",
      trigger: {
        event: "play",
        on: "SELF",
        timing: "when",
      },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "draw",
          amount: 1,
          target: "CONTROLLER",
        },
      },
    },
  ],
});

describe("undo across triggered abilities", () => {
  it("restores a played card and clears its unresolved trigger in one undo", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [triggeredCharacter],
      inkwell: triggeredCharacter.cost,
      deck: 2,
    });
    const player = testEngine.asPlayerOne();

    expect(player.playCard(triggeredCharacter)).toBeSuccessfulCommand();
    expect(player.getCardZone(triggeredCharacter)).toBe("play");
    expect(player.getBagCount()).toBe(1);
    expect(player.canUndo()).toBe(true);

    expect(player.undo()).toBeSuccessfulCommand();
    expect(player.getCardZone(triggeredCharacter)).toBe("hand");
    expect(player.getBagCount()).toBe(0);
  });
});

describe("undo of a move sent to the server with dispatch", () => {
  const setUp = (opponentPlay: (typeof watcher)[]) => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: quester, isDrying: false }], hand: [quester], inkwell: 1, deck: 5 },
      { play: opponentPlay, deck: 5 },
    );
    const server = g.asServer();
    const questerId = g.findCardInstanceId(quester, "play", PLAYER_ONE);
    return { g, server, quest: () => server.dispatch("quest", PLAYER_ONE, { cardId: questerId }) };
  };

  it("takes back the move and its automatic triggers at once", () => {
    const { g, server, quest } = setUp([]);
    expect(quest()).toBeSuccessfulCommand();
    const questStateID = server.getMoveHistory()[0]?.newStateID;
    expect(g.getLore(PLAYER_ONE)).toBe(2);
    expect(server.getMoveHistory().map((entry) => entry.moveId)).toEqual(["quest", "resolveBag"]);

    expect(server.undo(PLAYER_ONE)).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_ONE)).toBe(0);
    expect(server.getBagEffects()).toEqual([]);
    expect(server.canUndo(PLAYER_ONE)).toBe(false);
    expect(server.getMoveHistory().at(-1)).toMatchObject({
      undoneMoveId: "quest",
      undoneStateID: questStateID,
    });
    expect(quest()).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_ONE)).toBe(2);
  });

  it("belongs to the player who moved, also when an opponent's trigger resolved", () => {
    const { g, server, quest } = setUp([watcher]);
    expect(quest()).toBeSuccessfulCommand();
    expect([g.getLore(PLAYER_ONE), g.getLore(PLAYER_TWO)]).toEqual([2, 1]);
    expect(server.canUndo(PLAYER_TWO)).toBe(false);
    expect(server.undo(PLAYER_ONE)).toBeSuccessfulCommand();
    expect([g.getLore(PLAYER_ONE), g.getLore(PLAYER_TWO)]).toEqual([0, 0]);
  });
});
