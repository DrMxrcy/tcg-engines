import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine } from "@tcg/lorcana-engine/testing";
import {
  goofyMusketeer,
  arielOnHumanLegs,
  mauriceWorldfamousInventor,
  stitchCarefreeSurfer,
} from "../../001";
import { ambush } from "./198-ambush";

describe("Ambush!", () => {
  it("exerts a character and deals damage equal to their strength to a chosen character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [ambush],
        inkwell: ambush.cost,
        // goofyMusketeer has 3 strength
        play: [goofyMusketeer],
      },
      {
        play: [arielOnHumanLegs],
      },
    );

    const goofyId = testEngine.findCardInstanceId(goofyMusketeer, "play", "p1");
    const arielId = testEngine.findCardInstanceId(arielOnHumanLegs, "play", "p2");

    // Target 1: goofy (exert), Target 2: ariel (deal damage)
    const result = testEngine.asPlayerOne().playCard(ambush, {
      targets: [goofyId, arielId],
    });
    expect(result).toBeSuccessfulCommand();

    // Goofy should now be exerted
    expect(testEngine.asPlayerOne().isExerted(goofyMusketeer)).toBe(true);

    // Ariel should have taken 3 damage (equal to Goofy's strength)
    expect(testEngine.asPlayerOne()).toHaveDamage({ card: arielOnHumanLegs, value: 3 });
  });

  // The damage is the exerted character's {S}, not the chosen character's own
  // {S}: Stitch (4 {S}) pays, Goofy (3 {S}) stays ready, and Maurice (2 {S},
  // 7 {W}) already has 1 damage, so every possible misreading gives a
  // different total.
  it("deals the exerted character's strength, not the chosen character's, with targets given up front", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [ambush],
        inkwell: ambush.cost,
        play: [goofyMusketeer, stitchCarefreeSurfer],
      },
      {
        play: [mauriceWorldfamousInventor],
      },
    );
    testEngine.asServer().manualSetDamage(mauriceWorldfamousInventor, 1);

    const stitchId = testEngine.findCardInstanceId(stitchCarefreeSurfer, "play", "p1");
    const mauriceId = testEngine.findCardInstanceId(mauriceWorldfamousInventor, "play", "p2");

    expect(
      testEngine.asPlayerOne().playCard(ambush, { targets: [stitchId, mauriceId] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().isExerted(stitchCarefreeSurfer)).toBe(true);
    expect(testEngine.asPlayerOne().isExerted(goofyMusketeer)).toBe(false);
    expect(testEngine.asServer().getDamage(mauriceWorldfamousInventor)).toBe(1 + 4);
  });

  it("deals the exerted character's strength when both choices are answered at prompts", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [ambush],
        inkwell: ambush.cost,
        play: [goofyMusketeer, stitchCarefreeSurfer],
      },
      {
        play: [mauriceWorldfamousInventor],
      },
    );
    testEngine.asServer().manualSetDamage(mauriceWorldfamousInventor, 1);

    const goofyId = testEngine.findCardInstanceId(goofyMusketeer, "play", "p1");
    const mauriceId = testEngine.findCardInstanceId(mauriceWorldfamousInventor, "play", "p2");

    expect(testEngine.asPlayerOne().playCard(ambush)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(ambush, { targets: [goofyId] }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(ambush, { targets: [mauriceId] }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(testEngine.asPlayerOne().isExerted(goofyMusketeer)).toBe(true);
    expect(testEngine.asPlayerOne().isExerted(stitchCarefreeSurfer)).toBe(false);
    expect(testEngine.asServer().getDamage(mauriceWorldfamousInventor)).toBe(1 + 3);
  });

  it("does not deal damage if the exert fails (character already exerted)", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [ambush],
        inkwell: ambush.cost,
        play: [{ card: goofyMusketeer, exerted: true }],
      },
      {
        play: [arielOnHumanLegs],
      },
    );

    const goofyId = testEngine.findCardInstanceId(goofyMusketeer, "play", "p1");
    const arielId = testEngine.findCardInstanceId(arielOnHumanLegs, "play", "p2");

    // Can't play ambush if no ready characters to exert
    const result = testEngine.asPlayerOne().playCard(ambush, {
      targets: [goofyId, arielId],
    });

    // Ariel should have 0 damage since the exert failed
    expect(testEngine.asPlayerOne()).toHaveDamage({ card: arielOnHumanLegs, value: 0 });
  });
});
