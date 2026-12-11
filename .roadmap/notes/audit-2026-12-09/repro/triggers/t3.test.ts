import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { grammaTalaStoryteller } from "../../001/characters/146-gramma-tala-storyteller";
import { dawsonPuzzlingSleuth } from "../../007/characters/161-dawson-puzzling-sleuth";
import { chiefTuiWeavingATale } from "../../011/characters/161-chief-tui-weaving-a-tale";

const attacker = createMockCharacter({ id: "t3-attacker", name: "Attacker", cost: 3, strength: 3, willpower: 3 });

for (const [label, card] of [["Dawson", dawsonPuzzlingSleuth], ["Chief Tui", chiefTuiWeavingATale]] as const) {
  describe("T3 " + label, () => {
    it("ink-trigger must not fire on opponent's turn", () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: grammaTalaStoryteller, exerted: true }, card], deck: 4 },
        { play: [attacker], deck: 3 },
      );
      expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(e.asPlayerTwo().challenge(attacker, grammaTalaStoryteller)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getBagCount()).toBe(1);
      expect(e.asPlayerOne().resolvePendingByCard(grammaTalaStoryteller, { resolveOptional: true })).toBeSuccessfulCommand();
      // control: Tala went into P1 inkwell during P2's turn
      expect(e.asPlayerOne().getCardZone(grammaTalaStoryteller)).toBe("inkwell");
      // rule: "Once during your turn" -> no trigger on opponent's turn
      console.log("BAG", label, JSON.stringify(e.asPlayerOne().getBagEffects()).slice(0,400));
      expect(e.asPlayerOne().getBagCount()).toBe(0);
    });
    it("control: same trigger DOES fire on own turn", () => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [card], hand: [attacker], deck: 4 },
        { deck: 3 },
      );
      expect(e.asPlayerOne().ink(attacker)).toBeSuccessfulCommand();
      expect(e.asPlayerOne().getBagCount()).toBe(1);
    });
  });
}
