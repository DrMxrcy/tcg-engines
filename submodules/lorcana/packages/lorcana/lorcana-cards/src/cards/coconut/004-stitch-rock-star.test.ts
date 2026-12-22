// Coconut Stitch - Rock Star (Beta 1.1): "Once during your turn, you may play a
// character with cost 2 or less for free. If that character was named Lilo or
// Stitch, chosen character gets +1 {L} this turn." Used like an activated
// ability (ruling Q15, plan 152).

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { stitchRockStarCoconut } from "./004-stitch-rock-star";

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

const stitch = coconutEngineCard(stitchRockStarCoconut);

const lilo = createMockCharacter({ id: "coco-stitch-lilo", name: "Lilo", cost: 2, lore: 1 });
const plain = createMockCharacter({ id: "coco-stitch-plain", name: "Plain", cost: 2, lore: 1 });
const big = createMockCharacter({ id: "coco-stitch-big", name: "Stitch", cost: 3, lore: 1 });
const quester = createMockCharacter({
  id: "coco-stitch-quester",
  name: "Quester",
  cost: 4,
  lore: 2,
});

describe("Coconut: Stitch - Rock Star", () => {
  it("plays a cost-2 Lilo for free, then chosen character gets +1 {L} this turn, once a turn", () => {
    const game = threePlayers({
      coconut: stitch,
      hand: [lilo],
      play: [{ card: quester, isDrying: false }],
    });
    const coconut = coconutOf(game, PLAYER_ONE);
    // Lilo is the only character it can play; then choose the character for +1 {L}.
    expect(
      game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().resolveNextPending({ targets: [quester] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getCardZone(lilo)).toBe("play");
    expect(game.asPlayerOne().getCardLore(quester)).toBe(3);
    expect(game.asPlayerOne().getCardLore(lilo)).toBe(1);
    expect(game.asPlayerOne().activateAbility(coconut, { abilityIndex: 0 }).success).toBe(false);
  });

  it("with several characters to play: first choose which one, then who gets +1 {L}", () => {
    const setup = () =>
      threePlayers({
        coconut: stitch,
        hand: [lilo, plain],
        play: [{ card: quester, isDrying: false }],
      });
    const other = setup();
    expect(
      other.asPlayerOne().activateAbility(coconutOf(other, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(other.asPlayerOne().resolveNextPending({ targets: [lilo] })).toBeSuccessfulCommand();
    expect(other.asPlayerOne().getCardZone(lilo)).toBe("play");
    expect(other.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(other.asPlayerOne().resolveNextPending({ targets: [quester] })).toBeSuccessfulCommand();
    expect(other.asPlayerOne().getCardLore(quester)).toBe(3);
    expect(other.asPlayerOne().getCardLore(lilo)).toBe(1);
    expect(other.asPlayerOne().getCardZone(plain)).toBe("hand");

    // The character just played is a legal choice too.
    const same = setup();
    expect(
      same
        .asPlayerOne()
        .activateAbility(coconutOf(same, PLAYER_ONE), { abilityIndex: 0, targets: [lilo] }),
    ).toBeSuccessfulCommand();
    expect(same.asPlayerOne().getPendingEffects()).toHaveLength(1);
    expect(same.asPlayerOne().resolveNextPending({ targets: [lilo] })).toBeSuccessfulCommand();
    expect(same.asPlayerOne().getCardLore(lilo)).toBe(2);
    expect(same.asPlayerOne().getCardLore(quester)).toBe(2);
  });

  it("a character not named Lilo or Stitch is played for free with no lore bonus", () => {
    const game = threePlayers({
      coconut: stitch,
      hand: [plain],
      play: [{ card: quester, isDrying: false }],
    });
    expect(
      game.asPlayerOne().activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0 }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(game.asPlayerOne().getCardZone(plain)).toBe("play");
    expect(game.asPlayerOne().getCardLore(quester)).toBe(2);
    expect(game.asPlayerOne().getCardLore(plain)).toBe(1);
  });

  it("a character with cost 3 can't be played with it", () => {
    const game = threePlayers({ coconut: stitch, hand: [big] });
    game
      .asPlayerOne()
      .activateAbility(coconutOf(game, PLAYER_ONE), { abilityIndex: 0, targets: [big] });
    expect(game.asPlayerOne().getCardZone(big)).toBe("hand");
  });

  it("an opponent's Stitch can't be used by you", () => {
    const game = threePlayers({ hand: [lilo] }, { coconut: stitch });
    const result = game
      .asPlayerOne()
      .activateAbility(coconutOf(game, PLAYER_TWO), { abilityIndex: 0, targets: [lilo] });
    expect(result.success).toBe(false);
    expect(game.asPlayerOne().getCardZone(lilo)).toBe("hand");
  });
});
