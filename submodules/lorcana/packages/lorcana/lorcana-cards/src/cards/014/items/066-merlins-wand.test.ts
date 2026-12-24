import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
  createMockItem,
  PLAYER_ONE,
  PLAYER_TWO,
} from "@tcg/lorcana-engine/testing";
import { merlinsWand } from "./066-merlins-wand";
import { winnieThePoohPigletHunnyMages } from "../../013/characters/062-winnie-the-pooh-piglet-hunny-mages";
import { pigletHunnyMageApprentice } from "../../013/characters/154-piglet-hunny-mage-apprentice";
import { winnieThePoohHunnyArchmage } from "../../013/characters/040-winnie-the-pooh-hunny-archmage";

const twinA = createMockCharacter({ id: "wand-twin-a", name: "Twin Scholar", cost: 3 });
const twinB = createMockCharacter({ id: "wand-twin-b", name: "Twin Scholar", cost: 3 });

describe("Merlin's Wand", () => {
  it("exerting and revealing 2 same-name hand cards discounts the next play of that name by 1 {I}", () => {
    // Without the discount twinA would cost 3 — only 2 ready ink makes the
    // discounted play the only legal one.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [twinA, twinB],
      inkwell: 2,
      play: [merlinsWand],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(merlinsWand, {
        costs: { revealCards: [twinA, twinB] },
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().playCard(twinA)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(twinA)).toBe("play");
  });

  it("the discount is single-use: the second twin costs full price", () => {
    // Four ink pays for one discounted twin, but cannot pay full price for the second.
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [twinA, twinB],
      inkwell: 4,
      play: [merlinsWand],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(merlinsWand, {
        costs: { revealCards: [twinA, twinB] },
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().playCard(twinA)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().playCard(twinB)).not.toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(twinB)).toBe("hand");
  });
  describe("with a two-name card (CR 5.2.6.1)", () => {
    const pair = createMockCharacter({ id: "wand-pair", name: "Flotsam & Jetsam", cost: 3 });
    const flotsam = createMockCharacter({ id: "wand-flotsam", name: "Flotsam", cost: 3 });
    const jetsam = createMockCharacter({ id: "wand-jetsam", name: "Jetsam", cost: 3 });
    const reveal = (first: typeof pair, second: typeof pair, inHand: typeof pair) => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [...new Set([first, inHand]), second],
        inkwell: 2,
        play: [merlinsWand],
      });
      const revealed = engine
        .getCardInstanceIdsInZone("hand", PLAYER_ONE)
        .filter((id) => [first.id, second.id].includes(engine.getCardDefinitionId(id) ?? ""))
        .slice(0, 2);
      const me = engine.asPlayerOne();
      expect(
        me.activateAbility(merlinsWand, { costs: { revealCards: revealed } }),
      ).toBeSuccessfulCommand();
      return me;
    };

    for (const [name, card] of [
      ["both names", pair],
      ["its first name", flotsam],
      ["its second name", jetsam],
    ] as const) {
      it(`two of it discount a card with ${name}`, () => {
        expect(reveal(pair, pair, card).playCard(card)).toBeSuccessfulCommand();
      });
    }

    it("revealed with a one-name card, it discounts only the name they share", () => {
      expect(reveal(pair, flotsam, flotsam).playCard(flotsam)).toBeSuccessfulCommand();
      expect(reveal(pair, flotsam, jetsam).playCard(jetsam)).not.toBeSuccessfulCommand();
    });
  });

  // Plan 305: "that name" of no card is not "any card".
  it("without a revealed card there is no discount", () => {
    const { effect } = merlinsWand.abilities![0] as { effect: object };
    const discount = createMockAction({
      id: "wand-effect-alone",
      name: "Wand Effect Alone",
      cost: 0,
      abilities: [{ type: "action", effect }] as never,
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [discount, twinA],
      inkwell: 2,
    });
    expect(engine.asPlayerOne().playCard(discount)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().playCard(twinA)).not.toBeSuccessfulCommand();
  });

  it("rejects different names before exerting the Wand", () => {
    const different = createMockCharacter({ id: "wand-other", name: "Different Scholar", cost: 3 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [twinA, different],
      play: [merlinsWand],
      inkwell: 2,
    });
    expect(
      engine
        .asPlayerOne()
        .activateAbility(merlinsWand, { costs: { revealCards: [twinA, different] } }),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(merlinsWand)).toBe(false);
    expect(engine.asPlayerOne().getCardZone(twinA)).toBe("hand");
    expect(engine.asPlayerOne().playCard(twinA)).not.toBeSuccessfulCommand();
  });

  it("rejects only one revealed card before exerting the Wand", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [twinA],
      play: [merlinsWand],
      inkwell: 2,
    });
    expect(
      engine.asPlayerOne().activateAbility(merlinsWand, { costs: { revealCards: [twinA] } }),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(merlinsWand)).toBe(false);
    expect(engine.asPlayerOne().playCard(twinA)).not.toBeSuccessfulCommand();
  });

  it("keeps its discount when another card name is played first", () => {
    const other = createMockCharacter({ id: "wand-first-other", name: "Other", cost: 1 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [twinA, twinB, other],
      play: [merlinsWand],
      inkwell: 3,
    });
    expect(
      engine.asPlayerOne().activateAbility(merlinsWand, { costs: { revealCards: [twinA, twinB] } }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(merlinsWand)).toBe(true);
    expect(engine.asPlayerOne().playCard(other)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().playCard(twinA)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().getCardZone(twinB)).toBe("hand");
  });

  it("expires an unused reduction at end of turn", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [twinA, twinB], play: [merlinsWand], inkwell: 2, deck: [twinA, twinB] },
      { deck: [twinA, twinB] },
    );
    expect(
      engine.asPlayerOne().activateAbility(merlinsWand, { costs: { revealCards: [twinA, twinB] } }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(engine.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().playCard(twinA)).not.toBeSuccessfulCommand();
  });
  it("can activate immediately after being played and cannot pay its exert cost twice", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [merlinsWand, twinA, twinB],
      inkwell: 4,
    });
    expect(engine.asPlayerOne().playCard(merlinsWand)).toBeSuccessfulCommand();
    expect(
      engine.asPlayerOne().activateAbility(merlinsWand, { costs: { revealCards: [twinA, twinB] } }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(merlinsWand)).toBe(true);
    expect(
      engine.asPlayerOne().activateAbility(merlinsWand, { costs: { revealCards: [twinA, twinB] } }),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().playCard(twinA)).toBeSuccessfulCommand();
  });

  it("allows a same-name item and character pair and discounts the next item with that name", () => {
    const namedItem = createMockItem({ id: "wand-named-item", name: "Twin Scholar", cost: 3 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [twinA, namedItem],
      play: [merlinsWand],
      inkwell: 2,
    });
    expect(
      engine
        .asPlayerOne()
        .activateAbility(merlinsWand, { costs: { revealCards: [twinA, namedItem] } }),
    ).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().playCard(namedItem)).toBeSuccessfulCommand();
    expect(engine.asPlayerOne().getCardZone(namedItem)).toBe("play");
    expect(engine.asPlayerOne().getCardZone(twinA)).toBe("hand");
  });
  it("player two must reveal their own pair and receives only one matching discount", () => {
    const opposingTwin = createMockCharacter({
      id: "wand-opposing-twin",
      name: "Twin Scholar",
      cost: 3,
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [opposingTwin], inkwell: 2, deck: 6 },
      { hand: [twinA, twinB], play: [merlinsWand], inkwell: 4, deck: 6 },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      game.asPlayerTwo().activateAbility(merlinsWand, {
        costs: { revealCards: [twinA, opposingTwin] },
      }),
    ).not.toBeSuccessfulCommand();
    expect(game.isExerted(merlinsWand)).toBe(false);
    expect(
      game.asPlayerTwo().activateAbility(merlinsWand, {
        costs: { revealCards: [twinA, twinB] },
      }),
    ).toBeSuccessfulCommand();
    expect(game.isExerted(merlinsWand)).toBe(true);
    expect(game.asPlayerTwo().playCard(twinA)).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getAvailableInk(PLAYER_TWO)).toBe(2);
    expect(game.asPlayerTwo().playCard(twinB)).not.toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardZone(twinB)).toBe("hand");
    expect(game.asPlayerOne().getCardZone(opposingTwin)).toBe("hand");
    expect(game.asPlayerTwo().getCardZone(twinA)).toBe("play");
  });
});

it("Player Two reveals different versions with the same name and retains the reduction through a different-name play", () => {
  const first = createMockCharacter({
    id: "wand-p2-version-first",
    name: "Twin Scholar",
    version: "Student",
    cost: 3,
  });
  const second = createMockCharacter({
    id: "wand-p2-version-second",
    name: "Twin Scholar",
    version: "Teacher",
    cost: 4,
  });
  const other = createMockCharacter({ id: "wand-p2-other-name", name: "Other", cost: 1 });
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [twinA], deck: 6 },
    { hand: [merlinsWand, first, second, other], inkwell: 5, deck: 6 },
  );
  expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(game.asPlayerTwo().playCard(merlinsWand)).toBeSuccessfulCommand();
  expect(
    game.asPlayerTwo().activateAbility(merlinsWand, { costs: { revealCards: [first, second] } }),
  ).toBeSuccessfulCommand();
  expect(game.isExerted(merlinsWand)).toBe(true);
  expect(
    game.asPlayerTwo().activateAbility(merlinsWand, { costs: { revealCards: [first, second] } }),
  ).not.toBeSuccessfulCommand();
  expect(game.asPlayerTwo().playCard(other)).toBeSuccessfulCommand();
  expect(game.asPlayerTwo().getAvailableInk(PLAYER_TWO)).toBe(2);
  expect(game.asPlayerTwo().playCard(first)).toBeSuccessfulCommand();
  expect(game.asPlayerTwo().getAvailableInk(PLAYER_TWO)).toBe(0);
  expect(game.asPlayerTwo().getCardZone(second)).toBe("hand");
  expect(game.asPlayerOne().getCardZone(twinA)).toBe("hand");
});
it("Player Two unused matching discount expires before their next own turn", () => {
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 6 },
    { play: [merlinsWand], hand: [twinA, twinB], inkwell: 2, deck: 6 },
  );
  expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(
    game.asPlayerTwo().activateAbility(merlinsWand, { costs: { revealCards: [twinA, twinB] } }),
  ).toBeSuccessfulCommand();
  expect(game.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
  expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(game.isExerted(merlinsWand)).toBe(false);
  expect(game.asPlayerTwo().playCard(twinA)).not.toBeSuccessfulCommand();
  expect(game.asPlayerTwo().getAvailableInk(PLAYER_TWO)).toBe(2);
  expect(game.asPlayerTwo().getCardZone(twinA)).toBe("hand");
});
for (const invalid of ["duplicate", "too-many"]) {
  it(`Player Two rejects ${invalid} reveal cost without exerting or granting a reduction`, () => {
    const third = createMockCharacter({ id: "wand-third-invalid", name: "Twin Scholar", cost: 3 });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6 },
      { play: [merlinsWand], hand: [twinA, twinB, third], inkwell: 2, deck: 6 },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      game.asPlayerTwo().activateAbility(merlinsWand, {
        costs: { revealCards: invalid === "duplicate" ? [twinA, twinA] : [twinA, twinB, third] },
      }),
    ).not.toBeSuccessfulCommand();
    expect(game.isExerted(merlinsWand)).toBe(false);
    expect(game.asPlayerTwo().playCard(twinA)).not.toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getCardZone(twinA)).toBe("hand");
  });
}

it("Player Two may spend the named reduction on an unrevealed same-name card of another type", () => {
  const third = createMockItem({ id: "wand-p2-unrevealed-item", name: "Twin Scholar", cost: 3 });
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 6 },
    { play: [merlinsWand], hand: [twinA, twinB, third], inkwell: 2, deck: 6 },
  );
  expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  expect(
    game.asPlayerTwo().activateAbility(merlinsWand, { costs: { revealCards: [twinA, twinB] } }),
  ).toBeSuccessfulCommand();
  expect(game.asPlayerTwo().playCard(third)).toBeSuccessfulCommand();
  expect(game.asPlayerTwo().getCardZone(third)).toBe("play");
  expect(game.asPlayerTwo().getAvailableInk(PLAYER_TWO)).toBe(0);
  expect(game.asPlayerTwo().getCardZone(twinA)).toBe("hand");
  expect(game.asPlayerTwo().getCardZone(twinB)).toBe("hand");
});

describe("Merlin's Wand - Hyperia City Set Release Notes (2026-10-19)", () => {
  // Release notes, Merlin's Wand / Winnie the Pooh & Piglet - Hunny Mages: the character has
  // three names, so either "Winnie the Pooh" or "Piglet" matches the second revealed card.
  for (const partner of [pigletHunnyMageApprentice, winnieThePoohHunnyArchmage]) {
    it(`ruling: Hunny Mages and ${partner.name} are two cards with the same name`, () => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [winnieThePoohPigletHunnyMages, partner],
        play: [merlinsWand],
        inkwell: winnieThePoohPigletHunnyMages.cost - 1,
        deck: 3,
      });
      expect(
        engine.asPlayerOne().activateAbility(merlinsWand, {
          costs: { revealCards: [winnieThePoohPigletHunnyMages, partner] },
        }),
      ).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().isExerted(merlinsWand)).toBe(true);
      // The next card played with that name (Hunny Mages carries it) costs 1 {I} less:
      // only cost - 1 ink is available.
      expect(engine.asPlayerOne().playCard(winnieThePoohPigletHunnyMages)).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().getCardZone(winnieThePoohPigletHunnyMages)).toBe("play");
    });

    it(`ruling: revealing Hunny Mages with ${partner.name} discounts the next ${partner.name}`, () => {
      // The shared name is the partner's, so the partner itself gets the discount
      // even though Hunny Mages is revealed first.
      const engine = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [winnieThePoohPigletHunnyMages, partner],
        play: [merlinsWand],
        inkwell: partner.cost - 1,
        deck: 3,
      });
      expect(
        engine.asPlayerOne().activateAbility(merlinsWand, {
          costs: { revealCards: [winnieThePoohPigletHunnyMages, partner] },
        }),
      ).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().playCard(partner)).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().getCardZone(partner)).toBe("play");
    });
  }

  it("Hunny Mages does not share a name with an unrelated card", () => {
    const stranger = createMockCharacter({ id: "wand-stranger", name: "Owl", cost: 2 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [winnieThePoohPigletHunnyMages, stranger],
      play: [merlinsWand],
      deck: 3,
    });
    expect(
      engine.asPlayerOne().activateAbility(merlinsWand, {
        costs: { revealCards: [winnieThePoohPigletHunnyMages, stranger] },
      }),
    ).not.toBeSuccessfulCommand();
    expect(engine.asPlayerOne().isExerted(merlinsWand)).toBe(false);
  });
});
