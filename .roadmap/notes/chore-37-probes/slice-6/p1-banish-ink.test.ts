import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { ellieFredricksenAdventurePartner } from "../013/characters/149-ellie-fredricksen-adventure-partner";
import { ichabodCraneScaredOutOfHisMind } from "../010/characters/152-ichabod-crane-scared-out-of-his-mind";
import { idunaCaringMother } from "../004/characters/147-iduna-caring-mother";

const killer = createMockCharacter({ id: "p1-killer", name: "Killer", cost: 3, strength: 6, willpower: 6 });

// printed: "When this character is banished, you may put this card into your inkwell facedown and exerted."
const cases = [
  ["Ellie Fredricksen - Adventure Partner / ALWAYS WITH YOU", ellieFredricksenAdventurePartner],
  ["Ichabod Crane - Scared Out of His Mind / CHILLING TALE", ichabodCraneScaredOutOfHisMind],
  ["Iduna - Caring Mother / ENDURING LOVE", idunaCaringMother],
] as const;

for (const [label, card] of cases) {
  describe(label, () => {
    it("banished in a challenge: accept -> card goes to its owner's inkwell, exerted", () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card, exerted: true, isDrying: false }], deck: 4 },
        { play: [{ card: killer, isDrying: false }], deck: 4 },
      );
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().challenge(killer, card)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getBagCount()).toBe(1);
      expect(e.asPlayerOne().resolvePendingByCard(card, { resolveOptional: true })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(card)).toBe("inkwell");
      expect(e.isExerted(card)).toBe(true);
    });
    it("banished in a challenge: decline -> card goes to discard", () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card, exerted: true, isDrying: false }], deck: 4 },
        { play: [{ card: killer, isDrying: false }], deck: 4 },
      );
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().challenge(killer, card)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().resolvePendingByCard(card, { resolveOptional: false })).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getCardZone(card)).toBe("discard");
    });
  });
}
