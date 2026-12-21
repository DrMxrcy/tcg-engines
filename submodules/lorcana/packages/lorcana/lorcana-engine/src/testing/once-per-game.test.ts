// Official CR 6.1.13.2: a "once per game" ability checks whether it already
// resolved this game; copies of the same ability check independently.
// Coconut ruling Q3: tracked per player and per ability for the whole game.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "./index";

const P3 = "player_three";

const oncePerGame = createMockCharacter({
  id: "once-per-game-source",
  name: "Once Per Game",
  cost: 1,
  abilities: [
    {
      type: "activated",
      id: "once-per-game-1",
      name: "ONCE PER GAME",
      text: "Once per game during your turn, gain 1 lore.",
      cost: {},
      restrictions: [{ type: "once-per-game" }, { type: "during-turn", whose: "your" }],
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
  ],
});

const oncePerTurn = createMockCharacter({
  id: "once-per-turn-source",
  name: "Once Per Turn",
  cost: 1,
  abilities: [
    {
      type: "activated",
      id: "once-per-turn-1",
      name: "ONCE PER TURN",
      text: "Once during your turn, gain 1 lore.",
      cost: {},
      restrictions: [{ type: "once-per-turn" }],
      effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
    },
  ],
});

function threePlayers(p1: object, p2: object = { deck: 10 }, p3: object = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

function passRound(g: LorcanaMultiplayerTestEngine): void {
  expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(g.asLorcanaPlayer(P3).passTurn()).toBeSuccessfulCommand();
}

describe("once-per-game activated abilities (CR 6.1.13.2)", () => {
  it("can be used once, never again this turn or in later turns", () => {
    const g = threePlayers({ play: [{ card: oncePerGame, isDrying: false }] });
    const [sourceId] = g.getCardInstanceIdsInZone("play", "player_one");

    expect(g.asPlayerOne().activateAbility(sourceId!, "ONCE PER GAME")).toBeSuccessfulCommand();
    expect(g.getLore("player_one")).toBe(1);

    const sameTurn = g.asPlayerOne().activateAbility(sourceId!, "ONCE PER GAME");
    expect(sameTurn.success).toBe(false);
    expect((sameTurn as { errorCode?: string }).errorCode).toBe("ABILITY_USES_EXHAUSTED");

    for (let round = 0; round < 3; round += 1) {
      passRound(g);
      const later = g.asPlayerOne().activateAbility(sourceId!, "ONCE PER GAME");
      expect(later.success).toBe(false);
      expect((later as { errorCode?: string }).errorCode).toBe("ABILITY_USES_EXHAUSTED");
    }
    expect(g.getLore("player_one")).toBe(1);
  });

  it("checks each copy independently", () => {
    const g = threePlayers({
      play: [
        { card: oncePerGame, isDrying: false },
        { card: oncePerGame, isDrying: false },
      ],
    });
    const [first, second] = g.getCardInstanceIdsInZone("play", "player_one");

    expect(g.asPlayerOne().activateAbility(first!, "ONCE PER GAME")).toBeSuccessfulCommand();
    expect(g.asPlayerOne().activateAbility(second!, "ONCE PER GAME")).toBeSuccessfulCommand();
    expect(g.asPlayerOne().activateAbility(first!, "ONCE PER GAME").success).toBe(false);
    expect(g.asPlayerOne().activateAbility(second!, "ONCE PER GAME").success).toBe(false);
    expect(g.getLore("player_one")).toBe(2);
  });

  it("is tracked per player: one player's use leaves another player's copy available", () => {
    const g = threePlayers(
      { play: [{ card: oncePerGame, isDrying: false }] },
      { play: [{ card: oncePerGame, isDrying: false }] },
    );
    const [mine] = g.getCardInstanceIdsInZone("play", "player_one");
    const [theirs] = g.getCardInstanceIdsInZone("play", "player_two");

    expect(g.asPlayerOne().activateAbility(mine!, "ONCE PER GAME")).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().activateAbility(theirs!, "ONCE PER GAME")).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().activateAbility(theirs!, "ONCE PER GAME").success).toBe(false);
    expect(g.getLore("player_one")).toBe(1);
    expect(g.getLore("player_two")).toBe(1);
  });

  it("leaves once-per-turn abilities usable again on the next turn", () => {
    const g = threePlayers({ play: [{ card: oncePerTurn, isDrying: false }] });
    const [sourceId] = g.getCardInstanceIdsInZone("play", "player_one");

    expect(g.asPlayerOne().activateAbility(sourceId!, "ONCE PER TURN")).toBeSuccessfulCommand();
    expect(g.asPlayerOne().activateAbility(sourceId!, "ONCE PER TURN").success).toBe(false);
    passRound(g);
    expect(g.asPlayerOne().activateAbility(sourceId!, "ONCE PER TURN")).toBeSuccessfulCommand();
    expect(g.getLore("player_one")).toBe(2);
  });
});
