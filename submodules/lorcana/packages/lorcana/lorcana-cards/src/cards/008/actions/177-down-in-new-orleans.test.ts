import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { lantern } from "../../001/items/033-lantern";
import { goofyKnightForADay } from "../../002";
import { duckburgFunsosFunzone } from "../../010/locations/034-duckburg-funsos-funzone";
import { fairyGodmothersWand } from "../../010/items/168-fairy-godmothers-wand";
import { downInNewOrleans } from "./177-down-in-new-orleans";
import { lightTheFuse } from "./149-light-the-fuse";
import { wrongLever } from "./116-wrong-lever";
import { desperatePlan } from "./201-desperate-plan";
import { kuzcoImpulsiveLlama } from "../characters/067-kuzco-impulsive-llama";

const freePlayCharacter = createMockCharacter({
  id: "down-in-new-orleans-free-play-character",
  name: "Down in New Orleans Free Play Character",
  cost: 3,
});

const nextCharacter = createMockCharacter({
  id: "down-in-new-orleans-next-character",
  name: "Down in New Orleans Next Character",
  cost: 3,
});

describe("Down in New Orleans", () => {
  // CR 4.3.6: "next character you play" reductions are used up by a character played for free.
  it("uses up a pending next-character discount (Lantern) on the character it plays for free", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [downInNewOrleans, nextCharacter],
      play: [lantern],
      inkwell: downInNewOrleans.cost + nextCharacter.cost - 1,
      deck: [freePlayCharacter, fairyGodmothersWand, duckburgFunsosFunzone],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(lantern, { ability: "BIRTHDAY LIGHTS" }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine
        .asPlayerOne()
        .playCardWithDestinations(
          downInNewOrleans,
          { zone: "play", cards: freePlayCharacter },
          { zone: "deck-bottom", cards: [fairyGodmothersWand, duckburgFunsosFunzone] },
        ).success,
    ).toBe(true);
    expect(testEngine.asPlayerOne().getCardZone(freePlayCharacter)).toBe("play");

    expect(testEngine.asPlayerOne().canPlayCard(nextCharacter)).toBe(false);
  });

  it("plays one eligible card for free and puts the rest on the bottom in the chosen order", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [downInNewOrleans],
      inkwell: downInNewOrleans.cost,
      deck: [goofyKnightForADay, fairyGodmothersWand, duckburgFunsosFunzone],
    });

    expect(
      testEngine
        .asPlayerOne()
        .playCardWithDestinations(
          downInNewOrleans,
          { zone: "play", cards: duckburgFunsosFunzone },
          { zone: "deck-bottom", cards: [fairyGodmothersWand, goofyKnightForADay] },
        ).success,
    ).toBe(true);

    expect(testEngine.asPlayerOne().getCardZone(duckburgFunsosFunzone)).toBe("play");
    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      goofyKnightForADay.id,
      fairyGodmothersWand.id,
    ]);
  });

  it("keeps all looked-at cards on the bottom when none can be played", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [downInNewOrleans],
      inkwell: downInNewOrleans.cost,
      deck: [lightTheFuse, wrongLever, desperatePlan],
    });

    expect(
      testEngine.asPlayerOne().playCardWithDestinations(downInNewOrleans, {
        zone: "deck-bottom",
        cards: [desperatePlan, wrongLever, lightTheFuse],
      }).success,
    ).toBe(true);

    expect(testEngine.getCardDefinitionIdsInZone("deck", PLAYER_ONE)).toEqual([
      lightTheFuse.id,
      wrongLever.id,
      desperatePlan.id,
    ]);
  });

  it("rejects placing a cost-7 character into the play destination (cost filter enforced)", () => {
    // kuzcoImpulsiveLlama costs 7 — exceeds the cost 6 threshold
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [downInNewOrleans],
      inkwell: downInNewOrleans.cost,
      deck: [kuzcoImpulsiveLlama, fairyGodmothersWand, duckburgFunsosFunzone],
    });

    // Attempt to illegally play a cost-7 character for free
    testEngine
      .asPlayerOne()
      .playCardWithDestinations(
        downInNewOrleans,
        { zone: "play", cards: kuzcoImpulsiveLlama },
        { zone: "deck-bottom", cards: [fairyGodmothersWand, duckburgFunsosFunzone] },
      );

    // The command was rejected (server-side); kuzco must still be in the deck (not in play)
    expect(testEngine.asPlayerOne().getCardZone(kuzcoImpulsiveLlama)).not.toBe("play");
  });

  it("projects play destination metadata for the pending scry selection", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [downInNewOrleans],
      inkwell: downInNewOrleans.cost,
      deck: [goofyKnightForADay, fairyGodmothersWand, duckburgFunsosFunzone],
    });

    expect(testEngine.asPlayerOne().playCard(downInNewOrleans)).toBeSuccessfulCommand();

    const pendingEffect = testEngine.asServer().getState().G.pendingEffects[0];
    expect(pendingEffect?.selectionContext).toMatchObject({
      kind: "scry-selection",
      destinationRules: [
        {
          zone: "play",
          max: 1,
          reveal: true,
          cost: "free",
          filters: [
            {
              type: "and",
              filters: [{ type: "or" }, { type: "cost-comparison" }],
            },
          ],
        },
        {
          zone: "deck-bottom",
          remainder: true,
          ordering: "player-choice",
        },
      ],
    });
  });
});
