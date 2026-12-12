import { describe, expect, it } from "bun:test";
import {
  createMockCharacter,
  createMockLocation,
  LorcanaMultiplayerTestEngine,
} from "@tcg/lorcana-engine/testing";
import { rayaGuardianOfTheDragonGem } from "./122-raya-guardian-of-the-dragon-gem";

const location = createMockLocation({ id: "raya-location", name: "Test Location", cost: 1 });
const atLocation = createMockCharacter({ id: "raya-at-location", name: "At Location", cost: 1 });
const notAtLocation = createMockCharacter({
  id: "raya-not-at-location",
  name: "Not At Location",
  cost: 1,
});
const opposing = createMockCharacter({ id: "raya-opposing", name: "Opposing", cost: 1 });

function setup() {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    {
      hand: [rayaGuardianOfTheDragonGem],
      inkwell: rayaGuardianOfTheDragonGem.cost,
      deck: 3,
      play: [
        location,
        { card: atLocation, exerted: true, atLocation: location },
        { card: notAtLocation, exerted: true },
      ],
    },
    { play: [{ card: opposing, exerted: true }], deck: 3 },
  );
}

describe("Raya - Guardian of the Dragon Gem", () => {
  describe("WE HAVE TO COME TOGETHER - When you play this character, ready chosen character of yours at a location. They can't quest for the rest of this turn.", () => {
    it("only offers your characters at a location", () => {
      const testEngine = setup();
      expect(testEngine.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();

      const bag = testEngine.asPlayerOne().getBagEffects();
      expect(bag).toHaveLength(1);
      const info = testEngine.asPlayerOne().getEffectTargetInfo(bag[0]!.id);
      const candidates = (info?.cardCandidates ?? []).map((candidate: unknown) =>
        typeof candidate === "string" ? candidate : (candidate as { id: string }).id,
      );

      expect(candidates).toEqual([testEngine.findCardInstanceId(atLocation, "play", "player_one")]);
    });

    it("does not ready your character that is not at a location", () => {
      const testEngine = setup();
      expect(testEngine.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();

      testEngine.asPlayerOne().resolveNextBag({ targets: [notAtLocation] });

      expect(testEngine.isExerted(notAtLocation)).toBe(true);
    });

    it("does not ready an opposing character", () => {
      const testEngine = setup();
      expect(testEngine.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();

      testEngine.asPlayerOne().resolveNextBag({ targets: [opposing] });

      expect(testEngine.isExerted(opposing)).toBe(true);
    });

    it("readies the chosen character, who can't quest; Raya can still quest", () => {
      const testEngine = setup();
      expect(testEngine.asPlayerOne().playCard(rayaGuardianOfTheDragonGem)).toBeSuccessfulCommand();

      testEngine.asPlayerOne().resolveNextBag({ targets: [atLocation] });

      expect(testEngine.isExerted(atLocation)).toBe(false);
      expect(testEngine.hasRestriction(atLocation, "cant-quest")).toBe(true);
      expect(testEngine.hasRestriction(rayaGuardianOfTheDragonGem, "cant-quest")).toBe(false);
    });
  });
});
