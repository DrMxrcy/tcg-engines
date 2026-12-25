import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { sisuUnitingDragon } from "./054-sisu-uniting-dragon";

const dragonOne = createMockCharacter({
  id: "sisu-dragon-one",
  name: "Dragon One",
  cost: 3,
  classifications: ["Storyborn", "Hero", "Dragon"],
});

const dragonTwo = createMockCharacter({
  id: "sisu-dragon-two",
  name: "Dragon Two",
  cost: 4,
  classifications: ["Storyborn", "Ally", "Dragon"],
});

const nonDragon = createMockCharacter({
  id: "sisu-non-dragon",
  name: "Non Dragon",
  cost: 2,
  classifications: ["Storyborn", "Hero"],
});

describe("Sisu - Uniting Dragon", () => {
  describe("TRUST BUILDS TRUST", () => {
    it("puts a Dragon character card into hand when questing", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon],
        deck: [dragonOne],
      });

      expect(testEngine.asPlayerOne().quest(sisuUnitingDragon)).toBeSuccessfulCommand();

      // Triggered ability fires: reveal top card (dragonOne), it's a Dragon → put in hand
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          destinations: [{ zone: "hand", cards: [dragonOne] }],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(dragonOne)).toBe("hand");
    });

    it("the revealed Dragon can't stay out of the hand, and everyone sees it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon],
        deck: [nonDragon, dragonOne],
      });
      const player = testEngine.asPlayerOne();
      const dragonId = testEngine.findCardInstanceId(dragonOne, "deck", PLAYER_ONE);
      expect(player.quest(sisuUnitingDragon)).toBeSuccessfulCommand();
      for (const destinations of [
        [{ zone: "deck-top" as const, cards: [dragonOne] }],
        [{ zone: "deck-bottom" as const, cards: [dragonOne] }],
      ]) {
        player.resolveOnlyBag();
        expect(player.resolveNextPending({ destinations })).not.toBeSuccessfulCommand();
      }
      const publicLog = testEngine
        .getServerEngine()
        .getRuntime()
        .getMoveLogHistory()
        .flatMap((entry) => entry.public);
      expect(JSON.stringify(publicLog)).toContain(dragonId);
      expect(
        player.resolveNextPending({ destinations: [{ zone: "hand", cards: [dragonOne] }] }),
      ).toBeSuccessfulCommand();
      expect(player.getCardZone(dragonOne)).toBe("hand");
      // The next card is no Dragon, so none is required for the hand.
      expect(
        player.resolveNextPending({ destinations: [{ zone: "deck-top", cards: [nonDragon] }] }),
      ).toBeSuccessfulCommand();
      expect(player.getCardZone(nonDragon)).toBe("deck");
    });

    it("puts non-dragon on top of deck when player chooses top", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon],
        deck: [nonDragon],
      });

      expect(testEngine.asPlayerOne().quest(sisuUnitingDragon)).toBeSuccessfulCommand();

      // Triggered ability fires: reveal top card (nonDragon), it's NOT a Dragon → put on top/bottom
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          destinations: [
            { zone: "deck-top", cards: [nonDragon] },
            { zone: "deck-bottom", cards: [] },
          ],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(nonDragon)).toBe("deck");
    });

    it("puts non-dragon on bottom of deck when player chooses bottom", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon],
        deck: [nonDragon],
      });

      expect(testEngine.asPlayerOne().quest(sisuUnitingDragon)).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          destinations: [
            { zone: "deck-top", cards: [] },
            { zone: "deck-bottom", cards: [nonDragon] },
          ],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(nonDragon)).toBe("deck");
    });

    it("repeats effect when two dragons are on top", () => {
      // deck: [dragonTwo, dragonOne] — index 0 = bottom, index 1 = top.
      // dragonOne is on top, so it's revealed first.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon],
        deck: [dragonTwo, dragonOne],
      });

      expect(testEngine.asPlayerOne().quest(sisuUnitingDragon)).toBeSuccessfulCommand();

      // First iteration: dragonOne is on top, it's a Dragon → put in hand
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          destinations: [{ zone: "hand", cards: [dragonOne] }],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(dragonOne)).toBe("hand");

      // Second iteration creates a pending scry selection for the next revealed card.
      expect(
        testEngine.asPlayerOne().resolveNextPending({
          destinations: [{ zone: "hand", cards: [dragonTwo] }],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(dragonTwo)).toBe("hand");
    });

    it("stops repeating when a non-dragon is revealed", () => {
      // The last fixture entry is the top card, so nonDragon is revealed first.
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon],
        deck: [dragonOne, nonDragon],
      });

      expect(testEngine.asPlayerOne().quest(sisuUnitingDragon)).toBeSuccessfulCommand();

      // nonDragon is on top → put on bottom
      expect(
        testEngine.asPlayerOne().resolveOnlyBag({
          destinations: [
            { zone: "deck-top", cards: [] },
            { zone: "deck-bottom", cards: [nonDragon] },
          ],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(nonDragon)).toBe("deck");

      // No more bags expected - effect ended
      expect(testEngine.asPlayerOne().getBagCount()).toBe(0);

      // dragonOne is still in deck
      expect(testEngine.asPlayerOne().getCardZone(dragonOne)).toBe("deck");
    });

    // Plan 301: a repeat is a part of the effect, not a new effect after it.
    it("the next trigger waits until the last repeat is answered", () => {
      const watcher = createMockCharacter({
        id: "sisu-quest-watcher",
        name: "Quest Watcher",
        cost: 1,
        abilities: [
          {
            type: "triggered",
            trigger: { event: "quest", on: "YOUR_CHARACTERS", timing: "whenever" },
            effect: { type: "gain-lore", amount: 1, target: "CONTROLLER" },
          },
        ] as never,
      });
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [sisuUnitingDragon, watcher],
        deck: [nonDragon, dragonTwo, dragonOne],
      });
      const player = testEngine.asPlayerOne();
      expect(player.quest(sisuUnitingDragon)).toBeSuccessfulCommand();
      expect(player.getBagCount()).toBe(2);
      expect(
        player.resolvePendingByCard(sisuUnitingDragon, {
          destinations: [{ zone: "hand", cards: [dragonOne] }],
        }),
      ).toBeSuccessfulCommand();
      const answer = (zone: "hand" | "deck-bottom", card: typeof dragonOne) => {
        const [waiting] = player.getBagEffects();
        expect(player.resolveBag(waiting!.id)).not.toBeSuccessfulCommand();
        expect(
          player.resolveNextPending({ destinations: [{ zone, cards: [card] }] }),
        ).toBeSuccessfulCommand();
      };
      answer("hand", dragonTwo);
      answer("deck-bottom", nonDragon);
      expect(player.getCardZone(dragonTwo)).toBe("hand");
    });

    it("the steps after it happen once, after the last repeat, also with an empty deck", () => {
      const effect = sisuUnitingDragon.abilities![0] as { effect: object };
      const action = createMockAction({
        id: "sisu-then-lore",
        name: "Repeat Then Lore",
        cost: 0,
        abilities: [
          {
            type: "action",
            effect: {
              type: "sequence",
              steps: [effect.effect, { type: "gain-lore", amount: 1, target: "CONTROLLER" }],
            },
          },
        ] as never,
      });
      for (const last of [nonDragon, undefined]) {
        const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
          hand: [action],
          deck: [...(last ? [last] : []), dragonTwo, dragonOne],
        });
        const player = testEngine.asPlayerOne();
        expect(player.playCard(action)).toBeSuccessfulCommand();
        for (const card of [dragonOne, dragonTwo]) {
          expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
          expect(
            player.resolveNextPending({ destinations: [{ zone: "hand", cards: [card] }] }),
          ).toBeSuccessfulCommand();
        }
        if (last) {
          expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
          expect(
            player.resolveNextPending({ destinations: [{ zone: "deck-bottom", cards: [last] }] }),
          ).toBeSuccessfulCommand();
        }
        expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
        expect(player.getCardZone(action)).toBe("discard");
      }
    });
  });
});
