import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import { mauriceUnconventionalInventor } from "./138-maurice-unconventional-inventor";
import { mauricesMachine } from "../items/151-maurices-machine";

const otherItem = createMockItem({
  id: "maurice-other-item",
  name: "Other Item",
  cost: 1,
});

describe("Maurice - Unconventional Inventor", () => {
  describe("HOW ON EARTH DID THAT HAPPEN? - When you play this character, you may banish chosen item of yours to draw a card. If the banished item is named Maurice's Machine, you may also banish chosen character with 2 {S} or less.", () => {
    it("triggers when played and creates a bag effect", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [mauriceUnconventionalInventor],
          inkwell: mauriceUnconventionalInventor.cost,
          play: [mauricesMachine],
        },
        {},
      );

      expect(
        testEngine.asPlayerOne().playCard(mauriceUnconventionalInventor),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getBagCount()).toBeGreaterThan(0);
    });

    it("banishes an item and draws a card when optional is accepted", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [mauriceUnconventionalInventor],
          inkwell: mauriceUnconventionalInventor.cost,
          play: [mauricesMachine],
          deck: 5,
        },
        {},
      );

      const handCountBefore = testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).length;

      expect(
        testEngine.asPlayerOne().playCard(mauriceUnconventionalInventor),
      ).toBeSuccessfulCommand();

      const bagId = testEngine.asPlayerOne().getBagEffects()[0]!.id;
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mauriceUnconventionalInventor, {
          resolveOptional: true,
          targets: [mauricesMachine],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(mauricesMachine)).toBe("discard");
      expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(handCountBefore);
    });

    it("banishes a non-Maurice's Machine item and draws a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [mauriceUnconventionalInventor],
          inkwell: mauriceUnconventionalInventor.cost,
          play: [otherItem],
          deck: 5,
        },
        {},
      );

      const handCountBefore = testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).length;

      expect(
        testEngine.asPlayerOne().playCard(mauriceUnconventionalInventor),
      ).toBeSuccessfulCommand();

      const bagId = testEngine.asPlayerOne().getBagEffects()[0]!.id;
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mauriceUnconventionalInventor, {
          resolveOptional: true,
          targets: [otherItem],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(otherItem)).toBe("discard");
      expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(handCountBefore);
    });

    it("declining the optional banish does not banish item or draw a card", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [mauriceUnconventionalInventor],
          inkwell: mauriceUnconventionalInventor.cost,
          play: [mauricesMachine],
          deck: 5,
        },
        {},
      );

      const handCountBefore = testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).length;

      expect(
        testEngine.asPlayerOne().playCard(mauriceUnconventionalInventor),
      ).toBeSuccessfulCommand();

      const bagId = testEngine.asPlayerOne().getBagEffects()[0]!.id;
      expect(
        testEngine.asPlayerOne().resolvePendingByCard(mauriceUnconventionalInventor, {
          resolveOptional: false,
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(mauricesMachine)).toBe("play");
      expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE).length).toBe(
        handCountBefore - 1,
      );
    });

    it("after Maurice's Machine is banished, may banish a character with 2 strength or less", () => {
      const weak = createMockCharacter({ id: "maurice-weak", name: "Weak", cost: 1, strength: 2 });
      const strong = createMockCharacter({
        id: "maurice-strong",
        name: "Strong",
        cost: 3,
        strength: 3,
      });
      for (const item of [mauricesMachine, otherItem]) {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
          {
            hand: [mauriceUnconventionalInventor],
            inkwell: mauriceUnconventionalInventor.cost,
            play: [item],
            deck: 5,
          },
          { play: [weak, strong], deck: 5 },
        );
        const player = testEngine.asPlayerOne();

        expect(player.playCard(mauriceUnconventionalInventor)).toBeSuccessfulCommand();
        expect(
          player.resolvePendingByCard(mauriceUnconventionalInventor, {
            resolveOptional: true,
            targets: [item],
          }),
        ).toBeSuccessfulCommand();

        if (item === otherItem) {
          expect(player.getPendingEffects()).toHaveLength(0);
          expect(testEngine.asPlayerTwo().getCardZone(weak)).toBe("play");
          continue;
        }
        expect(player.getPendingEffects()).toHaveLength(1);
        expect(
          player.resolveNextPending({ resolveOptional: true, targets: [strong] }).success,
        ).toBe(false);
        expect(
          player.resolveNextPending({ resolveOptional: true, targets: [weak] }),
        ).toBeSuccessfulCommand();
        expect(testEngine.asPlayerTwo().getCardZone(weak)).toBe("discard");
        expect(testEngine.asPlayerTwo().getCardZone(strong)).toBe("play");
      }
    });
  });
});
