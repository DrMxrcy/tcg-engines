import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { bodyguard } from "../../../helpers/abilities/bodyguard";
import { shereKhanKhanIndustriesCeo } from "./195-shere-khan-khan-industries-ceo";

// Handoff 3 item 11b. NEW INCENTIVE: "chosen character can challenge ready
// characters this turn." Bodyguard's limiter (CR 8.3.3): "If an opponent would choose
// one of your characters to challenge, they must choose this character or another
// character with Bodyguard if able." It is not limited to exerted Bodyguards, so once
// a ready Bodyguard is a legal defender it must be chosen.
const bruiser = createMockCharacter({
  id: "khan-bg-bruiser",
  name: "Bruiser",
  cost: 3,
  strength: 4,
  willpower: 6,
});
const readyGuard = createMockCharacter({
  id: "khan-bg-ready-guard",
  name: "Ready Guard",
  cost: 3,
  strength: 1,
  willpower: 6,
  abilities: [bodyguard],
});
const otherDefender = createMockCharacter({
  id: "khan-bg-other",
  name: "Other Defender",
  cost: 2,
  strength: 1,
  willpower: 6,
});

function setup(otherExerted: boolean) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [shereKhanKhanIndustriesCeo],
      inkwell: shereKhanKhanIndustriesCeo.cost,
      play: [{ card: bruiser, isDrying: false }],
      deck: 3,
    },
    {
      play: [
        { card: readyGuard, isDrying: false },
        { card: otherDefender, exerted: otherExerted, isDrying: false },
      ],
      deck: 3,
    },
  );
  expect(g.asPlayerOne().playCard(shereKhanKhanIndustriesCeo)).toBeSuccessfulCommand();
  expect(
    g.asPlayerOne().resolvePendingByCard(shereKhanKhanIndustriesCeo, { targets: [bruiser] }),
  ).toBeSuccessfulCommand();
  return g;
}

describe("Shere Khan - Khan Industries CEO - NEW INCENTIVE vs a ready Bodyguard", () => {
  it("must challenge the ready Bodyguard instead of a ready non-Bodyguard", () => {
    const g = setup(false);
    expect(g.asPlayerOne().challenge(bruiser, otherDefender)).not.toBeSuccessfulCommand();
    expect(g.asPlayerOne().challenge(bruiser, readyGuard)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getDamage(readyGuard)).toBe(4);
  });

  it("must challenge the ready Bodyguard instead of an exerted non-Bodyguard", () => {
    const g = setup(true);
    expect(g.asPlayerOne().challenge(bruiser, otherDefender)).not.toBeSuccessfulCommand();
    expect(g.asPlayerOne().challenge(bruiser, readyGuard)).toBeSuccessfulCommand();
  });
});
