// Coconut Peter Pan & Tinker Bell - Fast Friends (Beta 2): "Once during your turn,
// you may give chosen character Evasive until the start of your next turn. If
// they already had Evasive, they get +1 {L} until the start of your next turn."
// Used like an activated ability (ruling Q15).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { peterPanTinkerBellFastFriendsCoconut } from "./021-peter-pan-tinker-bell-fast-friends";
import { evasive } from "../../helpers/abilities/evasive";

const P3 = "player_three";

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    {
      additionalPlayers: { [P3]: { deck: 10, ...p3 } },
    },
  );
}

function coconutOf(game: LorcanaMultiplayerTestEngine, playerId: string) {
  const state = game.getAuthoritativeState() as unknown as {
    ctx: { zones: { private: { zoneCards: Record<string, string[] | undefined> } } };
  };
  const [id] = state.ctx.zones.private.zoneCards[`command:${playerId}`] ?? [];
  expect(id).toBeDefined();
  return id!;
}

const fastFriends = coconutEngineCard(peterPanTinkerBellFastFriendsCoconut);

const walker = createMockCharacter({ id: "coco-pp-walker", name: "Walker", cost: 2, lore: 1 });
const flyer = createMockCharacter({
  id: "coco-pp-flyer",
  name: "Flyer",
  cost: 2,
  lore: 1,
  abilities: [evasive],
});

describe("Coconut: Peter Pan & Tinker Bell - Fast Friends", () => {
  it("a character without Evasive gains Evasive and no lore, until the start of your next turn", () => {
    const game = threePlayers({ coconut: fastFriends, play: [{ card: walker, isDrying: false }] });
    const coconut = coconutOf(game, PLAYER_ONE);
    expect(game.asPlayerOne().hasKeyword(walker, "Evasive")).toBe(false);
    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0, targets: [walker] }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().hasKeyword(walker, "Evasive")).toBe(true);
    expect(game.asPlayerOne().getCardLore(walker)).toBe(1);
    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0, targets: [walker] }).success,
    ).toBe(false);

    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerOne().hasKeyword(walker, "Evasive")).toBe(true);
    expect(game.asLorcanaPlayer(P3).passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerOne().hasKeyword(walker, "Evasive")).toBe(false);
  });

  it("a character that already had Evasive gets +1 {L} until the start of your next turn", () => {
    const game = threePlayers({ coconut: fastFriends, play: [{ card: flyer, isDrying: false }] });
    expect(
      game
        .asPlayerOne()
        .activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0, targets: [flyer] }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardLore(flyer)).toBe(2);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardLore(flyer)).toBe(2);
    expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(game.asLorcanaPlayer(P3).passTurn()).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardLore(flyer)).toBe(1);
  });

  it("an opponent's Fast Friends can't be used by you", () => {
    const game = threePlayers(
      { play: [{ card: walker, isDrying: false }] },
      { coconut: fastFriends },
    );
    expect(
      game
        .asPlayerOne()
        .activateAbility(coconutOf(game, PLAYER_TWO), { abilityIndex: 0, targets: [walker] })
        .success,
    ).toBe(false);
    expect(game.asPlayerOne().hasKeyword(walker, "Evasive")).toBe(false);
  });
});
