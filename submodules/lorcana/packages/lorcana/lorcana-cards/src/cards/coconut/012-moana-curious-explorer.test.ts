// Coconut Moana - Curious Explorer (Beta): "During your turn, if you
// have a Moana, Heihei, or Pua character in play, you may ink an additional card.". A Coconut is outside the game (ruling Q1, plan 152): the
// fixture puts it in its player's `command` zone, where its abilities are on.

import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { coconutEngineCard } from "./coconut-card";
import { moanaCuriousExplorerCoconut } from "./012-moana-curious-explorer";

const moana = coconutEngineCard(moanaCuriousExplorerCoconut);
const P3 = "player_three";

const heihei = createMockCharacter({
  id: "coco-moana-heihei",
  name: "Heihei",
  version: "Test",
  cost: 1,
});
const moanaCharacter = createMockCharacter({
  id: "coco-moana-moana",
  name: "Moana",
  version: "Test",
  cost: 1,
});
const other = createMockCharacter({ id: "coco-moana-other", name: "Other", cost: 1 });
const inkA = createMockCharacter({ id: "coco-moana-ink-a", name: "Ink A", cost: 1 });
const inkB = createMockCharacter({ id: "coco-moana-ink-b", name: "Ink B", cost: 1 });

type Seat = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];

function threePlayers(p1: Seat, p2: Seat = { deck: 10 }, p3: Seat = { deck: 10 }) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10, ...p2 },
    { additionalPlayers: { [P3]: { deck: 10, ...p3 } } },
  );
}

function inkBoth(game: LorcanaMultiplayerTestEngine) {
  const [first, second] = game.getCardInstanceIdsInZone("hand", PLAYER_ONE);
  expect(game.asPlayerOne().ink(first!)).toBeSuccessfulCommand();
  return game.asPlayerOne().ink(second!);
}

describe("Coconut: Moana - Curious Explorer", () => {
  it("with a Heihei or a Moana character of yours in play, you ink a second card", () => {
    for (const named of [heihei, moanaCharacter]) {
      const game = threePlayers({ coconut: moana, hand: [inkA, inkB], play: [named] });
      expect(inkBoth(game)).toBeSuccessfulCommand();
      expect(game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(2);
    }
  });

  it("without a Moana, Heihei or Pua character of yours, only one card", () => {
    const game = threePlayers({ coconut: moana, hand: [inkA, inkB], play: [other] });
    expect(inkBoth(game)).not.toBeSuccessfulCommand();
    expect(game.getCardInstanceIdsInZone("inkwell", PLAYER_ONE)).toHaveLength(1);
  });

  it("an opponent's Heihei does not count for your Moana", () => {
    const game = threePlayers({ coconut: moana, hand: [inkA, inkB] }, { play: [heihei] });
    expect(inkBoth(game)).not.toBeSuccessfulCommand();
  });

  it("an opponent's Moana gives you no extra ink", () => {
    const game = threePlayers({ hand: [inkA, inkB], play: [heihei] }, { coconut: moana });
    expect(inkBoth(game)).not.toBeSuccessfulCommand();
  });
});
