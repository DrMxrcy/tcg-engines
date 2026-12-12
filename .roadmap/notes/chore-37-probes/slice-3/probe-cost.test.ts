import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockAction,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import type { ZoneId } from "@tcg/lorcana-engine";
import { angelSirenSinger } from "../011/characters/025-angel-siren-singer";
import { christopherRobinJoiningTheFun } from "../011/characters/055-christopher-robin-joining-the-fun";
import { judyHoppsSnowballPatrol } from "../011/characters/194-judy-hopps-snowball-patrol";
import { liquidatorIcedOver } from "../011/characters/111-liquidator-iced-over";
import { splatterPhoenixRejectedArtist } from "../011/characters/153-splatter-phoenix-rejected-artist";
import { whiteRabbitLateAgain } from "../011/characters/089-white-rabbit-late-again";
import { buzzsArm } from "../012/items/098-buzzs-arm";
import { helgaSinclairNoBackupNeeded } from "../012/characters/073-helga-sinclair-no-backup-needed";
import { johnSilverVengefulPirate } from "../007/characters/109-john-silver-vengeful-pirate";
import { lefouOpportunisticFlunky } from "../004/characters/181-lefou-opportunistic-flunky";
import { liloCausingAnUproar } from "../008/characters/137-lilo-causing-an-uproar";
import { mingLeeProudParent } from "../013/characters/002-ming-lee-proud-parent";
import { mulanReadyForBattle } from "../011/characters/108-mulan-ready-for-battle";
import { prideLandsPrideRock } from "../003/locations/033-pride-lands-pride-rock";
import { aladdinPrinceAli, arielOnHumanLegs, stitchNewDog } from "../001";
import { windupFrogSidsToy } from "../012/characters/112-wind-up-frog-sids-toy";
import { seekingTheHalfCrown } from "../006/actions/064-seeking-the-half-crown";

const bodyOf = (id: string, extra: Partial<Parameters<typeof createMockCharacter>[0]> = {}) =>
  createMockCharacter({ id, name: id, cost: 2, strength: 2, willpower: 3, lore: 1, ...extra });

describe("probe37 UNDERDOG (first turn, not first player: 1 ink less)", () => {
  const cards = [
    ["Angel Siren Singer", angelSirenSinger],
    ["Christopher Robin Joining the Fun", christopherRobinJoiningTheFun],
    ["Judy Hopps Snowball Patrol", judyHoppsSnowballPatrol],
    ["Liquidator Iced Over", liquidatorIcedOver],
    ["Splatter Phoenix Rejected Artist", splatterPhoenixRejectedArtist],
    ["White Rabbit Late Again", whiteRabbitLateAgain],
  ] as const;
  for (const [name, card] of cards) {
    it(name + ": P2 first turn pays cost-1; P1 first turn with cost-1 ink is refused", () => {
      const p2 = LorcanaMultiplayerTestEngine.createWithFixture(
        { deck: 5 },
        { hand: [card], inkwell: card.cost - 1, deck: 5 },
      );
      p2.asPlayerOne().passTurn();
      expect(p2.asPlayerTwo().playCard(card)).toBeSuccessfulCommand();
      expect(p2.asPlayerTwo().getCardZone(card)).toBe("play");

      const p1 = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [card], inkwell: card.cost - 1, deck: 5 },
        { deck: 5 },
      );
      expect(p1.asPlayerOne().playCard(card).success).toBe(false);
      expect(p1.asPlayerOne().getCardZone(card)).toBe("hand");
    });
  }
});

describe("probe37 free/discounted play conditions", () => {
  it("Buzz's Arm MISSING PIECE: free after Buzz Lightyear banished, not before", () => {
    const buzz = bodyOf("probe37-buzz", { name: "Buzz Lightyear", cost: 2, willpower: 1 });
    const heavy = bodyOf("probe37-buzz-heavy", { strength: 5, willpower: 5, cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [buzzsArm], inkwell: 0, play: [heavy] },
      { play: [{ card: buzz, exerted: true }] },
    );
    expect(e.asPlayerOne().canPlayCard(buzzsArm)).toBe(false);
    expect(e.asPlayerOne().challenge(heavy, buzz)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(buzzsArm)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(buzzsArm)).toBe("play");
  });

  it("Helga CRISIS MANAGEMENT: 2 cards put into discard this turn -> 2 less; 1 card is not enough", () => {
    const f1 = createMockAction({ id: "probe37-helga-f1", name: "F1", cost: 1 });
    const f2 = createMockAction({ id: "probe37-helga-f2", name: "F2", cost: 1 });
    const mk = (n: number) => {
      const e = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [helgaSinclairNoBackupNeeded, f1, f2],
        inkwell: helgaSinclairNoBackupNeeded.cost - 2,
        deck: 5,
      });
      const ids = [f1, f2].slice(0, n).map((c) => e.findCardInstanceId(c, "hand", PLAYER_ONE));
      for (const id of ids)
        expect(e.asServer().manualMoveCard(id, `discard:${PLAYER_ONE}` as ZoneId)).toBeSuccessfulCommand();
      return e;
    };
    const ok = mk(2);
    expect(ok.asPlayerOne().playCard(helgaSinclairNoBackupNeeded)).toBeSuccessfulCommand();
    const no = mk(1);
    expect(no.asPlayerOne().playCard(helgaSinclairNoBackupNeeded).success).toBe(false);
  });

  it("John Silver DRAWN TO A FIGHT: opposing character damaged this turn -> 2 less", () => {
    const att = bodyOf("probe37-js-att", { strength: 3, willpower: 2 });
    const opp = bodyOf("probe37-js-opp", { strength: 2, willpower: 5, cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [johnSilverVengefulPirate],
        play: [{ card: att, isDrying: false }],
        inkwell: johnSilverVengefulPirate.cost - 2,
        deck: 1,
      },
      { play: [{ card: opp, exerted: true }], deck: 1 },
    );
    expect(e.asPlayerOne().canPlayCard(johnSilverVengefulPirate)).toBe(false);
    expect(e.asPlayerOne().challenge(att, opp)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(johnSilverVengefulPirate)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(johnSilverVengefulPirate)).toBe("play");
  });

  it("LeFou I LEARNED FROM THE BEST: free on your turn after an opposing character banished in a challenge", () => {
    const att = bodyOf("probe37-lefou-att", { strength: 5, willpower: 5, cost: 3 });
    const opp = bodyOf("probe37-lefou-opp", { strength: 1, willpower: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [lefouOpportunisticFlunky], play: [{ card: att, isDrying: false }], inkwell: 0, deck: 2 },
      { play: [{ card: opp, exerted: true }], deck: 2 },
    );
    expect(e.asPlayerOne().canPlayCard(lefouOpportunisticFlunky)).toBe(false);
    expect(e.asPlayerOne().challenge(att, opp)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(opp)).toBe("discard");
    expect(e.asPlayerOne().playCard(lefouOpportunisticFlunky)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(lefouOpportunisticFlunky)).toBe("play");
  });

  it("Lilo STOMPIN' TIME: free after 3 actions this turn, refused after 2", () => {
    const acts = [1, 2, 3].map((i) => createMockAction({ id: "probe37-lilo-a" + i, name: "A" + i, cost: 1 }));
    const mk = (n: number) =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [liloCausingAnUproar, ...acts],
        inkwell: n,
        deck: 2,
      });
    const e = mk(3);
    for (const a of acts) expect(e.asPlayerOne().playCard(a)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(liloCausingAnUproar)).toBeSuccessfulCommand();
    const e2 = mk(2);
    for (const a of acts.slice(0, 2)) expect(e2.asPlayerOne().playCard(a)).toBeSuccessfulCommand();
    expect(e2.asPlayerOne().playCard(liloCausingAnUproar).success).toBe(false);
  });

  it("Ming Lee Proud Parent FOLLOW THE MUSIC: song played this turn -> 1 less (no Mei Lee in play)", () => {
    const song = createMockSong({ id: "probe37-ming-song", name: "Song", cost: 1, text: "x" });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [song, mingLeeProudParent],
      inkwell: 1 + mingLeeProudParent.cost - 1,
    });
    expect(e.asPlayerOne().playCard(song)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().playCard(mingLeeProudParent)).toBeSuccessfulCommand();
    const e2 = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mingLeeProudParent],
      inkwell: mingLeeProudParent.cost - 1,
    });
    expect(e2.asPlayerOne().playCard(mingLeeProudParent).success).toBe(false);
  });

  it("Mulan FIGHTING SPIRIT: character with 5+ strength in play -> 1 less", () => {
    const strong = bodyOf("probe37-mulan-strong", { strength: 5, cost: 3 });
    const weak = bodyOf("probe37-mulan-weak", { strength: 3, cost: 2 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mulanReadyForBattle],
      play: [strong],
      inkwell: mulanReadyForBattle.cost - 1,
      deck: 2,
    });
    expect(e.asPlayerOne().playCard(mulanReadyForBattle)).toBeSuccessfulCommand();
    const e2 = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [mulanReadyForBattle],
      play: [weak],
      inkwell: mulanReadyForBattle.cost - 1,
      deck: 2,
    });
    expect(e2.asPlayerOne().playCard(mulanReadyForBattle).success).toBe(false);
  });

  it("Pride Lands Pride Rock LION HOME: Prince here -> characters cost 1 less; non-Prince here -> no discount", () => {
    const mk = (mover: typeof aladdinPrinceAli | typeof stitchNewDog) =>
      LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [arielOnHumanLegs],
        play: [prideLandsPrideRock, mover],
        inkwell: [stitchNewDog, stitchNewDog, stitchNewDog, stitchNewDog, stitchNewDog],
      });
    const e = mk(aladdinPrinceAli);
    expect(e.asPlayerOne().moveCharacterToLocation(aladdinPrinceAli, prideLandsPrideRock).success).toBe(true);
    expect(e.asPlayerOne().playCard(arielOnHumanLegs)).toBeSuccessfulCommand();
    const e2 = mk(stitchNewDog);
    expect(e2.asPlayerOne().moveCharacterToLocation(stitchNewDog, prideLandsPrideRock).success).toBe(true);
    expect(e2.asPlayerOne().playCard(arielOnHumanLegs).success).toBe(false);
  });

  it("Wind-Up Frog ADDED TRACTION: own Toy banished this turn -> 2 less", () => {
    const toy = bodyOf("probe37-frog-toy", { classifications: ["Storyborn", "Ally", "Toy"] as never, willpower: 1 });
    const heavy = bodyOf("probe37-frog-heavy", { strength: 5, willpower: 5, cost: 3 });
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [windupFrogSidsToy], inkwell: windupFrogSidsToy.cost - 2, play: [{ card: toy, damage: 0 }] },
      { play: [{ card: heavy, exerted: true }] },
    );
    expect(e.asPlayerOne().canPlayCard(windupFrogSidsToy)).toBe(false);
    expect(e.asPlayerOne().challenge(toy, heavy)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(toy)).toBe("discard");
    expect(e.asPlayerOne().playCard(windupFrogSidsToy)).toBeSuccessfulCommand();
  });

  it("Seeking the Half Crown: costs 1 less per Sorcerer you control, then draws 2", () => {
    const s1 = bodyOf("probe37-sorc1", { classifications: ["Storyborn", "Sorcerer"] as never });
    const s2 = bodyOf("probe37-sorc2", { classifications: ["Storyborn", "Sorcerer"] as never });
    const e = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [seekingTheHalfCrown],
      play: [s1, s2],
      inkwell: seekingTheHalfCrown.cost - 2,
      deck: 5,
    });
    const before = e.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand;
    expect(e.asPlayerOne().playCard(seekingTheHalfCrown)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getZonesCardCount(PLAYER_ONE).hand).toBe(before - 1 + 2);
    const e2 = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [seekingTheHalfCrown],
      play: [s1],
      inkwell: seekingTheHalfCrown.cost - 2,
      deck: 5,
    });
    expect(e2.asPlayerOne().playCard(seekingTheHalfCrown).success).toBe(false);
  });
});
