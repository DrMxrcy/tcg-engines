import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { bodyguard } from "../../../helpers/abilities/bodyguard";
import { shift } from "../../../helpers/abilities/shift";
import { meridaWispConjurer } from "./050-merida-wisp-conjurer";
import { meridaWispConjurerEnchanted } from "./231-merida-wisp-conjurer-enchanted";

const focusedEnergyDraw = createMockCharacter({
  id: "merida-wisp-conjurer-focused-energy-draw",
  name: "Focused Energy Draw",
  cost: 1,
});

const beckonDraw = createMockCharacter({
  id: "merida-wisp-conjurer-beckon-draw",
  name: "Beckon Draw",
  cost: 1,
});

const stackedDrawOne = createMockCharacter({
  id: "merida-wisp-conjurer-stacked-draw-one",
  name: "Stacked Draw One",
  cost: 1,
});

const stackedDrawTwo = createMockCharacter({
  id: "merida-wisp-conjurer-stacked-draw-two",
  name: "Stacked Draw Two",
  cost: 1,
});

const stackedDrawThree = createMockCharacter({
  id: "merida-wisp-conjurer-stacked-draw-three",
  name: "Stacked Draw Three",
  cost: 1,
});

const stackedDrawFour = createMockCharacter({
  id: "merida-wisp-conjurer-stacked-draw-four",
  name: "Stacked Draw Four",
  cost: 1,
});

const stackedDrawFive = createMockCharacter({
  id: "merida-wisp-conjurer-stacked-draw-five",
  name: "Stacked Draw Five",
  cost: 1,
});

const stackedDrawSix = createMockCharacter({
  id: "merida-wisp-conjurer-stacked-draw-six",
  name: "Stacked Draw Six",
  cost: 1,
});

const exertedEntrant = createMockCharacter({
  id: "merida-wisp-conjurer-exerted-entrant",
  name: "Exerted Entrant",
  cost: 1,
  abilities: [
    {
      type: "static",
      name: "Entry Option",
      effect: {
        type: "restriction",
        restriction: "may-enter-play-exerted",
        target: "SELF",
      },
    },
  ],
});

const bodyguardEntrant = createMockCharacter({
  id: "merida-wisp-conjurer-bodyguard-entrant",
  name: "Bodyguard Entrant",
  cost: 1,
  abilities: [bodyguard],
});

describe("Merida - Wisp Conjurer", () => {
  it("may enter play exerted to draw a card", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [meridaWispConjurer],
      deck: [focusedEnergyDraw],
      inkwell: meridaWispConjurer.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(meridaWispConjurer, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(meridaWispConjurer)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(focusedEnergyDraw)).toBe("hand");
  });

  it("may draw a card when another character of yours enters play exerted", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [meridaWispConjurer],
      hand: [exertedEntrant],
      deck: [beckonDraw],
      inkwell: exertedEntrant.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(exertedEntrant, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(meridaWispConjurer, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(exertedEntrant)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(beckonDraw)).toBe("hand");
  });

  it("stacks Beckon for each Merida already in play when another Merida enters play exerted", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [meridaWispConjurer, meridaWispConjurer, meridaWispConjurer],
      deck: [
        stackedDrawOne,
        stackedDrawTwo,
        stackedDrawThree,
        stackedDrawFour,
        stackedDrawFive,
        stackedDrawSix,
      ],
      inkwell: meridaWispConjurer.cost * 3,
    });

    const firstMerida = testEngine.getCardInstanceIdsInZone("hand", "player_one")[0];
    expect(
      testEngine.asPlayerOne().playCard(firstMerida, { resolveOptional: true }),
    ).toBeSuccessfulCommand();

    const secondMerida = testEngine.getCardInstanceIdsInZone("hand", "player_one")[0];
    expect(
      testEngine.asPlayerOne().playCard(secondMerida, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: true }),
    ).toBeSuccessfulCommand();

    const thirdMerida = testEngine.getCardInstanceIdsInZone("hand", "player_one")[0];
    expect(
      testEngine.asPlayerOne().playCard(thirdMerida, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolveOnlyBag({ resolveOptional: true }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ play: 3, hand: 6, deck: 0 });
  });

  it("may draw a card when a Bodyguard character enters play exerted", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [meridaWispConjurer],
      hand: [bodyguardEntrant],
      deck: [beckonDraw],
      inkwell: bodyguardEntrant.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(bodyguardEntrant, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(meridaWispConjurer, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(bodyguardEntrant)).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(beckonDraw)).toBe("hand");
  });
});

const beckonOpponentAttacker = createMockCharacter({
  id: "merida-wisp-conjurer-opponent-attacker",
  name: "Opponent Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

const beckonRevived = createMockCharacter({
  id: "merida-wisp-conjurer-revived",
  name: "Revived",
  cost: 2,
  strength: 1,
  willpower: 1,
});

const beckonReviver = createMockCharacter({
  id: "merida-wisp-conjurer-reviver",
  name: "Reviver",
  cost: 2,
  strength: 1,
  willpower: 1,
  abilities: [
    {
      id: "merida-wisp-conjurer-reviver-1",
      name: "REVIVE",
      type: "triggered",
      text: "When this character is banished, play a character from your discard for free. It enters play exerted.",
      trigger: { event: "banish", on: "SELF", timing: "when" },
      effect: {
        type: "play-card",
        from: "discard",
        cardType: "character",
        cost: "free",
        entersExerted: true,
      },
    },
  ],
});

describe("Merida - Wisp Conjurer - BECKON during your turn gate", () => {
  // CR 6.1.13.1: "During your turn" applies only on its controller's turn.
  it("does not trigger when another character of yours enters play exerted during an opponent's turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [meridaWispConjurer, { card: beckonReviver, exerted: true }],
        discard: [beckonRevived],
        deck: 4,
      },
      { play: [beckonOpponentAttacker], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(beckonOpponentAttacker, beckonReviver),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(beckonReviver, { targets: [beckonRevived] }),
    ).toBeSuccessfulCommand();

    // Revived entered play exerted on the opponent's turn
    expect(testEngine.asPlayerOne().getCardZone(beckonRevived)).toBe("play");
    expect(testEngine.isExerted(beckonRevived)).toBe(true);
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });

  it("still triggers when another character of yours enters play exerted during your turn", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [meridaWispConjurer],
      hand: [exertedEntrant],
      deck: [beckonDraw],
      inkwell: exertedEntrant.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(exertedEntrant, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);
  });

  it("the Enchanted printing carries the same abilities", () => {
    expect(meridaWispConjurerEnchanted.abilities).toEqual(meridaWispConjurer.abilities);
  });
});

const lethalShiftBase = createMockCharacter({
  id: "merida-wisp-conjurer-lethal-shift-base",
  name: "Lethal Shift Hero",
  cost: 2,
  strength: 1,
  willpower: 3,
});

const lethalShifter = createMockCharacter({
  id: "merida-wisp-conjurer-lethal-shifter",
  name: "Lethal Shift Hero",
  version: "Fragile",
  cost: 3,
  strength: 1,
  willpower: 2,
  abilities: [shift(1)],
});

const lethalShiftDraw = createMockCharacter({
  id: "merida-wisp-conjurer-lethal-shift-draw",
  name: "Lethal Shift Draw",
  cost: 1,
});

describe("Merida - Wisp Conjurer - BECKON sees an entrant banished by lethal damage", () => {
  // CR 8.10.2: shifted onto an exerted character, the shifted character enters play exerted.
  // CR 6.2.3 / 1.8: BECKON's trigger condition is met as the character enters play; the game
  // state check that banishes it for lethal inherited damage doesn't undo that trigger.
  it("triggers when a character shifted onto an exerted, damaged base enters exerted and is banished", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [meridaWispConjurer, { card: lethalShiftBase, damage: 2, exerted: true }],
      hand: [lethalShifter],
      deck: [lethalShiftDraw],
      inkwell: 1,
    });

    const shiftTarget = testEngine.findCardInstanceId(lethalShiftBase, "play");
    expect(
      testEngine.asPlayerOne().playCard(lethalShifter, { cost: { cost: "shift", shiftTarget } }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(lethalShifter)).toBe("discard");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(meridaWispConjurer, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(lethalShiftDraw)).toBe("hand");
  });

  it("does not trigger when the lethal shift base was ready", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [meridaWispConjurer, { card: lethalShiftBase, damage: 2 }],
      hand: [lethalShifter],
      deck: [lethalShiftDraw],
      inkwell: 1,
    });

    const shiftTarget = testEngine.findCardInstanceId(lethalShiftBase, "play");
    expect(
      testEngine.asPlayerOne().playCard(lethalShifter, { cost: { cost: "shift", shiftTarget } }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(lethalShifter)).toBe("discard");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });
});

const lethalWelcome = createMockCharacter({
  id: "merida-wisp-conjurer-lethal-welcome",
  name: "Lethal Welcome",
  cost: 2,
  abilities: [
    {
      id: "merida-wisp-conjurer-lethal-welcome-1",
      name: "HARSH WELCOME",
      type: "triggered",
      text: "HARSH WELCOME Whenever you play a character, deal 3 damage to chosen character.",
      trigger: {
        event: "play",
        on: { controller: "you", cardType: "character" },
        timing: "whenever",
      },
      effect: { type: "deal-damage", amount: 3, target: "CHOSEN_CHARACTER" },
    },
  ],
});

describe("Merida - Wisp Conjurer - FOCUSED ENERGY after she is banished", () => {
  // FOCUSED ENERGY has no "if" clause (CR 6.2.4 does not apply): the draw is the payoff for
  // entering play exerted. If she leaves play before it resolves, CR 6.7.6 uses her last known
  // state, exerted, so the draw still happens.
  it("still draws when she entered exerted and was banished before the draw resolved", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [lethalWelcome],
      hand: [meridaWispConjurer],
      deck: [focusedEnergyDraw],
      inkwell: meridaWispConjurer.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(meridaWispConjurer, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(2);

    const merida = testEngine.findCardInstanceId(meridaWispConjurer, "play");
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(lethalWelcome, { targets: [merida] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(meridaWispConjurer)).toBe("discard");

    // The draw is the only bag item left and resolves on its own.
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
    expect(testEngine.asPlayerOne().getCardZone(focusedEnergyDraw)).toBe("hand");
  });

  it("does not draw when she entered ready and was banished", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [lethalWelcome],
      hand: [meridaWispConjurer],
      deck: [focusedEnergyDraw],
      inkwell: meridaWispConjurer.cost,
    });

    expect(
      testEngine.asPlayerOne().playCard(meridaWispConjurer, { resolveOptional: false }),
    ).toBeSuccessfulCommand();
    const merida = testEngine.findCardInstanceId(meridaWispConjurer, "play");
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(lethalWelcome, { targets: [merida] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(meridaWispConjurer)).toBe("discard");
    expect(testEngine.asPlayerOne().getCardZone(focusedEnergyDraw)).toBe("deck");
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });
});
