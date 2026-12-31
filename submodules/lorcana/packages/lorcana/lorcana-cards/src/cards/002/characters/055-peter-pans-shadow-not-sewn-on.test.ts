import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { whiteRabbitsPocketWatch } from "../../001/items/068-white-rabbits-pocket-watch";
import { pegasusCloudRacer } from "../../004/characters/083-pegasus-cloud-racer";
import { pegasusGiftForHercules } from "../../004/characters/084-pegasus-gift-for-hercules";
import { hiroHamadaArmorDesigner } from "../../007/characters/096-hiro-hamada-armor-designer";
import { scroogeMcduckReformedEbenezer } from "../../011/characters/152-scrooge-mcduck-reformed-ebenezer";
import { goofyKnightForADay } from "./180-goofy-knight-for-a-day";
import { mulanSoldierInTraining } from "./117-mulan-soldier-in-training";
import { peterPansShadowNotSewnOn } from "./055-peter-pans-shadow-not-sewn-on";

describe("Peter Pan's Shadow - Not Sewn On", () => {
  it("gives your other Rush characters Evasive", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [peterPansShadowNotSewnOn, mulanSoldierInTraining, goofyKnightForADay],
      deck: 1,
    });

    expect(testEngine.asPlayerOne().hasKeyword(mulanSoldierInTraining, "Evasive")).toBe(true);
    expect(testEngine.asPlayerOne().hasKeyword(goofyKnightForADay, "Evasive")).toBe(false);
  });
});

// CR 8.1.2; RAV_Kyle, 2026-10-08: the static keyword has no end, so it is the longer one and the
// timed one is gone, whichever came first. Plan 395.
describe("the same keyword from a static ability and from a timed effect", () => {
  const plain = createMockCharacter({ id: "outlasted-plain", name: "Plain", cost: 2 });
  const floodborn = createMockCharacter({
    id: "outlasted-floodborn",
    name: "Floodborn",
    cost: 2,
    classifications: ["Floodborn"],
  });

  const setup = () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          peterPansShadowNotSewnOn,
          whiteRabbitsPocketWatch,
          pegasusGiftForHercules,
          { card: plain, isDrying: false },
        ],
        hand: [pegasusCloudRacer],
        inkwell: 10,
        deck: 3,
      },
      { deck: 3 },
    );
    const one = game.asPlayerOne();
    return {
      game,
      watch: () =>
        expect(
          one.activateAbility(whiteRabbitsPocketWatch, { targets: [plain] }),
        ).toBeSuccessfulCommand(),
      pegasus: () =>
        expect(
          one.playCard(pegasusCloudRacer, {
            cost: {
              cost: "shift",
              shiftTarget: game.findCardInstanceId(pegasusGiftForHercules, "play", "player_one"),
            },
          }),
        ).toBeSuccessfulCommand(),
    };
  };

  it.each([
    { name: "the static one first", steps: ["watch", "pegasus"] as const },
    { name: "the timed one first", steps: ["pegasus", "watch"] as const },
  ])(
    "Evasive ends together with Rush: $name",
    ({ steps }: { steps: readonly ("watch" | "pegasus")[] }) => {
      const ctx = setup();
      for (const step of steps) ctx[step]();
      expect(ctx.game.hasKeyword(plain, "Rush")).toBe(true);
      expect(ctx.game.hasKeyword(plain, "Evasive")).toBe(true);

      expect(ctx.game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(ctx.game.hasKeyword(plain, "Rush")).toBe(false);
      expect(ctx.game.hasKeyword(plain, "Evasive")).toBe(false);
    },
  );

  it("the timed one lasts its whole time without the static one", () => {
    const ctx = setup();
    ctx.pegasus();
    expect(ctx.game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(ctx.game.hasKeyword(plain, "Evasive")).toBe(true);
  });

  it("Ward from Hiro Hamada replaces the timed Ward and ends when he leaves play", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [hiroHamadaArmorDesigner, floodborn],
        hand: [scroogeMcduckReformedEbenezer],
        inkwell: 10,
        deck: 5,
      },
      { deck: 3 },
    );
    const one = game.asPlayerOne();
    expect(one.playCard(scroogeMcduckReformedEbenezer)).toBeSuccessfulCommand();
    expect(
      one.resolvePendingByCard(scroogeMcduckReformedEbenezer, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(game.hasKeyword(floodborn, "Ward")).toBe(true);

    const hiroId = game.findCardInstanceId(hiroHamadaArmorDesigner, "play", "player_one");
    expect(
      game.asServer().manualMoveCard(hiroId, "discard:player_one" as never),
    ).toBeSuccessfulCommand();
    expect(game.hasKeyword(floodborn, "Ward")).toBe(false);
  });
});
