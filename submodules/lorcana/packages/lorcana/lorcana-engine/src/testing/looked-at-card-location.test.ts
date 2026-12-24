import { describe, expect, it } from "bun:test";
import { createMockAction, createMockCharacter } from "./card-mocks";
import { LorcanaMultiplayerTestEngine, PLAYER_ONE, PLAYER_TWO } from "./index";

const secrets = ["One", "Two", "Three", "Four"].map((name) =>
  createMockCharacter({ id: `located-${name}`, name, cost: 1, inkable: true }),
);

/** The card positions in the state this player's client receives. */
function indexSeenBy(
  engine: LorcanaMultiplayerTestEngine,
  playerID: string,
): Record<string, unknown> {
  const view = engine
    .getServerEngine()
    .getRuntime()
    .getFilteredView({ role: "player", playerID } as never);
  return view.ctx.zones?.private?.cardIndex ?? {};
}

// Plan 298: what a player saw doesn't show where the card is afterwards.
describe("the location of a card another player looked at", () => {
  it("ends the look when its owner inks it", () => {
    const look = createMockCharacter({
      id: "hand-looker",
      name: "Hand Looker",
      cost: 1,
      abilities: [
        {
          type: "activated",
          cost: {},
          effect: { type: "reveal-hand", target: "OPPONENT", visibility: "controller" },
        },
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [look], deck: 3 },
      { hand: secrets, deck: 3 },
    );
    const [one, two] = [engine.asPlayerOne(), engine.asPlayerTwo()];
    const card = engine.getCardInstanceIdsInZone("hand", PLAYER_TWO)[0]!;
    const seenByOne = () => indexSeenBy(engine, PLAYER_ONE)[card];
    expect(one.activateAbility(look)).toBeSuccessfulCommand();
    expect(seenByOne()).toBeDefined();
    // The look is still open when the next move is made.
    expect(one.passTurn()).toBeSuccessfulCommand();
    expect(two.ink(card)).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("inkwell", PLAYER_TWO)).toEqual([card]);
    // Inking shows the card to all for a moment; the look itself has ended.
    const windows = engine.getAuthoritativeState().ctx.zones.reveals.active;
    expect(
      windows.filter((window) => window.visibleTo !== "all" && window.cardIDs.includes(card)),
    ).toEqual([]);
  });

  it("is lost when it goes into the deck", () => {
    const look = createMockCharacter({
      id: "hand-looker-deck",
      name: "Hand Looker",
      cost: 1,
      abilities: [
        {
          type: "activated",
          cost: {},
          effect: { type: "reveal-hand", target: "OPPONENT", visibility: "controller" },
        },
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [look], deck: 3 },
      { hand: secrets, deck: 3 },
    );
    const [card, kept] = engine.getCardInstanceIdsInZone("hand", PLAYER_TWO) as unknown as [
      string,
      string,
    ];
    expect(engine.asPlayerOne().activateAbility(look)).toBeSuccessfulCommand();
    expect(indexSeenBy(engine, PLAYER_ONE)[card]).toBeDefined();
    expect(
      engine.asServer().manualMoveCard(card as never, `deck:${PLAYER_TWO}` as never),
    ).toBeSuccessfulCommand();
    expect(engine.getCardInstanceIdsInZone("deck", PLAYER_TWO)).toContain(card as never);
    expect(indexSeenBy(engine, PLAYER_ONE)[card]).toBeUndefined();
    // The cards that stayed in the hand are still shown.
    expect(indexSeenBy(engine, PLAYER_ONE)[kept]).toBeDefined();
  });

  it("is lost when the deck is shuffled", () => {
    const reveal = createMockAction({
      id: "reveal-then-shuffle",
      name: "Reveal Then Shuffle",
      cost: 1,
      abilities: [
        {
          type: "action",
          effect: {
            type: "reveal-until-match",
            target: "CONTROLLER",
            filter: { type: "card-type", cardType: "item" },
            shuffle: true,
          },
        },
      ] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [reveal], inkwell: 1, deck: secrets },
      { deck: 3 },
    );
    expect(engine.asPlayerOne().playCard(reveal)).toBeSuccessfulCommand();
    const deck = engine.getCardInstanceIdsInZone("deck", PLAYER_ONE);
    expect(deck).toHaveLength(secrets.length);
    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      const seen = indexSeenBy(engine, playerId);
      expect(deck.filter((id) => id in seen)).toEqual([]);
    }
  });
});
