import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockLocation,
} from "@tcg/lorcana-engine/testing";
import { peterPanNeverLandPrankster } from "./085-peter-pan-never-land-prankster";
import { merlinGoat } from "../../002/characters/051-merlin-goat";
import { donaldDuckFirstMate } from "./080-donald-duck-first-mate";
import { thievery } from "../actions/128-thievery";
import { nextStopOlympus } from "../../010/actions/129-next-stop-olympus";
import { scarFieryUsurper, simbaProtectiveCub } from "../../001/characters";

describe.skip("Peter Pan - Never Land Prankster", () => {
  it("LOOK INNOCENT - This character enters play exerted.", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      inkwell: peterPanNeverLandPrankster.cost,
      hand: [peterPanNeverLandPrankster],
      deck: 5,
    });

    expect(testEngine.asPlayerOne().playCard(peterPanNeverLandPrankster)).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCard(peterPanNeverLandPrankster).exerted).toBe(true);
  });

  it("CAN'T TAKE A JOKE? - While exerted, opponent can't gain lore from effects", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        inkwell: merlinGoat.cost,
        hand: [merlinGoat],
        play: [donaldDuckFirstMate],
        deck: 5,
      },
      {
        play: [{ card: peterPanNeverLandPrankster, exerted: true }],
        deck: 5,
      },
    );

    // Play Merlin - Goat which triggers "gain 1 lore"
    expect(testEngine.asPlayerOne().playCard(merlinGoat)).toBeSuccessfulCommand();

    // Resolve any bag effects from Merlin's triggered ability
    const bagEffects = testEngine.asPlayerOne().getBagEffects();
    if (bagEffects.length > 0) {
      testEngine.asPlayerOne().resolvePendingByCard(peterPanNeverLandPrankster);
    }

    // Player one should NOT have gained lore because Peter Pan is exerted
    // and player one hasn't challenged this turn
    expect(testEngine.getLore(PLAYER_ONE)).toBe(0);
  });

  it("CAN'T TAKE A JOKE? - After opponent challenges, they can gain lore again", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        inkwell: merlinGoat.cost + thievery.cost,
        hand: [merlinGoat, thievery],
        play: [{ card: donaldDuckFirstMate, exerted: false, isDrying: false }],
        deck: 5,
      },
      {
        play: [{ card: peterPanNeverLandPrankster, exerted: true }],
        deck: 5,
      },
    );

    // First, play Merlin - Goat to try gaining lore (should fail)
    expect(testEngine.asPlayerOne().playCard(merlinGoat)).toBeSuccessfulCommand();

    // Resolve Merlin's bag effects
    const merlinBagEffects = testEngine.asPlayerOne().getBagEffects();
    if (merlinBagEffects.length > 0) {
      testEngine.asPlayerOne().resolvePendingByCard(peterPanNeverLandPrankster);
    }

    // Lore should still be 0 (blocked by Peter Pan)
    expect(testEngine.getLore(PLAYER_ONE)).toBe(0);

    // Now challenge Peter Pan with Donald Duck First Mate
    expect(
      testEngine.asPlayerOne().challenge(donaldDuckFirstMate, peterPanNeverLandPrankster),
    ).toBeSuccessfulCommand();

    // Now play Thievery which gains 1 lore - should work since we challenged
    expect(testEngine.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();

    // After challenging, the restriction is lifted, so lore should be gained
    expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
  });
});

describe("Peter Pan - Never Land Prankster - CAN'T TAKE A JOKE? (every lore source)", () => {
  const location = createMockLocation({
    id: "peter-pan-085-test-location",
    name: "Test Location",
    cost: 1,
    willpower: 5,
    lore: 2,
  });
  const quester = createMockCharacter({
    id: "peter-pan-085-test-quester",
    name: "Test Quester",
    cost: 1,
    strength: 1,
    willpower: 3,
    lore: 2,
  });
  const loreWatcher = createMockCharacter({
    id: "peter-pan-085-test-lore-watcher",
    name: "Lore Watcher",
    cost: 1,
    strength: 1,
    willpower: 3,
    lore: 1,
    abilities: [
      {
        id: "peter-pan-085-test-lore-watcher-1",
        name: "WATCH",
        text: "Whenever you gain lore, draw a card.",
        type: "triggered",
        trigger: { event: "gain-lore", on: "YOU", timing: "whenever" },
        effect: { type: "draw", amount: 1, target: "CONTROLLER" },
      },
    ] as never,
  });

  it("blocks the opponent's start-of-turn location lore", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }], deck: 3 },
      { play: [location], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
  });

  it("location still grants lore at start of turn without Peter Pan", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 3 },
      { play: [location], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

    expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
  });

  it("a blocked quest gains no lore and fires no 'whenever you gain lore' trigger", () => {
    const createEngine = (withPeter: boolean) =>
      LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: withPeter
            ? [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }]
            : [],
          deck: 3,
        },
        { play: [{ card: quester, isDrying: false }, loreWatcher], deck: 5 },
      );
    const handSize = (engine: LorcanaMultiplayerTestEngine) =>
      engine.getCardInstanceIdsInZone("hand", PLAYER_TWO).length;

    const control = createEngine(false);
    expect(control.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const controlHand = handSize(control);
    expect(control.asPlayerTwo().quest(quester)).toBeSuccessfulCommand();
    expect(control.getLore(PLAYER_TWO)).toBe(2);
    expect(handSize(control)).toBe(controlHand + 1);

    const testEngine = createEngine(true);
    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const handBefore = handSize(testEngine);
    expect(testEngine.asPlayerTwo().quest(quester)).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
    expect(handSize(testEngine)).toBe(handBefore);
  });

  it("blocks the opponent's challenge-banish lore reward while Peter Pan's controller is challenging", () => {
    const attacker = createMockCharacter({
      id: "peter-pan-085-test-attacker",
      name: "Test Attacker",
      cost: 1,
      strength: 1,
      willpower: 1,
      lore: 1,
    });
    const defender = createMockCharacter({
      id: "peter-pan-085-test-defender",
      name: "Test Defender",
      cost: 1,
      strength: 3,
      willpower: 5,
      lore: 1,
    });
    const createEngine = (withPeter: boolean) => {
      const engine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [
            { card: attacker, isDrying: false },
            ...(withPeter
              ? [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }]
              : []),
          ],
          deck: 3,
        },
        { play: [{ card: defender, exerted: true, isDrying: false }], deck: 3 },
      );
      // "Gain 2 lore when this character banishes another character in a challenge"
      // granted to the defender (temporary ability "gain-2-lore-on-banish-in-challenge").
      const defenderId = engine.findCardInstanceId(defender, "play", PLAYER_TWO);
      const state = structuredClone(engine.asServer().getState()) as Parameters<
        LorcanaMultiplayerTestEngine["loadState"]
      >[0];
      const cardMeta = state.ctx.zones.private.cardMeta as Record<string, Record<string, unknown>>;
      cardMeta[defenderId] = {
        ...cardMeta[defenderId],
        temporaryAbilities: { "gain-2-lore-on-banish-in-challenge": 99 },
        temporaryAbilityStarts: { "gain-2-lore-on-banish-in-challenge": 1 },
      };
      engine.loadState(state);
      return engine;
    };

    const control = createEngine(false);
    expect(control.asPlayerOne().challenge(attacker, defender)).toBeSuccessfulCommand();
    expect(control.getLore(PLAYER_TWO)).toBe(2);

    const testEngine = createEngine(true);
    expect(testEngine.asPlayerOne().challenge(attacker, defender)).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_TWO)).toBe(0);
  });

  it("lets the opponent gain Next Stop, Olympus lore from the challenge itself", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [nextStopOlympus],
        inkwell: 0,
        play: [{ card: scarFieryUsurper, exerted: true }],
        deck: 3,
      },
      {
        play: [
          { card: peterPanNeverLandPrankster, exerted: true, isDrying: false },
          { card: simbaProtectiveCub, exerted: true },
        ],
        deck: 3,
      },
    );

    expect(testEngine.asPlayerOne().playCardTo(nextStopOlympus, scarFieryUsurper).success).toBe(
      true,
    );
    expect(
      testEngine.asPlayerOne().challenge(scarFieryUsurper, simbaProtectiveCub),
    ).toBeSuccessfulCommand();

    expect(testEngine.getLore(PLAYER_ONE)).toBe(1);
  });

  it("does not block lore while Peter Pan is ready", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: peterPanNeverLandPrankster, exerted: false, isDrying: false }], deck: 3 },
      { play: [location, { card: quester, isDrying: false }], deck: 3 },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_TWO)).toBe(2);

    expect(testEngine.asPlayerTwo().quest(quester)).toBeSuccessfulCommand();
    expect(testEngine.getLore(PLAYER_TWO)).toBe(4);
  });

  it("lets the opponent gain quest lore after one of their characters challenged this turn", () => {
    const challenger = createMockCharacter({
      id: "peter-pan-085-test-challenger",
      name: "Test Challenger",
      cost: 1,
      strength: 1,
      willpower: 3,
      lore: 1,
    });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: peterPanNeverLandPrankster, exerted: true, isDrying: false }], deck: 3 },
      {
        play: [
          { card: challenger, isDrying: false },
          { card: quester, isDrying: false },
        ],
        deck: 3,
      },
    );

    expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerTwo().challenge(challenger, peterPanNeverLandPrankster),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().quest(quester)).toBeSuccessfulCommand();

    expect(testEngine.getLore(PLAYER_TWO)).toBe(2);
  });
});
