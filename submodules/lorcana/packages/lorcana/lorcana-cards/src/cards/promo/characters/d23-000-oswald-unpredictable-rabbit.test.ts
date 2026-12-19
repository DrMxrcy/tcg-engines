import { describe, expect, it } from "bun:test";
import { LORCANA_FORMATS, validateDeckForFormat } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
// The deck validator's real lookup (the server adapter depends on this package,
// so it is imported by path rather than as a dependency).
import { getLorcanaCardFormatLookup } from "../../../../../lorcana-server-adapter/src/card-format-lookup";
import { cardsAuxKv, resolveLorcanaStableIdentity } from "../../../data";
import printingMetadata from "../../../data/cards.aux.printing-metadata.json";
import { oswaldUnpredictableRabbitD23 as oswald } from "./d23-000-oswald-unpredictable-rabbit";

const bigAction = createMockAction({ id: "oswald-test-big-action", name: "Big Action", cost: 5 });
const hugeAction = createMockAction({
  id: "oswald-test-huge-action",
  name: "Huge Action",
  cost: 7,
});
const smallAction = createMockAction({
  id: "oswald-test-small-action",
  name: "Small Action",
  cost: 4,
});
const bigCharacter = createMockCharacter({
  id: "oswald-test-big-character",
  name: "Big Character",
  cost: 6,
  strength: 1,
  willpower: 1,
});

function setup(hand: Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0]["hand"]) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { play: [{ card: oswald }], hand, deck: 5 },
    { deck: 5 },
  );
}

function detour(testEngine: LorcanaMultiplayerTestEngine, discard: typeof bigAction) {
  return testEngine.asPlayerOne().activateAbility(oswald, {
    abilityIndex: 0,
    costs: { discardCards: [discard] },
  });
}

describe("Oswald - Unpredictable Rabbit (D23 Collection #0)", () => {
  it("has the printed stats", () => {
    expect(oswald.name).toBe("Oswald");
    expect(oswald.version).toBe("Unpredictable Rabbit");
    expect(oswald.cardType).toBe("character");
    expect(oswald.inkType).toEqual(["emerald"]);
    expect(oswald.cost).toBe(1);
    expect(oswald.inkable).toBe(false);
    expect(oswald.strength).toBe(1);
    expect(oswald.willpower).toBe(3);
    expect(oswald.lore).toBe(1);
    expect(oswald.classifications).toEqual(["Storyborn", "Hero"]);
    expect(oswald.text).toEqual([
      {
        title: "SUDDEN DETOUR",
        description:
          "Once during your turn, you may choose and discard an action card with cost 5 or more. If you do, draw a card and gain 1 lore.",
      },
    ]);
  });

  it("resolves its printing and short id to a current stable identity", () => {
    expect(oswald.printings.map((printing) => printing.id)).toEqual(["promo-d23-000"]);
    expect(cardsAuxKv.printingIdToShortId["promo-d23-000"]).toBe(oswald.id);
    for (const id of [oswald.id, "promo-d23-000"]) {
      expect(resolveLorcanaStableIdentity(id)).toMatchObject({
        kind: "current",
        shortId: oswald.id,
        canonicalId: oswald.canonicalId,
      });
    }
  });

  it("is filed as a promo, outside every set folder and set id", () => {
    const metadata = printingMetadata as Record<string, { set?: string; promoSheetCode?: string }>;
    expect(oswald.set).toBe("promo");
    expect(oswald.printings[0]?.setCode).toBe("promo");
    expect(metadata["promo-d23-000"]).toMatchObject({ set: "promo", promoSheetCode: "D23" });
  });

  it("is not legal in any constructed format (promo-only, no base set)", () => {
    const metadata = printingMetadata as Record<string, { setRotationState?: string }>;
    expect(metadata["promo-d23-000"]?.setRotationState).toBe("None");

    const lookup = getLorcanaCardFormatLookup();
    expect(lookup(oswald.id)).toMatchObject({
      canonicalId: oswald.canonicalId,
      fullName: "Oswald - Unpredictable Rabbit",
      sets: [],
      rotationStates: ["None"],
    });
    for (const format of Object.values(LORCANA_FORMATS)) {
      const result = validateDeckForFormat([{ cardId: oswald.id, quantity: 4 }], lookup, format);
      expect(result.rules.find((rule) => rule.kind === "CARD_SET")?.passed).toBe(false);
    }
  });

  it("is played for 1 ink", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oswald], inkwell: 1, deck: 5 },
      { deck: 5 },
    );

    expect(testEngine.asPlayerOne().playCard(oswald)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(oswald)).toBe("play");
  });

  it("cannot be put into the inkwell", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [oswald], deck: 5 },
      { deck: 5 },
    );

    expect(testEngine.asPlayerOne().ink(oswald).success).toBe(false);
    expect(testEngine.asPlayerOne().getCardZone(oswald)).toBe("hand");
  });

  describe("SUDDEN DETOUR", () => {
    it("discards an action with cost 5 to draw a card and gain 1 lore", () => {
      const testEngine = setup([bigAction]);

      expect(detour(testEngine, bigAction)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(bigAction)).toBe("discard");
      expect(testEngine.getCardInstanceIdsInZone("hand", PLAYER_ONE)).toHaveLength(1);
      expect(testEngine.getCardInstanceIdsInZone("deck", PLAYER_ONE)).toHaveLength(4);
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("accepts an action with cost more than 5", () => {
      const testEngine = setup([hugeAction]);

      expect(detour(testEngine, hugeAction)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(hugeAction)).toBe("discard");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("offers only actions with cost 5 or more as the discard", () => {
      const testEngine = setup([smallAction, bigCharacter, bigAction]);
      const oswaldId = testEngine.findCardInstanceId(oswald, "play", "p1");
      const bigActionId = testEngine.findCardInstanceId(bigAction, "hand", "p1");

      const discardCosts = testEngine
        .asPlayerOne()
        .getMoveOptions("activateAbility", oswaldId)
        .flatMap((option) => ("selectableCosts" in option ? (option.selectableCosts ?? []) : []))
        .filter((cost) => cost.kind === "discardCards");
      expect(discardCosts.map((cost) => cost.candidateCardIds)).toEqual([[bigActionId]]);

      const automatedDiscards = testEngine
        .asPlayerOne()
        .enumerateAutomatedActions()
        .candidates.flatMap((candidate) =>
          candidate.family === "activateAbility" && candidate.cardId === oswaldId
            ? [candidate.costs?.discardCards]
            : [],
        );
      expect(automatedDiscards.length).toBeGreaterThan(0);
      for (const discards of automatedDiscards) {
        expect(discards).toEqual([bigActionId]);
      }
    });

    it("does not accept an action with cost 4", () => {
      const testEngine = setup([smallAction]);

      expect(detour(testEngine, smallAction)).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(smallAction)).toBe("hand");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("does not accept a non-action card, whatever its cost", () => {
      const testEngine = setup([bigCharacter]);

      expect(
        testEngine.asPlayerOne().activateAbility(oswald, {
          abilityIndex: 0,
          costs: { discardCards: [bigCharacter] },
        }),
      ).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(bigCharacter)).toBe("hand");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("is not offered at all without an eligible action in hand", () => {
      const testEngine = setup([smallAction, bigCharacter]);
      const oswaldId = testEngine.findCardInstanceId(oswald, "play", "p1");

      expect(testEngine.asPlayerOne().getMoveOptions("activateAbility", oswaldId)).toEqual([]);
      expect(
        testEngine
          .asPlayerOne()
          .getAvailableMoves()
          .find((move) => move.moveId === "activateAbility")
          ?.selectableCardIds.includes(oswaldId) ?? false,
      ).toBe(false);
      expect(
        testEngine.asPlayerOne().activateAbility(oswald, { abilityIndex: 0 }),
      ).not.toBeSuccessfulCommand();
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });

    it("can be used only once during your turn", () => {
      const testEngine = setup([bigAction, hugeAction]);

      expect(detour(testEngine, bigAction)).toBeSuccessfulCommand();
      expect(detour(testEngine, hugeAction)).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(hugeAction)).toBe("hand");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
    });

    it("can be used again on your next turn", () => {
      const testEngine = setup([bigAction, hugeAction]);

      expect(detour(testEngine, bigAction)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(testEngine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
      expect(detour(testEngine, hugeAction)).toBeSuccessfulCommand();

      expect(testEngine.getLore(PLAYER_ONE)).toBe(2);
    });

    it("cannot be used during the opponent's turn", () => {
      const testEngine = setup([bigAction]);

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(detour(testEngine, bigAction)).not.toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(bigAction)).toBe("hand");
      expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
    });
  });
});
