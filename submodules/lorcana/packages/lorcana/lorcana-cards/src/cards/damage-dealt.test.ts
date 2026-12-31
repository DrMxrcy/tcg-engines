import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockAction,
  createMockCharacter,
  PLAYER_TWO,
} from "@tcg/lorcana-engine/testing";
import { resist } from "../helpers/abilities/resist";
import { teethAndAmbitions } from "./002/actions/130-teeth-and-ambitions";
import { madameMedusaDiamondLover } from "./007/characters/053-madame-medusa-diamond-lover";
import { motherGothelKnowsWhatsBest } from "./008/characters/070-mother-gothel-knows-whats-best";
import { beastSelflessProtector } from "./002/characters/172-beast-selfless-protector";
import { mulanEliteArcher } from "./004/characters/114-mulan-elite-archer";
import { sugarRushSpeedwayStartingLine } from "./005/locations/135-sugar-rush-speedway-starting-line";
import { rapunzelsTowerSecludedPrison } from "./005/locations/033-rapunzels-tower-secluded-prison";
import { johnSilverFerociousFriend } from "./006/characters/109-john-silver-ferocious-friend";
import { scarHeartlessHunter } from "./006/characters/127-scar-heartless-hunter";
import { hadesFastTalker } from "./007/characters/052-hades-fast-talker";
import { madameMedusaDeceivingPartner } from "./008/characters/047-madame-medusa-deceiving-partner";
import { hadesRuthlessTyrant } from "./008/characters/048-hades-ruthless-tyrant";
import { rapunzelReadyForAdventure } from "./010/characters/003-rapunzel-ready-for-adventure";
import { herculesMightyLeader } from "./010/characters/118-hercules-mighty-leader";
import { liloBundledUp } from "./011/characters/195-lilo-bundled-up";
import { meridaFormidableArcher } from "./012/characters/191-merida-formidable-archer";
import { wasabiCalledIntoBattle } from "./014/characters/125-wasabi-called-into-battle";

/**
 * When damage counts as dealt (CR 1.9.4, 1.9.5, 6.1.5.1, 6.5.4): modifiers such as Resist come
 * first. Damage they lower to 0 is still dealt, but the card takes none, so no shield is used
 * up. Damage that is prevented or replaced was never dealt. Beast - Selfless Protector is the
 * exception for "do A to do B": his official card note has Teeth and Ambitions go on.
 */

const dealDamage = (amount: number) =>
  createMockAction({
    id: `damage-dealt-deal-${amount}`,
    name: `Deal ${amount}`,
    cost: 0,
    abilities: [
      {
        type: "action",
        text: `Deal ${amount} damage to chosen character.`,
        effect: { type: "deal-damage", amount, target: "CHOSEN_CHARACTER" },
      },
    ],
  });
const dealOne = dealDamage(1);
const dealTwo = dealDamage(2);
const dealThree = dealDamage(3);

const giveResist = createMockAction({
  id: "damage-dealt-give-resist",
  name: "Give Resist",
  cost: 0,
  abilities: [
    {
      type: "action",
      text: "Chosen character gains Resist +2 this turn.",
      effect: {
        type: "gain-keyword",
        keyword: "Resist",
        value: 2,
        target: "CHOSEN_CHARACTER",
        duration: "this-turn",
      },
    },
  ],
});

const ally = createMockCharacter({
  id: "damage-dealt-ally",
  name: "Ally",
  cost: 2,
  strength: 2,
  willpower: 6,
});
const resistAlly = createMockCharacter({
  id: "damage-dealt-resist-ally",
  name: "Resist Ally",
  cost: 2,
  strength: 2,
  willpower: 6,
  abilities: [resist(2)],
});
const shieldedAlly = createMockCharacter({
  id: "damage-dealt-shielded-ally",
  name: "Shielded Ally",
  cost: 2,
  strength: 2,
  willpower: 6,
  abilities: [
    {
      id: "damage-dealt-shielded-ally-1",
      type: "replacement",
      replaces: "damage-to-self",
      replacement: { appliesTo: "self", type: "prevent-damage" },
      text: "If this character would take damage, they take no damage instead.",
    },
  ],
});
const target = createMockCharacter({
  id: "damage-dealt-target",
  name: "Target",
  cost: 2,
  strength: 2,
  willpower: 9,
});

const ways = [
  { why: "Hercules - Mighty Leader can't be dealt damage", paid: false, own: herculesMightyLeader },
  { why: "Beast - Selfless Protector takes it instead", paid: true, own: ally, beast: true },
  { why: "a shield replaces it", paid: false, own: shieldedAlly },
  { why: "Resist lowers it to 0", paid: true, own: resistAlly },
  { why: "nothing changes it", paid: true, own: ally },
];

describe('"Deal damage to do B": B happens only when the damage is dealt', () => {
  for (const { why, paid, own, beast } of ways) {
    const play = beast ? [own, beastSelflessProtector] : [own];

    it(`Hades - Ruthless Tyrant: ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [hadesRuthlessTyrant],
        inkwell: hadesRuthlessTyrant.cost,
        play,
        deck: 5,
      });
      expect(game.asPlayerOne().playCard(hadesRuthlessTyrant)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolvePendingByCard(hadesRuthlessTyrant, {
          resolveOptional: true,
          targets: [own],
        }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getZonesCardCount().hand).toBe(paid ? 2 : 0);
      if (beast) expect(game.asPlayerOne().getDamage(beastSelflessProtector)).toBe(2);
    });

    it(`Hades - Ruthless Tyrant, choosing the target after "yes": ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [hadesRuthlessTyrant, ...play],
        deck: 5,
      });
      expect(game.asPlayerOne().quest(hadesRuthlessTyrant)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolvePendingByCard(hadesRuthlessTyrant, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolvePendingByCard(hadesRuthlessTyrant, { targets: [own] }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getZonesCardCount().hand).toBe(paid ? 2 : 0);
    });

    it(`Teeth and Ambitions: ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { hand: [teethAndAmbitions], inkwell: teethAndAmbitions.cost, play },
        { play: [target] },
      );
      expect(
        game.asPlayerOne().playCard(teethAndAmbitions, { targets: [own, target] }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerTwo().getDamage(target)).toBe(paid ? 2 : 0);
    });

    for (const [card, zone] of [
      [hadesFastTalker, "discard"],
      [madameMedusaDeceivingPartner, "hand"],
      [scarHeartlessHunter, undefined],
    ] as const) {
      it(`${card.name} - ${card.version}: ${why}`, () => {
        const game = LorcanaMultiplayerTestEngine.createWithFixture(
          { hand: [card], inkwell: card.cost, play },
          { play: [target] },
        );
        expect(game.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
        expect(
          game.asPlayerOne().resolvePendingByCard(card, {
            resolveOptional: true,
            targets: [own, target],
          }),
        ).toBeSuccessfulCommand();
        if (zone) expect(game.asPlayerTwo().getCardZone(target)).toBe(paid ? zone : "play");
        else expect(game.asPlayerTwo().getDamage(target)).toBe(paid ? 2 : 0);
      });
    }

    it(`Madame Medusa - Diamond Lover: ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [madameMedusaDiamondLover, ...play], deck: 5 },
        { deck: 5 },
      );
      const one = game.asPlayerOne();
      expect(one.quest(madameMedusaDiamondLover)).toBeSuccessfulCommand();
      expect(
        one.resolvePendingByCard(madameMedusaDiamondLover, {
          resolveOptional: true,
          targets: [own],
        }),
      ).toBeSuccessfulCommand();
      expect(one.getPendingEffects()).toHaveLength(paid ? 1 : 0);
      if (paid) {
        expect(
          one.resolvePendingByCard(madameMedusaDiamondLover, { targets: [PLAYER_TWO] }),
        ).toBeSuccessfulCommand();
      }
      expect(game.asPlayerTwo().getZonesCardCount().discard).toBe(paid ? 3 : 0);
    });

    it(`Mother Gothel - Knows What's Best: ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        hand: [motherGothelKnowsWhatsBest],
        inkwell: motherGothelKnowsWhatsBest.cost,
        play,
      });
      const one = game.asPlayerOne();
      expect(one.playCard(motherGothelKnowsWhatsBest)).toBeSuccessfulCommand();
      expect(
        one.resolvePendingByCard(motherGothelKnowsWhatsBest, {
          resolveOptional: true,
          targets: [own],
        }),
      ).toBeSuccessfulCommand();
      expect(one.hasKeyword(own, "Challenger")).toBe(paid);
    });

    it(`John Silver - Ferocious Friend, "If you do": ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          johnSilverFerociousFriend,
          { card: own, exerted: true },
          ...(beast ? [beastSelflessProtector] : []),
        ],
        deck: 2,
      });
      expect(game.asPlayerOne().quest(johnSilverFerociousFriend)).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolvePendingByCard(johnSilverFerociousFriend, {
          resolveOptional: true,
          targets: [own],
        }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().isExerted(own)).toBe(!paid);
    });

    it(`Sugar Rush Speedway - Starting Line: ${why}`, () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          sugarRushSpeedwayStartingLine,
          rapunzelsTowerSecludedPrison,
          { card: own, atLocation: sugarRushSpeedwayStartingLine },
          ...(beast ? [beastSelflessProtector] : []),
        ],
        deck: 2,
      });
      expect(
        game.asPlayerOne().activateAbility(sugarRushSpeedwayStartingLine),
      ).toBeSuccessfulCommand();
      expect(
        game.asPlayerOne().resolveNextPending({ resolveOptional: true, targets: [own] }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().isExerted(own)).toBe(true);
      expect(game.asPlayerOne().getPendingEffects().length).toBe(paid ? 1 : 0);
    });
  }
});

describe("Beast - Selfless Protector with a shield from Rapunzel - Ready for Adventure", () => {
  it("gets the counters: they are put on him, and the shield is for dealt damage", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [teethAndAmbitions, dealTwo],
        inkwell: 9,
        play: [rapunzelReadyForAdventure, ally, beastSelflessProtector],
        deck: 2,
      },
      { play: [target], deck: 2 },
    );
    const one = game.asPlayerOne();
    expect(one.quest(rapunzelReadyForAdventure)).toBeSuccessfulCommand();
    expect(
      one.resolvePendingByCard(rapunzelReadyForAdventure, {
        resolveOptional: true,
        targets: [beastSelflessProtector],
      }),
    ).toBeSuccessfulCommand();
    expect(game.getAuthoritativeState().G.replacementEffects?.registrations).toHaveLength(1);
    expect(one.playCard(teethAndAmbitions, { targets: [ally, target] })).toBeSuccessfulCommand();
    expect(one.getDamage(beastSelflessProtector)).toBe(2);
    expect(game.asPlayerTwo().getDamage(target)).toBe(2);
    // The shield is still there for damage dealt to him.
    expect(one.playCard(dealTwo, { targets: [beastSelflessProtector] })).toBeSuccessfulCommand();
    expect(one.getDamage(beastSelflessProtector)).toBe(2);
  });
});

describe("a hit that Resist lowers to 0 does not use up a damage shield", () => {
  it("Lilo - Bundled Up: an effect", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [liloBundledUp], deck: 5 },
      { hand: [giveResist, dealTwo, dealThree, dealThree], deck: 5 },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const two = game.asPlayerTwo();
    for (const [action, damage] of [
      [giveResist, 0],
      [dealTwo, 0],
      [dealThree, 0],
      [dealThree, 1],
    ] as const) {
      expect(two.playCard(action, { targets: [liloBundledUp] })).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getDamage(liloBundledUp)).toBe(damage);
    }
  });

  it("Lilo - Bundled Up: a challenge, and the preview says the same", () => {
    const strong = createMockCharacter({
      id: "damage-dealt-strong",
      name: "Strong",
      cost: 3,
      strength: 3,
      willpower: 9,
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: liloBundledUp, exerted: true }], deck: 5 },
      { play: [ally, strong], hand: [giveResist, dealThree], deck: 5 },
    );
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    const two = game.asPlayerTwo();
    expect(two.playCard(giveResist, { targets: [liloBundledUp] })).toBeSuccessfulCommand();
    expect(two.challenge(ally, liloBundledUp)).toBeSuccessfulCommand();
    expect(two.previewChallenge(strong, liloBundledUp)).toMatchObject({ attackerDamageDealt: 0 });
    expect(two.challenge(strong, liloBundledUp)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getDamage(liloBundledUp)).toBe(0);
    // The challenge with 1 damage left after Resist used the shield.
    expect(two.playCard(dealThree, { targets: [liloBundledUp] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getDamage(liloBundledUp)).toBe(1);
  });

  it("Rapunzel - Ready for Adventure: the shield she gives", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [rapunzelReadyForAdventure, resistAlly], deck: 5 },
      { hand: [dealTwo, dealThree, dealThree], deck: 5 },
    );
    expect(game.asPlayerOne().quest(rapunzelReadyForAdventure)).toBeSuccessfulCommand();
    expect(
      game.asPlayerOne().resolvePendingByCard(rapunzelReadyForAdventure, {
        resolveOptional: true,
        targets: [resistAlly],
      }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    for (const [action, damage] of [
      [dealTwo, 0],
      [dealThree, 0],
      [dealThree, 1],
    ] as const) {
      expect(
        game.asPlayerTwo().playCard(action, { targets: [resistAlly] }),
      ).toBeSuccessfulCommand();
      expect(game.asPlayerOne().getDamage(resistAlly)).toBe(damage);
    }
  });
});

describe('"whenever ... deals damage" when the character takes none', () => {
  const resistOne = createMockCharacter({
    id: "damage-dealt-resist-one",
    name: "Resist One",
    cost: 2,
    strength: 2,
    willpower: 9,
    abilities: [resist(1)],
  });
  const highResist = createMockCharacter({
    id: "damage-dealt-high-resist",
    name: "High Resist",
    cost: 2,
    strength: 1,
    willpower: 9,
    abilities: [resist(9)],
  });

  it("Merida - Formidable Archer: STEADY AIM triggers after Resist lowers the damage to 0", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [meridaFormidableArcher], hand: [dealOne], deck: 1 },
      { play: [resistOne], deck: 1 },
    );
    expect(game.asPlayerOne().playCard(dealOne, { targets: [resistOne] })).toBeSuccessfulCommand();
    if (game.asPlayerOne().getBagCount() > 0) {
      expect(
        game.asPlayerOne().resolvePendingByCard(meridaFormidableArcher),
      ).toBeSuccessfulCommand();
    }
    // 1 - 1 from the action, then 2 - 1 from STEADY AIM.
    expect(game.asPlayerTwo().getDamage(resistOne)).toBe(1);
  });

  it("Merida - Formidable Archer: no trigger when the damage is replaced", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [meridaFormidableArcher], hand: [dealTwo], deck: 1 },
      { play: [ally, beastSelflessProtector], deck: 1 },
    );
    expect(game.asPlayerOne().playCard(dealTwo, { targets: [ally] })).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagCount()).toBe(0);
    expect(game.asPlayerTwo().getDamage(ally)).toBe(0);
    // The counters are put on Beast, not dealt to him.
    expect(game.asPlayerTwo().getDamage(beastSelflessProtector)).toBe(2);
  });

  it("Wasabi - Called into Battle: TWIN BLADES triggers in a challenge", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: wasabiCalledIntoBattle, isDrying: false }], deck: 1 },
      { play: [{ card: highResist, exerted: true }, target], deck: 1 },
    );
    expect(
      game.asPlayerOne().challenge(wasabiCalledIntoBattle, highResist),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getDamage(highResist)).toBe(0);
    expect(
      game.asPlayerOne().resolvePendingByCard(wasabiCalledIntoBattle, { targets: [target] }),
    ).toBeSuccessfulCommand();
    expect(game.asPlayerTwo().getDamage(target)).toBe(wasabiCalledIntoBattle.strength);
  });

  it("Wasabi - Called into Battle: no trigger when Beast takes the damage instead", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: wasabiCalledIntoBattle, isDrying: false }], deck: 1 },
      { play: [{ card: ally, exerted: true }, beastSelflessProtector], deck: 1 },
    );
    expect(game.asPlayerOne().challenge(wasabiCalledIntoBattle, ally)).toBeSuccessfulCommand();
    expect(game.asPlayerOne().getBagCount()).toBe(0);
    expect(game.asPlayerTwo().getDamage(beastSelflessProtector)).toBe(
      wasabiCalledIntoBattle.strength,
    );
  });

  it("Mulan - Elite Archer: a trigger for 0 damage does not stop the game", () => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: mulanEliteArcher, isDrying: false }], deck: 1 },
      { play: [{ card: highResist, exerted: true }, target], deck: 1 },
    );
    expect(game.asPlayerOne().challenge(mulanEliteArcher, highResist)).toBeSuccessfulCommand();
    if (game.asPlayerOne().getBagCount() > 0) {
      expect(
        game.asPlayerOne().resolvePendingByCard(mulanEliteArcher, { targets: [target] }),
      ).toBeSuccessfulCommand();
    }
    expect(game.asPlayerTwo().getDamage(target)).toBe(0);
    expect(game.asPlayerOne().passTurn()).toBeSuccessfulCommand();
  });
});
