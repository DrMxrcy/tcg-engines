// Plan 145. "Each opponent" is every other player (CR 1.3.5.2); when several
// players act on one effect, the active player goes first, then the others in
// turn order (CR 6.7.6). In a three-player game every card of the audit's
// each-opponent group must reach both opponents, and a choice an opponent
// makes ("each opponent chooses ...") is asked of each opponent in turn.
//
// Triggered and activated abilities are exercised by playing their printed
// effect as an action, so the test isolates the multiplayer reach of the
// effect from the trigger conditions the per-card tests already cover.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
} from "@tcg/lorcana-engine/testing";
import { amethystChromicon as amethystChromicon_005_066 } from "./005/items/066-amethyst-chromicon";
import { annaEagerAcolyte as annaEagerAcolyte_005_056 } from "./005/characters/056-anna-eager-acolyte";
import { annaDiplomaticQueen as annaDiplomaticQueen_005_085 } from "./005/characters/085-anna-diplomatic-queen";
import { beKingUndisputed as beKingUndisputed_009_133 } from "./009/actions/133-be-king-undisputed";
import { beKingUndisputedEpic as beKingUndisputedEpic_009_216 } from "./009/actions/216-be-king-undisputed-epic";
import { beKingUndisputed as beKingUndisputed_004_129 } from "./004/actions/129-be-king-undisputed";
import { bendToMyWill as bendToMyWill_006_093 } from "./006/actions/093-bend-to-my-will";
import { buckySquirrelSqueakTutor as buckySquirrelSqueakTutor_002_073 } from "./002/characters/073-bucky-squirrel-squeak-tutor";
import { buckySquirrelSqueakTutorP1Promo as buckySquirrelSqueakTutorP1Promo_002_p1 } from "./002/characters/p1-015-bucky-squirrel-squeak-tutor-promo";
import { chernabogCreatureOfTheNight as chernabogCreatureOfTheNight_007_050 } from "./007/characters/050-chernabog-creature-of-the-night";
import { cursedMerfolkUrsulasHandiwork as cursedMerfolkUrsulasHandiwork_009_071 } from "./009/characters/071-cursed-merfolk-ursulas-handiwork";
import { cursedMerfolkUrsulasHandiworkP3Challenge as cursedMerfolkUrsulasHandiworkP3Challenge_009_p3 } from "./009/characters/p3-007-cursed-merfolk-ursulas-handiwork-challenge";
import { cursedMerfolkUrsulasHandiwork as cursedMerfolkUrsulasHandiwork_003_070 } from "./003/characters/070-cursed-merfolk-ursulas-handiwork";
import { daisyDuckSecretAgent as daisyDuckSecretAgent_009_093 } from "./009/characters/093-daisy-duck-secret-agent";
import { daisyDuckSecretAgent as daisyDuckSecretAgent_002_076 } from "./002/characters/076-daisy-duck-secret-agent";
import { daisyDuckDonaldsDate as daisyDuckDonaldsDate_005_016 } from "./005/characters/016-daisy-duck-donalds-date";
import { daisyDuckMusketeerSpy as daisyDuckMusketeerSpy_009_011 } from "./009/characters/011-daisy-duck-musketeer-spy";
import { daisyDuckMusketeerSpy as daisyDuckMusketeerSpy_004_007 } from "./004/characters/007-daisy-duck-musketeer-spy";
import { demonaScourgeOfTheWyvernClanEnchanted as demonaScourgeOfTheWyvernClanEnchanted_010_227 } from "./010/characters/227-demona-scourge-of-the-wyvern-clan-enchanted";
import { demonaScourgeOfTheWyvernClan as demonaScourgeOfTheWyvernClan_010_055 } from "./010/characters/055-demona-scourge-of-the-wyvern-clan";
import { diabloMaleficentsSpy as diabloMaleficentsSpy_004_071 } from "./004/characters/071-diablo-maleficents-spy";
import { dinkyHasTheBrains as dinkyHasTheBrains_011_078 } from "./011/characters/078-dinky-has-the-brains";
import { donaldDuckPerfectGentleman as donaldDuckPerfectGentleman_009_085 } from "./009/characters/085-donald-duck-perfect-gentleman";
import { donaldDuckPerfectGentleman as donaldDuckPerfectGentleman_002_077 } from "./002/characters/077-donald-duck-perfect-gentleman";
import { donaldDuckDistractedTravelerEpic as donaldDuckDistractedTravelerEpic_012_212 } from "./012/characters/212-donald-duck-distracted-traveler-epic";
import { donaldDuckDistractedTraveler as donaldDuckDistractedTraveler_012_084 } from "./012/characters/084-donald-duck-distracted-traveler";
import { fallingDownTheRabbitHole as fallingDownTheRabbitHole_002_162 } from "./002/actions/162-falling-down-the-rabbit-hole";
import { goofyGhostOfJacobMarley as goofyGhostOfJacobMarley_011_083 } from "./011/characters/083-goofy-ghost-of-jacob-marley";
import { guntherInteriorDesigner as guntherInteriorDesigner_004_072 } from "./004/characters/072-gunther-interior-designer";
import { gwythaintSavageHunter as gwythaintSavageHunter_010_037 } from "./010/characters/037-gwythaint-savage-hunter";
import { honeyLemonChemicalGeniusP2Challenge as honeyLemonChemicalGeniusP2Challenge_006_p2 } from "./006/characters/p2-011-honey-lemon-chemical-genius-challenge";
import { honeyLemonChemicalGenius as honeyLemonChemicalGenius_006_074 } from "./006/characters/074-honey-lemon-chemical-genius";
import { hypnotize as hypnotize_002_098 } from "./002/actions/098-hypnotize";
import { jasmineDesertWarriorEnchanted as jasmineDesertWarriorEnchanted_004_212 } from "./004/characters/212-jasmine-desert-warrior-enchanted";
import { jasmineDesertWarrior as jasmineDesertWarrior_004_078 } from "./004/characters/078-jasmine-desert-warrior";
import { keepTheAncientWays as keepTheAncientWays_011_196 } from "./011/actions/196-keep-the-ancient-ways";
import { kidaCrystalScionEnchanted as kidaCrystalScionEnchanted_012_236 } from "./012/characters/236-kida-crystal-scion-enchanted";
import { kidaCrystalScion as kidaCrystalScion_012_160 } from "./012/characters/160-kida-crystal-scion";
import { kuzcoImpulsiveLlama as kuzcoImpulsiveLlama_008_067 } from "./008/characters/067-kuzco-impulsive-llama";
import { kuzcoImpulsiveLlamaEnchanted as kuzcoImpulsiveLlamaEnchanted_008_210 } from "./008/characters/210-kuzco-impulsive-llama-enchanted";
import { kuzcoPanickedLlama as kuzcoPanickedLlama_007_071 } from "./007/characters/071-kuzco-panicked-llama";
import { ladyTremaineBitterlyJealous as ladyTremaineBitterlyJealous_007_115 } from "./007/characters/115-lady-tremaine-bitterly-jealous";
import { letsGetDangerous as letsGetDangerous_011_198 } from "./011/actions/198-lets-get-dangerous";
import { letsGetDangerousEnchanted as letsGetDangerousEnchanted_011_240 } from "./011/actions/240-lets-get-dangerous-enchanted";
import { luciferCunningCat as luciferCunningCat_002_085 } from "./002/characters/085-lucifer-cunning-cat";
import { marshmallowCrankyClimber as marshmallowCrankyClimber_011_053 } from "./011/characters/053-marshmallow-cranky-climber";
import { megaraSecretKeeper as megaraSecretKeeper_010_086 } from "./010/characters/086-megara-secret-keeper";
import { megaraSecretKeeperEpic as megaraSecretKeeperEpic_010_213 } from "./010/characters/213-megara-secret-keeper-epic";
import { mickeyMouseSnowboardAce as mickeyMouseSnowboardAce_011_091 } from "./011/characters/091-mickey-mouse-snowboard-ace";
import { mikeWazowskiHeroicClimberEnchanted as mikeWazowskiHeroicClimberEnchanted_013_226 } from "./013/characters/226-mike-wazowski-heroic-climber-enchanted";
import { mikeWazowskiHeroicClimber as mikeWazowskiHeroicClimber_013_018 } from "./013/characters/018-mike-wazowski-heroic-climber";
import { nothingToHide as nothingToHide_002_165 } from "./002/actions/165-nothing-to-hide";
import { perilousMazeWateryLabyrinth as perilousMazeWateryLabyrinth_006_101 } from "./006/locations/101-perilous-maze-watery-labyrinth";
import { peteGamesReferee as peteGamesReferee_005_195 } from "./005/characters/195-pete-games-referee";
import { pullTheLeverP2Challenge as pullTheLeverP2Challenge_008_p2 } from "./008/actions/p2-031-pull-the-lever-challenge";
import { pullTheLever as pullTheLever_008_080 } from "./008/actions/080-pull-the-lever";
import { pumbaaWinterWarthog as pumbaaWinterWarthog_011_004 } from "./011/characters/004-pumbaa-winter-warthog";
import { signTheScroll as signTheScroll_004_030 } from "./004/actions/030-sign-the-scroll";
import { snowballFight as snowballFight_011_095 } from "./011/actions/095-snowball-fight";
import { stitchExperiment626Enchanted as stitchExperiment626Enchanted_008_220 } from "./008/characters/220-stitch-experiment-626-enchanted";
import { stitchExperiment626 as stitchExperiment626_008_166 } from "./008/characters/166-stitch-experiment-626";
import { suddenChill as suddenChill_009_095 } from "./009/actions/095-sudden-chill";
import { suddenChill as suddenChill_001_098 } from "./001/actions/098-sudden-chill";
import { swoopingStrike as swoopingStrike_010_063 } from "./010/actions/063-swooping-strike";
import { theFatesOnlyOneEye as theFatesOnlyOneEye_004_089 } from "./004/characters/089-the-fates-only-one-eye";
import { theReturnOfHercules as theReturnOfHercules_007_118 } from "./007/actions/118-the-return-of-hercules";
import { theReturnOfHerculesEnchanted as theReturnOfHerculesEnchanted_007_215 } from "./007/actions/215-the-return-of-hercules-enchanted";
import { toulouseRoughAndTumble as toulouseRoughAndTumble_014_182 } from "./014/characters/182-toulouse-rough-and-tumble";
import { tritonsDecree as tritonsDecree_004_199 } from "./004/actions/199-tritons-decree";
import { trustInMe as trustInMe_010_095 } from "./010/actions/095-trust-in-me";
import { unfortunateSituation as unfortunateSituation_006_199 } from "./006/actions/199-unfortunate-situation";
import { ursulasPlan as ursulasPlan_004_063 } from "./004/actions/063-ursulas-plan";
import { ursulasTrickery as ursulasTrickery_004_096 } from "./004/actions/096-ursulas-trickery";
import { youHaveForgottenMe as youHaveForgottenMe_001_031 } from "./001/actions/031-you-have-forgotten-me";

const P1 = PLAYER_ONE;
const P2 = PLAYER_TWO;
const P3 = "player_three";
const PLAYERS = [P1, P2, P3] as const;

type Engine = ReturnType<typeof LorcanaMultiplayerTestEngine.createWithFixture>;
type Fixture = Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0];
type Client = ReturnType<Engine["asLorcanaPlayer"]>;
type Pending = ReturnType<Client["getPendingEffects"]>[number];
type Selection = NonNullable<Pending["selectionContext"]>;
type Answer = NonNullable<Parameters<Client["resolveNextPending"]>[0]>;
type CardLike = { id: string; name: string; abilities?: readonly unknown[] };
type EffectNode = Record<string, unknown>;
type Prompt = { playerId: string; selection: Selection };

const filler = createMockCharacter({ id: "eo3p-filler", name: "Filler", cost: 1 });
const sturdy = createMockCharacter({
  id: "eo3p-sturdy",
  name: "Sturdy",
  cost: 1,
  strength: 1,
  willpower: 9,
});

function threePlayers(p1: Fixture, p2: Fixture, p3: Fixture): Engine {
  return LorcanaMultiplayerTestEngine.createWithFixture(p1, p2, {
    additionalPlayers: { [P3]: p3 },
  });
}

function findEffect(card: CardLike, pick: (node: EffectNode) => boolean): EffectNode {
  const queue: unknown[] = [...(card.abilities ?? [])];
  while (queue.length > 0) {
    const value = queue.shift();
    if (Array.isArray(value)) {
      queue.push(...value);
    } else if (value && typeof value === "object") {
      const node = value as EffectNode;
      if (pick(node)) return node;
      queue.push(...Object.values(node));
    }
  }
  throw new Error(`${card.name}: no matching effect`);
}

function asAction(card: CardLike, effect: EffectNode) {
  return createMockAction({
    id: `${card.id}-eo3p`,
    name: `${card.name} (3p)`,
    cost: 0,
    abilities: [{ type: "action", effect }],
  } as unknown as Parameters<typeof createMockAction>[0]);
}

function defaultAnswer(selection: Selection): Answer {
  switch (selection.kind) {
    case "target-selection":
    case "discard-choice": {
      const count = Math.min(Math.max(selection.minSelections, 1), selection.maxSelections);
      const pool =
        selection.cardCandidateIds.length > 0
          ? selection.cardCandidateIds
          : selection.playerCandidateIds;
      return { targets: pool.slice(0, count) };
    }
    case "optional-selection":
      return { resolveOptional: true };
    case "choice-selection":
      return { choiceIndex: selection.options.find((option) => option.legal)?.index ?? 0 };
    case "scry-selection":
      return { destinations: [] };
    default:
      return {};
  }
}

/** Answers every prompt (and drains bags) until nothing waits; returns the prompts in order. */
function drain(
  g: Engine,
  answer: (prompt: Prompt) => Answer = (prompt) => defaultAnswer(prompt.selection),
): Prompt[] {
  const prompts: Prompt[] = [];
  for (let step = 0; step < 40; step++) {
    let acted = false;
    for (const playerId of PLAYERS) {
      const pending = g
        .asLorcanaPlayer(playerId)
        .getPendingEffects()
        .find((entry) => entry.selectionContext?.chooserId === playerId);
      if (pending?.selectionContext) {
        const prompt = { playerId, selection: pending.selectionContext };
        prompts.push(prompt);
        expect(
          g.asLorcanaPlayer(playerId).resolveNextPending(answer(prompt)),
        ).toBeSuccessfulCommand();
        acted = true;
        break;
      }
    }
    if (acted) continue;
    for (const playerId of PLAYERS) {
      const bag = g
        .asLorcanaPlayer(playerId)
        .getBagEffects()
        .find((entry) => entry.controllerId === playerId);
      if (bag) {
        expect(g.asLorcanaPlayer(playerId).resolveBag(bag.id)).toBeSuccessfulCommand();
        acted = true;
        break;
      }
    }
    if (!acted) return prompts;
  }
  throw new Error("prompts did not settle");
}

const zone = (g: Engine, name: string, playerId: string) =>
  g.getCardInstanceIdsInZone(name, playerId);

describe("each opponent discards: every opponent, active player first", () => {
  const cases: [CardLike, number | "all"][] = [
    [bendToMyWill_006_093, "all"],
    [buckySquirrelSqueakTutor_002_073, 1],
    [buckySquirrelSqueakTutorP1Promo_002_p1, 1],
    [cursedMerfolkUrsulasHandiwork_009_071, 1],
    [cursedMerfolkUrsulasHandiworkP3Challenge_009_p3, 1],
    [cursedMerfolkUrsulasHandiwork_003_070, 1],
    [daisyDuckSecretAgent_009_093, 1],
    [daisyDuckSecretAgent_002_076, 1],
    [daisyDuckMusketeerSpy_009_011, 1],
    [daisyDuckMusketeerSpy_004_007, 1],
    [donaldDuckDistractedTravelerEpic_012_212, 1],
    [donaldDuckDistractedTraveler_012_084, 1],
    [honeyLemonChemicalGeniusP2Challenge_006_p2, 1],
    [honeyLemonChemicalGenius_006_074, 1],
    [hypnotize_002_098, 1],
    [jasmineDesertWarriorEnchanted_004_212, 1],
    [jasmineDesertWarrior_004_078, 1],
    [ladyTremaineBitterlyJealous_007_115, 1],
    [megaraSecretKeeper_010_086, 1],
    [megaraSecretKeeperEpic_010_213, 1],
    [mickeyMouseSnowboardAce_011_091, 1],
    [perilousMazeWateryLabyrinth_006_101, 1],
    [pullTheLeverP2Challenge_008_p2, 1],
    [pullTheLever_008_080, 1],
    [pumbaaWinterWarthog_011_004, 1],
    [snowballFight_011_095, 1],
    [suddenChill_009_095, 1],
    [suddenChill_001_098, 1],
    [trustInMe_010_095, 2],
    [youHaveForgottenMe_001_031, 2],
    [annaDiplomaticQueen_005_085, 1],
    [kuzcoPanickedLlama_007_071, 1],
    [goofyGhostOfJacobMarley_011_083, 1],
  ];
  for (const [card, amount] of cases) {
    it(`${card.name} - ${(card as { version?: string }).version ?? card.id}: both opponents discard`, () => {
      const effect = findEffect(
        card,
        (node) => node.type === "discard" && node.target === "EACH_OPPONENT",
      );
      const lifted = typeof effect.amount === "object" ? { ...effect, amount: 1 } : effect;
      const action = asAction(card, lifted);
      const g = threePlayers(
        { hand: [action, filler], deck: 6 },
        { hand: [filler, filler, filler], deck: 6 },
        { hand: [filler, filler, filler], deck: 6 },
      );
      const twoHand = zone(g, "hand", P2);
      const threeHand = zone(g, "hand", P3);
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g).filter((prompt) => prompt.selection.kind === "discard-choice");
      const left = amount === "all" ? 0 : 3 - amount;
      expect(zone(g, "hand", P2)).toHaveLength(left);
      expect(zone(g, "hand", P3)).toHaveLength(left);
      expect(zone(g, "hand", P1)).toHaveLength(1);
      if (prompts.length > 0) {
        expect(prompts.map((prompt) => prompt.playerId)).toEqual([P2, P3]);
        const [first, second] = prompts;
        if (
          first?.selection.kind !== "discard-choice" ||
          second?.selection.kind !== "discard-choice"
        )
          throw new Error("expected discard choices");
        expect(first.selection.cardCandidateIds.every((id) => twoHand.includes(id))).toBe(true);
        expect(second.selection.cardCandidateIds.every((id) => threeHand.includes(id))).toBe(true);
      }
    });
  }
});

describe("each opponent chooses one of their own cards: asked of each opponent in turn", () => {
  const cases: [CardLike, string][] = [
    [annaEagerAcolyte_005_056, "exert"],
    [gwythaintSavageHunter_010_037, "exert"],
    [swoopingStrike_010_063, "exert"],
    [beKingUndisputed_009_133, "banish"],
    [beKingUndisputedEpic_009_216, "banish"],
    [beKingUndisputed_004_129, "banish"],
    [dinkyHasTheBrains_011_078, "damage-1"],
    [tritonsDecree_004_199, "damage-2"],
    [unfortunateSituation_006_199, "damage-4"],
    [guntherInteriorDesigner_004_072, "hand"],
    [chernabogCreatureOfTheNight_007_050, "exert-restricted"],
    [ursulasPlan_004_063, "exert-cant-ready"],
  ];
  for (const [card, outcome] of cases) {
    it(`${card.name}: each opponent picks one of their own characters`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "for-each-opponent"),
      );
      const g = threePlayers(
        { hand: [action], play: [{ card: sturdy, isDrying: false }], deck: 6 },
        {
          play: [
            { card: sturdy, isDrying: false },
            { card: sturdy, isDrying: false },
          ],
          deck: 6,
        },
        {
          play: [
            { card: sturdy, isDrying: false },
            { card: sturdy, isDrying: false },
          ],
          deck: 6,
        },
      );
      const ownPlay = zone(g, "play", P1);
      const twoPlay = zone(g, "play", P2);
      const threePlay = zone(g, "play", P3);
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g).filter((prompt) => prompt.selection.kind === "target-selection");
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P2, P3]);
      const picked: (typeof twoPlay)[number][] = [];
      for (const [prompt, own] of [
        [prompts[0], twoPlay],
        [prompts[1], threePlay],
      ] as const) {
        if (prompt?.selection.kind !== "target-selection")
          throw new Error("expected a target prompt");
        expect(prompt.selection.cardCandidateIds.length).toBeGreaterThan(0);
        expect(prompt.selection.cardCandidateIds.every((id) => own.includes(id))).toBe(true);
        picked.push(prompt.selection.cardCandidateIds[0]!);
      }
      const [two, three] = [picked[0]!, picked[1]!];
      switch (outcome) {
        case "exert-restricted": {
          // Each chosen character carries its own "can't ready" restriction. (When it
          // starts is a turn-window question outside this plan: "their next turn" is
          // still counted as the next turn of the game.)
          const meta = g.getServerState().ctx.zones.private.cardMeta as Record<
            string,
            { temporaryRestrictions?: Record<string, number> } | undefined
          >;
          expect(meta[two]?.temporaryRestrictions?.["cant-ready"]).toBeDefined();
          expect(meta[three]?.temporaryRestrictions?.["cant-ready"]).toBeDefined();
          expect(g.isExertedByInstance(two as never)).toBe(true);
          expect(g.isExertedByInstance(three as never)).toBe(true);
          break;
        }
        case "exert":
        case "exert-cant-ready":
          expect(g.isExertedByInstance(two as never)).toBe(true);
          expect(g.isExertedByInstance(three as never)).toBe(true);
          if (outcome === "exert-cant-ready") {
            // Neither chosen character readies at the start of its owner's next turn.
            expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
            expect(g.isExertedByInstance(two as never)).toBe(true);
            expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
            expect(g.isExertedByInstance(three as never)).toBe(true);
            return;
          }
          break;
        case "banish":
          expect(zone(g, "discard", P2)).toContain(two);
          expect(zone(g, "discard", P3)).toContain(three);
          break;
        case "hand":
          expect(zone(g, "hand", P2)).toContain(two);
          expect(zone(g, "hand", P3)).toContain(three);
          break;
        default: {
          const amount = Number(outcome.split("-")[1]);
          expect(g.getCardByInstance(two as never).damage).toBe(amount);
          expect(g.getCardByInstance(three as never).damage).toBe(amount);
        }
      }
      // The controller's own character is never offered or touched.
      expect(zone(g, "play", P1)).toEqual(ownPlay);
      expect(g.isExertedByInstance(ownPlay[0] as never)).toBe(false);
    });
  }
});

describe("each player / each opponent with their own decision", () => {
  for (const card of [amethystChromicon_005_066]) {
    it(`${card.name}: each player may draw, controller first then each opponent`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "sequence"),
      );
      const g = threePlayers({ hand: [action], deck: 6 }, { deck: 6 }, { deck: 6 });
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g).filter((prompt) => prompt.selection.kind === "optional-selection");
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P1, P2, P3]);
      for (const playerId of PLAYERS) expect(zone(g, "hand", playerId)).toHaveLength(1);
    });
  }

  for (const card of [donaldDuckPerfectGentleman_009_085, donaldDuckPerfectGentleman_002_077]) {
    it(`${card.name}: each opponent may draw`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "for-each-opponent"),
      );
      const g = threePlayers({ hand: [action], deck: 6 }, { deck: 6 }, { deck: 6 });
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g, (prompt) =>
        prompt.selection.kind === "optional-selection"
          ? { resolveOptional: prompt.playerId === P3 }
          : defaultAnswer(prompt.selection),
      );
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P2, P3]);
      expect(zone(g, "hand", P2)).toHaveLength(0);
      expect(zone(g, "hand", P3)).toHaveLength(1);
    });
  }

  for (const card of [theReturnOfHercules_007_118, theReturnOfHerculesEnchanted_007_215]) {
    it(`${card.name}: each player may play a character from their hand for free`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "sequence"),
      );
      const g = threePlayers(
        { hand: [action, filler], deck: 6 },
        { hand: [filler], deck: 6 },
        { hand: [filler], deck: 6 },
      );
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g).filter((prompt) => prompt.selection.kind === "optional-selection");
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P1, P2, P3]);
      for (const playerId of PLAYERS) {
        expect(zone(g, "play", playerId)).toHaveLength(1);
        expect(zone(g, "hand", playerId)).toHaveLength(0);
      }
    });
  }

  for (const card of [kidaCrystalScionEnchanted_012_236, kidaCrystalScion_012_160]) {
    it(`${card.name}: each opponent may ink cards from their own discard`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "for-each-opponent"),
      );
      const g = threePlayers(
        { hand: [action], discard: [filler], deck: 6 },
        { discard: [filler, filler], deck: 6 },
        { discard: [filler, filler], deck: 6 },
      );
      const twoDiscard = zone(g, "discard", P2);
      const threeDiscard = zone(g, "discard", P3);
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g, (prompt) =>
        prompt.selection.kind === "target-selection"
          ? { targets: prompt.selection.cardCandidateIds }
          : defaultAnswer(prompt.selection),
      ).filter((prompt) => prompt.selection.kind === "target-selection");
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P2, P3]);
      const [first, second] = prompts;
      if (
        first?.selection.kind !== "target-selection" ||
        second?.selection.kind !== "target-selection"
      )
        throw new Error("expected target prompts");
      expect([...first.selection.cardCandidateIds].sort()).toEqual([...twoDiscard].sort());
      expect([...second.selection.cardCandidateIds].sort()).toEqual([...threeDiscard].sort());
      expect(zone(g, "inkwell", P2)).toHaveLength(2);
      expect(zone(g, "inkwell", P3)).toHaveLength(2);
      expect(zone(g, "inkwell", P1)).toHaveLength(0);
    });
  }

  for (const card of [
    letsGetDangerous_011_198,
    letsGetDangerousEnchanted_011_240,
    mikeWazowskiHeroicClimberEnchanted_013_226,
    mikeWazowskiHeroicClimber_013_018,
  ]) {
    it(`${card.name}: each player reveals and decides for their own top card`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "sequence"),
      );
      const g = threePlayers(
        { hand: [action], deck: [filler, filler, filler] },
        { deck: [filler, filler, filler] },
        { deck: [filler, filler, filler] },
      );
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g).filter((prompt) => prompt.selection.kind === "scry-selection");
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P1, P2, P3]);
      for (const [prompt, playerId] of prompts.map(
        (prompt, index) => [prompt, PLAYERS[index]!] as const,
      )) {
        if (prompt.selection.kind !== "scry-selection") throw new Error("expected scry");
        const deck = zone(g, "deck", playerId);
        expect(prompt.selection.revealedCardIds.every((id) => deck.includes(id))).toBe(true);
      }
    });
  }

  it("Daisy Duck - Donald's Date: each opponent reveals and decides for their own top card", () => {
    const card = daisyDuckDonaldsDate_005_016;
    const action = asAction(
      card,
      findEffect(card, (node) => node.type === "for-each-opponent"),
    );
    const g = threePlayers(
      { hand: [action], deck: 3 },
      { deck: [filler, filler] },
      { deck: [filler, filler] },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const prompts = drain(g, (prompt) =>
      prompt.selection.kind === "scry-selection"
        ? { destinations: [{ zone: "hand", cards: prompt.selection.revealedCardIds }] }
        : defaultAnswer(prompt.selection),
    ).filter((prompt) => prompt.selection.kind === "scry-selection");
    expect(prompts.map((prompt) => prompt.playerId)).toEqual([P2, P3]);
    expect(zone(g, "hand", P2)).toHaveLength(1);
    expect(zone(g, "hand", P3)).toHaveLength(1);
  });

  it("The Fates - Only One Eye: the controller looks at the top card of each opponent's deck", () => {
    const card = theFatesOnlyOneEye_004_089;
    const action = asAction(
      card,
      findEffect(card, (node) => node.type === "for-each-opponent"),
    );
    const g = threePlayers({ hand: [action], deck: 3 }, { deck: 3 }, { deck: 3 });
    const twoTop = zone(g, "deck", P2);
    const threeTop = zone(g, "deck", P3);
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const prompts = drain(g).filter((prompt) => prompt.selection.kind === "scry-selection");
    expect(prompts.map((prompt) => prompt.playerId)).toEqual([P1, P1]);
    const [first, second] = prompts;
    if (first?.selection.kind !== "scry-selection" || second?.selection.kind !== "scry-selection")
      throw new Error("expected scry prompts");
    expect(first.selection.revealedCardIds.every((id) => twoTop.includes(id))).toBe(true);
    expect(second.selection.revealedCardIds.every((id) => threeTop.includes(id))).toBe(true);
  });

  for (const card of [
    demonaScourgeOfTheWyvernClanEnchanted_010_227,
    demonaScourgeOfTheWyvernClan_010_055,
  ]) {
    it(`${card.name}: each player with fewer than 3 cards draws up to 3`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "sequence"),
      );
      const g = threePlayers({ hand: [action], deck: 6 }, { hand: [filler], deck: 6 }, { deck: 6 });
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      drain(g);
      for (const playerId of PLAYERS) expect(zone(g, "hand", playerId)).toHaveLength(3);
    });
  }

  for (const card of [stitchExperiment626Enchanted_008_220, stitchExperiment626_008_166]) {
    it(`${card.name}: each opponent inks their top card`, () => {
      const action = asAction(
        card,
        findEffect(
          card,
          (node) => node.type === "put-into-inkwell" && node.target === "EACH_OPPONENT",
        ),
      );
      const g = threePlayers({ hand: [action], deck: 3 }, { deck: 3 }, { deck: 3 });
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      drain(g);
      expect(zone(g, "inkwell", P1)).toHaveLength(0);
      expect(zone(g, "inkwell", P2)).toHaveLength(1);
      expect(zone(g, "inkwell", P3)).toHaveLength(1);
    });
  }

  it("Kuzco - Panicked Llama: each player draws a card", () => {
    const card = kuzcoPanickedLlama_007_071;
    const action = asAction(
      card,
      findEffect(card, (node) => node.type === "choice"),
    );
    const g = threePlayers({ hand: [action], deck: 3 }, { deck: 3 }, { deck: 3 });
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    drain(g, (prompt) =>
      prompt.selection.kind === "choice-selection"
        ? { choiceIndex: 0 }
        : defaultAnswer(prompt.selection),
    );
    for (const playerId of PLAYERS) expect(zone(g, "hand", playerId)).toHaveLength(1);
  });

  it("Lucifer - Cunning Cat: each opponent chooses their own mode and discards", () => {
    const card = luciferCunningCat_002_085;
    const action = asAction(
      card,
      findEffect(card, (node) => node.type === "for-each-opponent"),
    );
    const g = threePlayers(
      { hand: [action], deck: 3 },
      { hand: [filler, filler, filler], deck: 3 },
      { hand: [filler, filler, filler], deck: 3 },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const prompts = drain(g, (prompt) =>
      prompt.selection.kind === "discard-choice"
        ? { targets: prompt.selection.cardCandidateIds.slice(0, 2) }
        : prompt.selection.kind === "choice-selection"
          ? { choiceIndex: 0 }
          : defaultAnswer(prompt.selection),
    );
    expect(prompts.map((prompt) => `${prompt.playerId}:${prompt.selection.kind}`)).toEqual([
      `${P2}:choice-selection`,
      `${P2}:discard-choice`,
      `${P3}:choice-selection`,
      `${P3}:discard-choice`,
    ]);
    expect(zone(g, "hand", P2)).toHaveLength(1);
    expect(zone(g, "hand", P3)).toHaveLength(1);
  });

  for (const [card, reward] of [
    [signTheScroll_004_030, "lore"],
    [ursulasTrickery_004_096, "draw"],
  ] as const) {
    it(`${card.name}: each opponent decides; the controller is rewarded once per opponent who doesn't`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "for-each-opponent"),
      );
      const g = threePlayers(
        { hand: [action], deck: 6 },
        { hand: [filler], deck: 6 },
        { hand: [filler], deck: 6 },
      );
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      // Player two discards, player three declines.
      const prompts = drain(g, (prompt) =>
        prompt.selection.kind === "optional-selection"
          ? { resolveOptional: prompt.playerId === P2 }
          : defaultAnswer(prompt.selection),
      ).filter((prompt) => prompt.selection.kind === "optional-selection");
      expect(prompts.map((prompt) => prompt.playerId)).toEqual([P2, P3]);
      expect(zone(g, "hand", P2)).toHaveLength(0);
      expect(zone(g, "hand", P3)).toHaveLength(1);
      if (reward === "lore") {
        expect(g.getLore(P1)).toBe(2);
      } else {
        expect(zone(g, "hand", P1)).toHaveLength(1);
      }
    });
  }

  for (const card of [kuzcoImpulsiveLlama_008_067, kuzcoImpulsiveLlamaEnchanted_008_210]) {
    it(`${card.name}: each opponent bottoms one of their characters, then each may draw`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "sequence"),
      );
      const g = threePlayers(
        { hand: [action], play: [sturdy], deck: 3 },
        { play: [sturdy], deck: 3 },
        { play: [sturdy], deck: 3 },
      );
      const twoChar = zone(g, "play", P2)[0]!;
      const threeChar = zone(g, "play", P3)[0]!;
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      const prompts = drain(g);
      expect(prompts.map((prompt) => `${prompt.playerId}:${prompt.selection.kind}`)).toEqual([
        `${P2}:target-selection`,
        `${P3}:target-selection`,
        `${P2}:optional-selection`,
        `${P3}:optional-selection`,
      ]);
      expect(zone(g, "deck", P2)).toContain(twoChar);
      expect(zone(g, "deck", P3)).toContain(threeChar);
      expect(zone(g, "play", P1)).toHaveLength(1);
      expect(zone(g, "hand", P2)).toHaveLength(1);
      expect(zone(g, "hand", P3)).toHaveLength(1);
    });
  }

  it("Falling Down the Rabbit Hole: each player inks one of their own characters", () => {
    const card = fallingDownTheRabbitHole_002_162;
    const action = asAction(
      card,
      findEffect(card, (node) => node.type === "sequence"),
    );
    const g = threePlayers(
      { hand: [action], play: [sturdy], deck: 3 },
      { play: [sturdy], deck: 3 },
      { play: [sturdy], deck: 3 },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const prompts = drain(g).filter((prompt) => prompt.selection.kind === "target-selection");
    expect(prompts.map((prompt) => prompt.playerId)).toEqual([P1, P2, P3]);
    for (const playerId of PLAYERS) {
      expect(zone(g, "play", playerId)).toHaveLength(0);
      expect(zone(g, "inkwell", playerId)).toHaveLength(1);
    }
  });

  for (const card of [diabloMaleficentsSpy_004_071, nothingToHide_002_165] as CardLike[]) {
    it(`${card.name}: every opponent's hand is revealed`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "reveal-hand"),
      );
      const g = threePlayers(
        { hand: [action], deck: 3 },
        { hand: [filler, filler], deck: 3 },
        { hand: [filler, filler], deck: 3 },
      );
      const opponentHands = [...zone(g, "hand", P2), ...zone(g, "hand", P3)];
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      drain(g);
      for (const cardId of opponentHands) expect(g.isCardVisible(cardId as never, P1)).toBe(true);
    });
  }

  for (const card of [
    keepTheAncientWays_011_196,
    marshmallowCrankyClimber_011_053,
    peteGamesReferee_005_195,
    toulouseRoughAndTumble_014_182,
  ]) {
    it(`${card.name}: the restriction applies to every opponent`, () => {
      const action = asAction(
        card,
        findEffect(card, (node) => node.type === "restriction" && node.target === "OPPONENTS"),
      );
      const g = threePlayers({ hand: [action], deck: 3 }, { deck: 3 }, { deck: 3 });
      expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
      drain(g);
      const restricted = JSON.stringify(g.getServerState().G.temporaryPlayerRestrictions ?? {});
      expect(restricted).toContain(P2);
      expect(restricted).toContain(P3);
      expect(restricted).not.toContain(P1);
    });
  }
});

describe("a queued opponent who leaves the game is skipped (CR 9.2.3)", () => {
  it("player three concedes while player two chooses: player four is asked next", () => {
    const P4 = "player_four";
    // "Each opponent may draw a card": an optional prompt would still reach a
    // removed player, so the loop itself has to skip them.
    const card = donaldDuckPerfectGentleman_009_085;
    const action = asAction(
      card,
      findEffect(card, (node) => node.type === "for-each-opponent"),
    );
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [action], deck: 6 },
      { play: [sturdy], deck: 6 },
      {
        additionalPlayers: {
          [P3]: { play: [sturdy], deck: 6 },
          [P4]: { play: [sturdy], deck: 6 },
        },
      },
    );
    expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
    const first = g.asPlayerTwo().getPendingEffects()[0]?.selectionContext;
    expect(first?.chooserId).toBe(P2);
    expect(g.asLorcanaPlayer(P3).concede(P3 as never)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().resolveNextPending(defaultAnswer(first!))).toBeSuccessfulCommand();
    const prompts: string[] = [];
    for (let step = 0; step < 5; step++) {
      const next = [P1, P2, P3, P4].find((playerId) =>
        g
          .asLorcanaPlayer(playerId)
          .getPendingEffects()
          .some((entry) => entry.selectionContext?.chooserId === playerId),
      );
      if (!next) break;
      prompts.push(next);
      const pending = g
        .asLorcanaPlayer(next)
        .getPendingEffects()
        .find((entry) => entry.selectionContext?.chooserId === next)!;
      expect(
        g.asLorcanaPlayer(next).resolveNextPending(defaultAnswer(pending.selectionContext!)),
      ).toBeSuccessfulCommand();
    }
    expect(prompts).toEqual([P4]);
    expect(zone(g, "hand", P2)).toHaveLength(1);
    expect(zone(g, "hand", P4)).toHaveLength(1);
  });
});
