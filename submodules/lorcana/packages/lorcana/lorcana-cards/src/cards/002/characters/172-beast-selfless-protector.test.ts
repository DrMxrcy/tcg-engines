import { describe, expect, it } from "bun:test";
import {
  createMockCharacter,
  createMockLocation,
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
} from "@tcg/lorcana-engine/testing";
import { beastSelflessProtector } from "./172-beast-selfless-protector";
import { flounderVoiceOfReason } from "../../001/characters/145-flounder-voice-of-reason";
import { teethAndAmbitions } from "../actions/130-teeth-and-ambitions";
import { thePrinceNeverGivesUp } from "./195-the-prince-never-gives-up";
import { resist } from "../../../helpers/abilities/resist";
import { fireTheCannons } from "../../001/actions/197-fire-the-cannons";
import { teKHeartless } from "../../001/characters/192-te-ka-heartless";
import { forestDuel } from "../../008/actions/077-forest-duel";
import { cardAdvantage } from "../../012/actions/198-card-advantage";
import { baboom } from "../../003/actions/196-ba-boom";

const allyCharacter = createMockCharacter({
  id: "beast-shield-ally",
  name: "Beast Shield Ally",
  cost: 2,
  strength: 3,
  willpower: 4,
});

const toughAlly = createMockCharacter({
  id: "beast-shield-tough-ally",
  name: "Beast Shield Tough Ally",
  cost: 2,
  strength: 1,
  willpower: 9,
});

const resistAlly = createMockCharacter({
  id: "beast-shield-resist-ally",
  name: "Beast Shield Resist Ally",
  cost: 2,
  strength: 1,
  willpower: 4,
  abilities: [resist(1)],
});

// Same SHIELD ANOTHER ability, plus Resist +1 of its own.
const resistantBeast = createMockCharacter({
  id: "beast-shield-resistant-beast",
  name: "Resistant Beast",
  cost: 6,
  strength: 2,
  willpower: 8,
  abilities: [...beastSelflessProtector.abilities!, resist(1)],
});

const cantBeDealtDamage = {
  id: "beast-shield-cant-be-dealt-damage",
  type: "static" as const,
  effect: {
    type: "restriction" as const,
    restriction: "cant-be-dealt-damage" as const,
    target: "SELF" as const,
  },
  text: "This character can't be dealt damage.",
};

// Same SHIELD ANOTHER ability, plus "this character can't be dealt damage".
const protectedBeast = createMockCharacter({
  id: "beast-shield-protected-beast",
  name: "Protected Beast",
  cost: 6,
  strength: 2,
  willpower: 8,
  abilities: [...beastSelflessProtector.abilities!, cantBeDealtDamage],
});

const protectedAlly = createMockCharacter({
  id: "beast-shield-protected-ally",
  name: "Beast Shield Protected Ally",
  cost: 2,
  strength: 1,
  willpower: 4,
  abilities: [cantBeDealtDamage],
});

const opponentAttacker = createMockCharacter({
  id: "beast-shield-attacker",
  name: "Beast Shield Attacker",
  cost: 3,
  strength: 3,
  willpower: 3,
});

const allyLocation = createMockLocation({
  id: "beast-shield-location",
  name: "Beast Shield Location",
  cost: 2,
  willpower: 6,
});

describe("Beast - Selfless Protector", () => {
  describe("SHIELD ANOTHER - Whenever one of your other characters would be dealt damage, put that many damage counters on this character instead", () => {
    it("redirects challenge damage from an ally to Beast", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [beastSelflessProtector, { card: allyCharacter, exerted: true }],
        },
        {
          play: [opponentAttacker],
        },
      );

      // Pass turn to player two so they can challenge
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      // Verify cards are set up correctly
      const allyCard = testEngine.asPlayerOne().getCard(allyCharacter);
      expect(allyCard.strength).toBe(3);

      // Opponent challenges the ally
      const challengeResult = testEngine.asPlayerTwo().challenge(opponentAttacker, allyCharacter);
      expect(challengeResult).toBeSuccessfulCommand();

      // Beast should have taken the damage instead of the ally
      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(
        opponentAttacker.strength,
      );
      expect(testEngine.asPlayerOne().getDamage(allyCharacter)).toBe(0);
    });

    it("does NOT redirect damage when Beast itself is challenged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: beastSelflessProtector, exerted: true }, allyCharacter],
        },
        {
          play: [opponentAttacker],
        },
      );

      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      const challengeResult = testEngine
        .asPlayerTwo()
        .challenge(opponentAttacker, beastSelflessProtector);
      expect(challengeResult).toBeSuccessfulCommand();

      // Beast takes its own damage normally (not redirected to itself again)
      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(
        opponentAttacker.strength,
      );
      // Ally should have no damage
      expect(testEngine.asPlayerOne().getDamage(allyCharacter)).toBe(0);
    });

    it("redirects counter-damage from a challenge to Beast when your character attacks", () => {
      const opponentCharacter = createMockCharacter({
        id: "beast-shield-opponent-char",
        name: "Opponent Character",
        cost: 2,
        strength: 2,
        willpower: 6,
      });

      const playerAttacker = createMockCharacter({
        id: "beast-shield-player-attacker",
        name: "Player Attacker",
        cost: 3,
        strength: 4,
        willpower: 3,
      });

      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [beastSelflessProtector, playerAttacker],
        },
        {
          play: [{ card: opponentCharacter, exerted: true }],
        },
      );

      // Player one challenges opponent's character
      const challengeResult = testEngine.asPlayerOne().challenge(playerAttacker, opponentCharacter);
      expect(challengeResult).toBeSuccessfulCommand();

      // Beast absorbs the counter-damage that would have gone to playerAttacker
      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(
        opponentCharacter.strength,
      );
      // The attacker should have no damage (redirected to Beast)
      expect(testEngine.asPlayerOne().getDamage(playerAttacker)).toBe(0);
      // Opponent's character takes normal damage from the attacker
      expect(testEngine.asPlayerTwo().getDamage(opponentCharacter)).toBe(playerAttacker.strength);
    });
  });

  describe("challenge damage redirected to Beast", () => {
    it("is reduced by the challenged ally's Resist before Beast takes it", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, { card: resistAlly, exerted: true }] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, resistAlly),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(
        opponentAttacker.strength - 1,
      );
      expect(testEngine.asPlayerOne().getDamage(resistAlly)).toBe(0);
    });

    // Plan 411: the preview used to show the damage on the challenged ally.
    it("is not on the challenged ally in the preview either", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, { card: allyCharacter, exerted: true }] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      const attacker = testEngine.asPlayerTwo();
      const preview = attacker.previewChallenge(opponentAttacker, allyCharacter);
      expect(attacker.challenge(opponentAttacker, allyCharacter)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(allyCharacter)).toBe(0);
      expect(preview).toMatchObject({
        attackerDamageDealt: 0,
        defenderNextDamage: 0,
        defenderWouldBeBanished: false,
        attackerNextDamage: allyCharacter.strength,
      });
    });

    it("is logged as put on Beast, not as dealt to the ally", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, { card: allyCharacter, exerted: true }] },
        { play: [opponentAttacker] },
      );
      const [beast, ally] = [beastSelflessProtector, allyCharacter].map((card) =>
        testEngine.findCardInstanceId(card, "play", PLAYER_ONE),
      );
      const attacker = testEngine.findCardInstanceId(opponentAttacker, "play", PLAYER_TWO);
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, allyCharacter),
      ).toBeSuccessfulCommand();

      const log = testEngine.asServer().getMoveLogHistory().at(-1);
      const damageLines = log?.public.filter(({ key }) => /damage/i.test(key));
      expect(damageLines).toHaveLength(2);
      expect(damageLines).toContainEqual(
        expect.objectContaining({
          key: "lorcana.outcome.damagePut",
          values: expect.objectContaining({
            sourceId: attacker,
            targetId: beast,
            amount: opponentAttacker.strength,
          }),
        }),
      );
      expect(damageLines).toContainEqual(
        expect.objectContaining({
          key: "lorcana.outcome.effectDamage",
          values: expect.objectContaining({
            sourceId: ally,
            targetId: attacker,
            amount: allyCharacter.strength,
          }),
        }),
      );
    });

    it("of an attacking ally is not on that ally in the preview", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, allyCharacter] },
        { play: [{ card: opponentAttacker, exerted: true }] },
      );
      const attacker = testEngine.asPlayerOne();
      const preview = attacker.previewChallenge(allyCharacter, opponentAttacker);
      expect(attacker.challenge(allyCharacter, opponentAttacker)).toBeSuccessfulCommand();

      expect(attacker.getDamage(beastSelflessProtector)).toBe(opponentAttacker.strength);
      expect(preview).toMatchObject({
        defenderDamageDealt: 0,
        attackerNextDamage: 0,
        attackerWouldBeBanished: false,
        defenderNextDamage: allyCharacter.strength,
      });
    });

    it("is not reduced by Beast's own Resist (damage counters are put, CR 8.8.3)", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [resistantBeast, { card: allyCharacter, exerted: true }] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, allyCharacter),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(resistantBeast)).toBe(opponentAttacker.strength);
      expect(testEngine.asPlayerOne().getDamage(allyCharacter)).toBe(0);
    });

    it("leaves Beast's own Resist in place when Beast itself is challenged", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: resistantBeast, exerted: true }, resistAlly] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, resistantBeast),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(resistantBeast)).toBe(
        opponentAttacker.strength - 1,
      );
      expect(testEngine.asPlayerTwo().getDamage(opponentAttacker)).toBe(resistantBeast.strength);
    });
  });

  // CR 6.5.3 / 1.9.1.2: only the original target "would be dealt damage". Its restriction stops
  // the event (nothing to replace); Beast only gets damage counters put on it, which aren't
  // dealt damage, so Beast's own "can't be dealt damage" doesn't stop them.
  describe("can't be dealt damage with a redirect", () => {
    it("challenge: Beast that can't be dealt damage still gets the counters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [protectedBeast, { card: allyCharacter, exerted: true }] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, allyCharacter),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(protectedBeast)).toBe(opponentAttacker.strength);
      expect(testEngine.asPlayerOne().getDamage(allyCharacter)).toBe(0);
    });

    it("challenge: an ally that can't be dealt damage puts nothing on Beast", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, { card: protectedAlly, exerted: true }] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();

      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, protectedAlly),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(0);
      expect(testEngine.asPlayerOne().getDamage(protectedAlly)).toBe(0);
    });

    it("effect: Beast that can't be dealt damage still gets the counters", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [fireTheCannons],
          inkwell: fireTheCannons.cost,
          play: [protectedBeast, allyCharacter],
        },
        {},
      );

      expect(
        testEngine.asPlayerOne().playCard(fireTheCannons, { targets: [allyCharacter] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(protectedBeast)).toBe(2);
      expect(testEngine.asPlayerOne().getDamage(allyCharacter)).toBe(0);
    });

    it("effect: Beast that can't be dealt damage takes no damage when chosen itself", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [fireTheCannons],
          inkwell: fireTheCannons.cost,
          play: [protectedBeast, allyCharacter],
        },
        {},
      );

      expect(
        testEngine.asPlayerOne().playCard(fireTheCannons, { targets: [protectedBeast] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(protectedBeast)).toBe(0);
    });

    it("effect: an ally that can't be dealt damage puts nothing on Beast", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          hand: [fireTheCannons],
          inkwell: fireTheCannons.cost,
          play: [beastSelflessProtector, protectedAlly],
        },
        {},
      );

      expect(
        testEngine.asPlayerOne().playCard(fireTheCannons, { targets: [protectedAlly] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(0);
      expect(testEngine.asPlayerOne().getDamage(protectedAlly)).toBe(0);
    });
  });

  // Ruling: The Prince's Resist +1 reduces the damage before Beast's replacement puts the counters on Beast.
  it("ruling: Teeth and Ambitions on The Prince puts 1 damage on Beast and 2 on Flounder", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        hand: [teethAndAmbitions],
        inkwell: teethAndAmbitions.cost,
        play: [beastSelflessProtector, thePrinceNeverGivesUp],
      },
      {
        play: [flounderVoiceOfReason],
      },
    );

    expect(
      testEngine.asPlayerOne().playCard(teethAndAmbitions, {
        targets: [thePrinceNeverGivesUp, flounderVoiceOfReason],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(1);
    expect(testEngine.asPlayerOne().getDamage(thePrinceNeverGivesUp)).toBe(0);
    expect(testEngine.asPlayerTwo().getCardZone(flounderVoiceOfReason)).toBe("discard");
  });

  // Plan 416: the card says "one of your other characters".
  describe("damage to his player's location stays there", () => {
    it("in a challenge, as the preview says", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, allyLocation] },
        { play: [opponentAttacker] },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      const preview = testEngine.asPlayerTwo().previewChallenge(opponentAttacker, allyLocation);
      expect(
        testEngine.asPlayerTwo().challenge(opponentAttacker, allyLocation),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(allyLocation)).toBe(opponentAttacker.strength);
      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(0);
      expect(preview).toMatchObject({
        attackerDamageDealt: opponentAttacker.strength,
        defenderNextDamage: opponentAttacker.strength,
      });
    });

    it("from an effect", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [beastSelflessProtector, allyLocation] },
        { hand: [baboom], inkwell: baboom.cost },
      );
      expect(testEngine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      const target = testEngine.findCardInstanceId(allyLocation, "play", PLAYER_ONE);
      expect(
        testEngine.asPlayerTwo().playCard(baboom, { targets: [target] }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getDamage(allyLocation)).toBe(2);
      expect(testEngine.asPlayerOne().getDamage(beastSelflessProtector)).toBe(0);
    });
  });

  // Plan 417: a shield means that Resist or the like lowered the damage.
  it.each([
    ["no shield for damage that only moves to Beast", allyCharacter, false],
    ["a shield when Resist lowered it first", resistAlly, true],
  ])("the preview shows %s", (_name: string, ally: typeof allyCharacter, reduced: boolean) => {
    const defending = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [beastSelflessProtector, { card: ally, exerted: true }] },
      { play: [opponentAttacker] },
    );
    expect(defending.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(defending.asPlayerTwo().previewChallenge(opponentAttacker, ally)).toMatchObject({
      attackerDamageDealt: 0,
      defenderDamageIsReduced: reduced,
    });

    const attacking = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [beastSelflessProtector, ally] },
      { play: [{ card: opponentAttacker, exerted: true }] },
    );
    expect(attacking.asPlayerOne().previewChallenge(ally, opponentAttacker)).toMatchObject({
      defenderDamageDealt: 0,
      attackerDamageIsReduced: reduced,
    });
  });

  // Plan 418: only the two combatants are in a challenge (CR 4.6.2). Beast takes the damage
  // for one of them, so his banish is not "in a challenge" and no combatant gets credit for it.
  describe("banished by damage he took for a character in a challenge", () => {
    const dyingBeast = { card: beastSelflessProtector, damage: 7 };
    /** Gives a character "gain 2 lore when this character banishes another in a challenge". */
    function grantLoreForBanish(
      testEngine: LorcanaMultiplayerTestEngine,
      cardId: string,
    ): LorcanaMultiplayerTestEngine {
      const state = structuredClone(testEngine.asServer().getState()) as Parameters<
        LorcanaMultiplayerTestEngine["loadState"]
      >[0];
      const cardMeta = state.ctx.zones.private.cardMeta as Record<string, Record<string, unknown>>;
      cardMeta[cardId] = {
        ...cardMeta[cardId],
        temporaryAbilities: { "gain-2-lore-on-banish-in-challenge": 99 },
        temporaryAbilityStarts: { "gain-2-lore-on-banish-in-challenge": 1 },
      };
      testEngine.loadState(state);
      return testEngine;
    }

    it("gives the challenging character no credit for the banish", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [{ card: teKHeartless, isDrying: false }],
          hand: [cardAdvantage],
          inkwell: cardAdvantage.cost,
          deck: 5,
        },
        { play: [dyingBeast, { card: toughAlly, exerted: true }] },
      );
      grantLoreForBanish(
        testEngine,
        testEngine.findCardInstanceId(teKHeartless, "play", PLAYER_ONE),
      );
      expect(testEngine.asPlayerOne().challenge(teKHeartless, toughAlly)).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(beastSelflessProtector)).toBe("discard");
      expect(testEngine.asPlayerOne().getLore(PLAYER_ONE)).toBe(0);
      // "If an opposing character was banished in a challenge this turn, draw 2 cards."
      expect(testEngine.asPlayerOne().playCard(cardAdvantage)).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().getZonesCardCount().hand).toBe(0);
    });

    it("gives the challenged character no credit for the banish", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [dyingBeast, { card: toughAlly, isDrying: false }] },
        { play: [{ card: opponentAttacker, exerted: true }] },
      );
      grantLoreForBanish(
        testEngine,
        testEngine.findCardInstanceId(opponentAttacker, "play", PLAYER_TWO),
      );
      expect(
        testEngine.asPlayerOne().challenge(toughAlly, opponentAttacker),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(beastSelflessProtector)).toBe("discard");
      expect(testEngine.asPlayerOne().getLore(PLAYER_TWO)).toBe(0);
    });

    it("does not return him to hand with Forest Duel", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        {
          play: [dyingBeast, { card: toughAlly, isDrying: false }],
          hand: [forestDuel],
          inkwell: forestDuel.cost,
        },
        { play: [{ card: opponentAttacker, exerted: true }] },
      );
      expect(testEngine.asPlayerOne().playCard(forestDuel)).toBeSuccessfulCommand();
      expect(
        testEngine.asPlayerOne().challenge(toughAlly, opponentAttacker),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(beastSelflessProtector)).toBe("discard");
    });

    it("gives credit when Beast himself is challenged and banished", () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [{ card: teKHeartless, isDrying: false }] },
        { play: [{ ...dyingBeast, exerted: true }] },
      );
      grantLoreForBanish(
        testEngine,
        testEngine.findCardInstanceId(teKHeartless, "play", PLAYER_ONE),
      );
      expect(
        testEngine.asPlayerOne().challenge(teKHeartless, beastSelflessProtector),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerTwo().getCardZone(beastSelflessProtector)).toBe("discard");
      expect(testEngine.asPlayerOne().getLore(PLAYER_ONE)).toBe(4);
    });
  });
});
