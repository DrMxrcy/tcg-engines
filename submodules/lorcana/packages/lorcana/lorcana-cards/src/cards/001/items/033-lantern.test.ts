import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockItem,
} from "@tcg/lorcana-engine/testing";
import type { ActivatedAbilityDefinition } from "@tcg/lorcana-types";
import { belleApprenticeInventor } from "../../007/characters/159-belle-apprentice-inventor";
import { justInTime } from "../actions";
import { mickeyMouseTrueFriend, stitchRockStar } from "../characters";
import { lantern } from "./033-lantern";

const payInkCharacter = createMockCharacter({
  id: "lantern-pay-ink-character",
  name: "Lantern Pay Ink Character",
  cost: 2,
  abilities: [
    {
      id: "lantern-pay-ink-ability",
      name: "PAY INK",
      type: "activated",
      cost: { ink: 1 },
      effect: {
        amount: 1,
        target: "CONTROLLER",
        type: "draw",
      },
      text: "PAY INK {I} - Draw a card.",
    } satisfies ActivatedAbilityDefinition,
  ],
});

const discountedCharacter = createMockCharacter({
  id: "lantern-discounted-character",
  name: "Lantern Discounted Character",
  cost: 5,
});

const sacrificeItem = createMockItem({
  id: "lantern-sacrifice-item",
  name: "Lantern Sacrifice Item",
  cost: 1,
});

const freePlayCharacter = createMockCharacter({
  id: "lantern-free-play-character",
  name: "Lantern Free Play Character",
  cost: 3,
});

const nextCharacter = createMockCharacter({
  id: "lantern-next-character",
  name: "Lantern Next Character",
  cost: 3,
});

const fillerDraw = createMockCharacter({
  id: "lantern-filler-draw",
  name: "Lantern Filler Draw",
  cost: 1,
});

describe("Lantern", () => {
  it("reduces the cost of the next character you play this turn by 1", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseTrueFriend],
      inkwell: mickeyMouseTrueFriend.cost - 1,
      play: [lantern],
    });

    expect(testEngine.asPlayerOne().canPlayCard(mickeyMouseTrueFriend)).toBe(false);
    expect(
      testEngine.asPlayerOne().activateAbility(lantern, {
        ability: "BIRTHDAY LIGHTS",
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().canPlayCard(mickeyMouseTrueFriend)).toBe(true);
    expect(testEngine.asPlayerOne().playCard(mickeyMouseTrueFriend)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().isExerted(lantern)).toBe(true);
  });

  it("only discounts the first character you play that turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseTrueFriend, mickeyMouseTrueFriend],
      inkwell: 5,
      play: [lantern],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(lantern, {
        ability: "BIRTHDAY LIGHTS",
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(mickeyMouseTrueFriend)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().canPlayCard(mickeyMouseTrueFriend)).toBe(false);
  });

  it("does not change a character's printed cost for Stitch - Rock Star", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mickeyMouseTrueFriend],
      inkwell: mickeyMouseTrueFriend.cost - 1,
      play: [lantern, stitchRockStar],
      deck: [fillerDraw],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(lantern, {
        ability: "BIRTHDAY LIGHTS",
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(mickeyMouseTrueFriend)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(mickeyMouseTrueFriend)).toBe("play");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });

  it("does not reduce activated ability ink costs", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 0,
      play: [lantern, payInkCharacter],
      deck: [fillerDraw],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(lantern, {
        ability: "BIRTHDAY LIGHTS",
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().activateAbility(payInkCharacter, {
        ability: "PAY INK",
      }),
    ).toMatchObject({
      success: false,
      errorCode: "INSUFFICIENT_INK",
    });
  });

  it("keeps the discount for the next character after you pay an activated ability's ink cost", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: 5,
      hand: [discountedCharacter],
      play: [lantern, payInkCharacter],
      deck: [fillerDraw],
    });

    expect(testEngine.asPlayerOne().canPlayCard(discountedCharacter)).toBe(true);
    expect(
      testEngine.asPlayerOne().activateAbility(lantern, {
        ability: "BIRTHDAY LIGHTS",
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().activateAbility(payInkCharacter, {
        ability: "PAY INK",
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().canPlayCard(discountedCharacter)).toBe(true);
  });

  // CR 4.3.6: payment modifiers for "the next [Card Type] you play" always apply to the
  // next card of that type you play, even if you pay an alternate cost to play it
  // (Example A: a character played for free still uses the reduction).
  describe("alternate costs use up the discount (CR 4.3.6)", () => {
    it("is used up by a character played by banishing an item (Belle - Apprentice Inventor)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [belleApprenticeInventor, nextCharacter],
        play: [lantern, sacrificeItem],
        inkwell: nextCharacter.cost - 1,
      });

      expect(testEngine.asPlayerOne().canPlayCard(nextCharacter)).toBe(false);
      expect(
        testEngine.asPlayerOne().activateAbility(lantern, { ability: "BIRTHDAY LIGHTS" }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().canPlayCard(nextCharacter)).toBe(true);

      const sacrificeTarget = testEngine.findCardInstanceId(sacrificeItem, "play");
      expect(
        testEngine.asPlayerOne().playCard(belleApprenticeInventor, {
          cost: { cost: "sacrifice", sacrificeTarget },
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(belleApprenticeInventor)).toBe("play");

      expect(testEngine.asPlayerOne().canPlayCard(nextCharacter)).toBe(false);
    });

    it("is used up by a character played for free (Just in Time)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [justInTime, freePlayCharacter, nextCharacter],
        play: [lantern],
        inkwell: justInTime.cost + nextCharacter.cost - 1,
      });
      const freePlayId = testEngine.findCardInstanceId(freePlayCharacter, "hand", "p1");

      expect(
        testEngine.asPlayerOne().activateAbility(lantern, { ability: "BIRTHDAY LIGHTS" }),
      ).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().playCard(justInTime, {
          resolveOptional: true,
          targets: [freePlayId],
        }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getCardZone(freePlayCharacter)).toBe("play");

      expect(testEngine.asPlayerOne().canPlayCard(nextCharacter)).toBe(false);
    });
  });
});
