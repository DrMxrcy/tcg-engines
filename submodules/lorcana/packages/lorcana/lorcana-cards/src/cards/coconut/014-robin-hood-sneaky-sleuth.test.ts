// Coconut Robin Hood - Sneaky Sleuth (Beta 1.1): "At the start of your first turn,
// you may play an item card named Robin's Bow from your collection for free. /
// Whenever you play a character named Robin Hood, deal 1 damage to chosen opposing
// character or location."
// Ruling Q4 (plan 152): the Bow comes from outside the deck and the 60 cards, and
// the trigger fires at the start of that player's first turn, starting player or not.

import { describe, expect, it } from "bun:test";
import { LorcanaServer, createRecordCardCatalog, type PlayerId } from "@tcg/lorcana-engine";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { robinsBow } from "../003/items/098-robins-bow";
import { coconutEngineCard, withCoconuts } from "./coconut-card";
import { robinHoodSneakySleuthCoconut } from "./014-robin-hood-sneaky-sleuth";

const robin = coconutEngineCard(robinHoodSneakySleuthCoconut);
const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = {}, p3: Seat = {}) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

type ZoneState = {
  ctx: { zones: { private: { zoneCards: Record<string, string[] | undefined> } } };
};
function zone(source: { getState(): unknown }, key: string): string[] {
  return (source.getState() as ZoneState).ctx.zones.private.zoneCards[key] ?? [];
}
const authoritative = (game: LorcanaMultiplayerTestEngine) => ({
  getState: () => game.getAuthoritativeState(),
});

const robinHood = createMockCharacter({ id: "coco-robin-robin", name: "Robin Hood", cost: 1 });
const littleJohn = createMockCharacter({ id: "coco-robin-john", name: "Little John", cost: 1 });
const guard = createMockCharacter({ id: "coco-robin-guard", name: "Guard", cost: 2, willpower: 4 });
const castle = createMockLocation({
  id: "coco-robin-castle",
  name: "Castle",
  cost: 2,
  willpower: 5,
});

describe("Coconut: Robin Hood - Sneaky Sleuth, the Bow", () => {
  function secondSeat() {
    const game = threePlayers({}, { coconut: robin, collection: [robinsBow] });
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getBagEffects()).toHaveLength(1);
    return game;
  }

  it("at the start of your first turn: play Robin's Bow for free from outside the deck", () => {
    const game = secondSeat();
    expect(game.asPlayerTwo().resolveNextBag({ resolveOptional: true })).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("play", PLAYER_TWO)).toHaveLength(1);
    expect(game.asPlayerTwo().getCard(robinsBow).zone).toBe("play");
    expect(zone(authoritative(game), `collection:${PLAYER_TWO}`)).toEqual([]);
    // The turn goes on: the card for the turn is drawn, nothing waits.
    expect(game.getCardInstanceIdsInZone("hand", PLAYER_TWO)).toHaveLength(1);
    expect(game.asPlayerTwo().getBagEffects()).toHaveLength(0);
  });

  it("you may decline, and it never comes back on a later turn", () => {
    const game = secondSeat();
    expect(game.asPlayerTwo().resolveNextBag({ resolveOptional: false })).toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("play", PLAYER_TWO)).toHaveLength(0);
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getBagEffects()).toHaveLength(0);
    expect(zone(authoritative(game), `collection:${PLAYER_TWO}`)).toHaveLength(1);
  });

  it("the starting player gets it on the game's first turn, and the Bow is never in the deck", () => {
    const filler = createMockCharacter({ id: "coco-robin-filler", name: "Filler", cost: 1 });
    const cardInstances: Record<string, string> = {};
    const owners: Record<string, string[]> = { [PLAYER_ONE]: [], [PLAYER_TWO]: [] };
    for (const playerId of [PLAYER_ONE, PLAYER_TWO]) {
      for (let index = 0; index < 20; index += 1) {
        cardInstances[`${playerId}-card-${index}`] = filler.id;
        owners[playerId]!.push(`${playerId}-card-${index}`);
      }
    }
    const setup = withCoconuts({
      cardsMaps: { cardInstances, owners },
      coconuts: { [PLAYER_ONE]: robinHoodSneakySleuthCoconut },
    });
    const bowId = "player_one-collection-0";
    expect(setup.matchRules.coconut.collectionCardIds).toEqual({ [PLAYER_ONE]: [bowId] });
    const server = new LorcanaServer({
      seed: "coconut-robin",
      matchID: "coconut-robin-match",
      gameID: "coconut-robin-game",
      goingFirst: PLAYER_ONE as PlayerId,
      cardCatalog: createRecordCardCatalog("coconut-robin-cards", {
        [filler.id]: filler,
        ...setup.cardDefinitions,
      }),
      players: [{ id: PLAYER_ONE }, { id: PLAYER_TWO }],
      cardsMaps: setup.cardsMaps,
      matchRules: setup.matchRules,
    });
    expect(zone(server, `deck:${PLAYER_ONE}`)).toHaveLength(20);
    expect(zone(server, `collection:${PLAYER_ONE}`)).toEqual([bowId]);

    expect(server.chooseFirstPlayer(PLAYER_ONE, PLAYER_ONE)).toBeSuccessfulCommand();
    expect(server.mulligan(PLAYER_ONE, [])).toBeSuccessfulCommand();
    expect(server.mulligan(PLAYER_TWO, [])).toBeSuccessfulCommand();
    const [bagEffect] = server.getBagEffects();
    expect(bagEffect?.controllerId).toBe(PLAYER_ONE as PlayerId);
    expect(server.resolveBag(bagEffect!.id, { resolveOptional: true })).toBeSuccessfulCommand();
    expect(zone(server, `play:${PLAYER_ONE}`)).toEqual([bowId]);
    expect(server.getState().ctx.status.phase).toBe("main");
  });
});

describe("Coconut: Robin Hood - Sneaky Sleuth, the ping", () => {
  it("you play a Robin Hood: 1 damage to any opponent's character or location", () => {
    const game = threePlayers(
      { coconut: robin, hand: [robinHood, robinHood], inkwell: 2 },
      { play: [guard] },
      { play: [castle] },
    );
    const [first, second] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
    const [guardId] = game.getCardInstanceIdsInZone("play", PLAYER_TWO);
    const [castleId] = game.getCardInstanceIdsInZone("play", P3);
    expect(game.asPlayerOne().playCard(first!)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextBag({ targets: [guardId!] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().playCard(second!)).toBeSuccessfulCommand();
    // Your own character is not a legal choice.
    expect(game.asPlayerOne().resolveNextBag({ targets: [first!] }).success).toBe(false);
    expect(game.asPlayerOne().resolveNextBag({ targets: [castleId!] })).toBeSuccessfulCommand();
    expect(game.asServer().getDamage(guardId!)).toBe(1);
    expect(game.asServer().getDamage(castleId!)).toBe(1);
  });

  it("another character, or an opponent's Robin Hood: nothing", () => {
    const game = threePlayers(
      { coconut: robin, hand: [littleJohn], inkwell: 1 },
      { hand: [robinHood], inkwell: 1, play: [guard] },
    );
    expect(game.asPlayerOne().playCard(littleJohn)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().playCard(robinHood)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagEffects()).toHaveLength(0);
  });
});
