import { describe, expect, it } from "bun:test";
import type { ActionCard, CharacterCard, ItemCard } from "@tcg/lorcana-types";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockCharacter,
  createMockItem,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { liShangArcheryInstructor } from "../../002/characters/187-li-shang-archery-instructor";
import { liShangValorousGeneral } from "../../004/characters/112-li-shang-valorous-general";
import { secondStarToTheRight } from "../../009/actions/060-second-star-to-the-right";
import { mickeyMouseMinnieMouseAdventuringDuo as adventuringDuo } from "../../013/characters/099-mickey-mouse-minnie-mouse-adventuring-duo";
import { mickeyMouseBraveLittleTailorCoconut } from "../../coconut/006-mickey-mouse-brave-little-tailor";
import { coconutEngineCard } from "../../coconut/coconut-card";
import { belleApprenticeInventor } from "../../007/characters/159-belle-apprentice-inventor";
import { scroogeMcduckResourcefulMiser } from "../../007/characters/154-scrooge-mcduck-resourceful-miser";
import { handintheboxSidsToy } from "../../012/characters/114-hand-in-the-box-sids-toy";
import { maleficentDiabloEvilIncarnate } from "../../013/characters/063-maleficent-diablo-evil-incarnate";
import { meridaWispConjurer } from "../../013/characters/050-merida-wisp-conjurer";
import { dashParrSuperFast } from "../../013/characters/109-dash-parr-super-fast";
import { kristoffsLute } from "./133-kristoffs-lute";

const inspiredSinger = createMockCharacter({
  id: "kristoffs-lute-inspired-singer",
  name: "Inspired Singer",
  cost: 1,
});

const discardedBallad = createMockCharacter({
  id: "kristoffs-lute-discarded-ballad",
  name: "Discarded Ballad",
  cost: 1,
});

describe("Kristoff's Lute", () => {
  it("can play the revealed top card as if it were in your hand", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [inspiredSinger],
      inkwell: 3,
      play: [kristoffsLute],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(kristoffsLute, {
        choiceIndex: 0,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(inspiredSinger)).toBe("play");
  });

  it("puts the revealed card into your discard when you choose not to play it", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      deck: [discardedBallad],
      inkwell: 2,
      play: [kristoffsLute],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(kristoffsLute, {
        choiceIndex: 1,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().getCardZone(discardedBallad)).toBe("discard");
  });
});

// CR 1.5.5, 4.3.2 and 4.3.2.2: a card played by an effect is paid for like any other card, with its
// ink cost or an alternate cost such as Shift or singing. Plan 391.
describe("paying for the revealed card", () => {
  const PLAY = 0;
  const DISCARD = 1;
  const SHIFT = 2;
  const SING = 3;
  const OTHER_COST = 4;

  const big = createMockCharacter({ id: "lute-big", name: "Big One", cost: 9 });
  const base = createMockCharacter({ id: "lute-base", name: "Shifter", version: "Base", cost: 2 });
  const shifter = createMockCharacter({
    id: "lute-shifter",
    name: "Shifter",
    version: "Shifted",
    cost: 7,
    abilities: [
      { id: "lute-shift", type: "keyword", keyword: "Shift", cost: { ink: 3 }, text: "Shift 3" },
    ],
  });
  const singer = createMockCharacter({ id: "lute-singer", name: "Singer", cost: 4 });
  const small = createMockCharacter({ id: "lute-small", name: "Small", cost: 1 });
  const other = createMockCharacter({ id: "lute-other", name: "Other", cost: 3 });
  const song = createMockSong({
    id: "lute-song",
    name: "Lute Song",
    cost: 4,
    text: "Deal 2 damage to chosen character.",
    abilities: [
      {
        type: "action",
        effect: { type: "deal-damage", amount: 2, target: "CHOSEN_CHARACTER" },
      },
    ],
  });

  /** Reveals the card with the Lute (2 ink) or with Dash Parr, up to the question. */
  const reveal = (
    source: "lute" | "dash",
    top: CharacterCard | ActionCard | ItemCard,
    {
      ink = 0,
      play = [] as unknown[],
      hand = [] as CharacterCard[],
      discard = [] as CharacterCard[],
    } = {},
  ) => {
    const card = source === "lute" ? kristoffsLute : dashParrSuperFast;
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [card, ...play],
        hand,
        discard,
        deck: [top],
        inkwell: ink + (source === "lute" ? 2 : 0),
      } as never,
      { deck: 8 },
    );
    const one = game.asPlayerOne();
    if (source === "lute") {
      expect(one.activateAbility(kristoffsLute)).toBeSuccessfulCommand();
    } else {
      expect(one.quest(dashParrSuperFast)).toBeSuccessfulCommand();
      expect(
        one.resolvePendingByCard(dashParrSuperFast, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
    }
    const question = () => {
      const context = one.getPendingEffects()[0]?.selectionContext;
      return context?.kind === "choice-selection"
        ? context.options.map(({ index, label, legal }) => ({ index, label, legal }))
        : undefined;
    };
    return { game, one, question };
  };

  for (const source of ["lute", "dash"] as const) {
    describe(source === "lute" ? "Kristoff's Lute" : "Dash Parr - Super Fast", () => {
      it("discards a card that can't be paid for", () => {
        const { one } = reveal(source, big, { ink: 3 });
        expect(one.getPendingEffects()).toHaveLength(0);
        expect(one.getCardZone(big)).toBe("discard");
        expect(one.getAvailableInk(PLAYER_ONE)).toBe(3);
      });

      it("offers only the ways that can be paid, and pays the ink cost", () => {
        const { one, question } = reveal(source, small, { ink: 3 });
        expect(question()?.map(({ label, legal }) => [label, legal !== false])).toEqual([
          ["Play it for its ink cost", true],
          ["Put it into your discard", true],
          ["Play it with Shift", false],
          ["Sing it", false],
          ["Play it for its other cost", false],
        ]);
        expect(one.resolveNextPending({ choiceIndex: SHIFT }).success).toBe(false);
        expect(one.resolveNextPending({ choiceIndex: SING }).success).toBe(false);
        expect(one.resolveNextPending({ choiceIndex: PLAY })).toBeSuccessfulCommand();
        expect(one.getCardZone(small)).toBe("play");
        expect(one.getAvailableInk(PLAYER_ONE)).toBe(2);
      });

      it("shifts it onto a character with its name for the Shift cost", () => {
        const { game, one } = reveal(source, shifter, { ink: 4, play: [base, other] });
        expect(one.resolveNextPending({ choiceIndex: PLAY }).success).toBe(false);
        expect(one.resolveNextPending({ choiceIndex: SHIFT })).toBeSuccessfulCommand();
        expect(one.resolveNextPending({ targets: [other] }).success).toBe(false);
        const baseId = game.findCardInstanceId(base, "play", PLAYER_ONE);
        expect(one.resolveNextPending({ targets: [baseId] })).toBeSuccessfulCommand();
        expect(one.getCardZone(shifter)).toBe("play");
        expect(game.getCardInstanceIdsInZone("play", PLAYER_ONE)).not.toContain(baseId);
        expect(one.getAvailableInk(PLAYER_ONE)).toBe(1);
        expect(one.getPendingEffects()).toHaveLength(0);
      });

      it("sings a song with a ready character, for no ink", () => {
        const { one } = reveal(source, song, { play: [singer, small, other] });
        expect(one.resolveNextPending({ choiceIndex: SING })).toBeSuccessfulCommand();
        expect(one.resolveNextPending({ targets: [small] }).success).toBe(false);
        expect(one.resolveNextPending({ targets: [singer] })).toBeSuccessfulCommand();
        expect(one.isExerted(singer)).toBe(true);
        expect(one.resolveNextPending({ targets: [other] })).toBeSuccessfulCommand();
        expect(one.getDamage(other)).toBe(2);
        expect(one.getCardZone(song)).toBe("discard");
        expect(one.getPendingEffects()).toHaveLength(0);
        expect(one.getBagCount()).toBe(0);
      });

      it("discards a song nobody can sing or pay for", () => {
        const { one } = reveal(source, song, { play: [small, { card: singer, exerted: true }] });
        // Dash Parr himself has quested and is exerted.
        expect(one.getCardZone(song)).toBe("discard");
        expect(one.getPendingEffects()).toHaveLength(0);
      });

      it("the bot can answer every question", () => {
        const { game, one } = reveal(source, shifter, { ink: 3, play: [base] });
        for (let step = 0; step < 4 && one.getPendingEffects().length > 0; step += 1) {
          const [offer] = game.asServer().enumerateAutomatedActionsForCurrentActor().candidates;
          expect(offer).toBeDefined();
          expect(
            game.asServer().executeAutomatedActionCandidateForCurrentActor(offer!).success,
          ).toBe(true);
        }
        expect(one.getPendingEffects()).toHaveLength(0);
        expect(["play", "discard"]).toContain(one.getCardZone(shifter) as string);
      });
    });
  }

  describe("the alternate cost printed on the revealed card", () => {
    const items = Array.from({ length: 4 }, (_, index) =>
      createMockItem({ id: `lute-item-${index}`, name: `Item ${index}`, cost: 1 }),
    );
    const toy = createMockCharacter({
      id: "lute-toy",
      name: "Toy",
      cost: 1,
      classifications: ["Toy"],
    });
    const plain = Array.from({ length: 5 }, (_, index) =>
      createMockCharacter({ id: `lute-plain-${index}`, name: `Plain ${index}`, cost: 1 }),
    );
    const diablo = createMockCharacter({ id: "lute-diablo", name: "Diablo", cost: 1 });

    it("banishes an item for Belle - Apprentice Inventor", () => {
      const { one } = reveal("dash", belleApprenticeInventor, { play: [items[0], other] });
      expect(one.resolveNextPending({ choiceIndex: PLAY }).success).toBe(false);
      expect(one.resolveNextPending({ choiceIndex: OTHER_COST })).toBeSuccessfulCommand();
      expect(one.resolveNextPending({ targets: [other] }).success).toBe(false);
      expect(one.resolveNextPending({ targets: [items[0]!] })).toBeSuccessfulCommand();
      expect(one.getCardZone(items[0]!)).toBe("discard");
      expect(one.getCardZone(belleApprenticeInventor)).toBe("play");
      expect(one.getPendingEffects()).toHaveLength(0);
    });

    it("exerts 4 items for Scrooge McDuck - Resourceful Miser, and not 3", () => {
      const { one } = reveal("dash", scroogeMcduckResourcefulMiser, { play: items });
      expect(one.resolveNextPending({ choiceIndex: OTHER_COST })).toBeSuccessfulCommand();
      expect(one.resolveNextPending({ targets: items.slice(1) }).success).toBe(false);
      expect(one.resolveNextPending({ targets: items })).toBeSuccessfulCommand();
      expect(items.every((item) => one.isExerted(item))).toBe(true);
      expect(one.getCardZone(scroogeMcduckResourcefulMiser)).toBe("play");
    });

    it("takes a Toy from the discard for Hand-in-the-Box - Sid's Toy", () => {
      const { one } = reveal("dash", handintheboxSidsToy, { discard: [toy, plain[0]!] });
      expect(one.resolveNextPending({ choiceIndex: OTHER_COST })).toBeSuccessfulCommand();
      expect(one.resolveNextPending({ targets: [plain[0]!] }).success).toBe(false);
      expect(one.resolveNextPending({ targets: [toy] })).toBeSuccessfulCommand();
      expect(one.getCardZone(toy)).toBe("deck");
      expect(one.getCardZone(handintheboxSidsToy)).toBe("play");
    });

    it("shifts Maleficent & Diablo for 5 characters from the discard", () => {
      const { game, one } = reveal("dash", maleficentDiabloEvilIncarnate, {
        play: [diablo, other],
        discard: plain,
      });
      const base = game.findCardInstanceId(diablo, "play", PLAYER_ONE);
      expect(one.resolveNextPending({ choiceIndex: OTHER_COST })).toBeSuccessfulCommand();
      expect(one.resolveNextPending({ targets: [other, ...plain] }).success).toBe(false);
      expect(one.resolveNextPending({ targets: [diablo, ...plain] })).toBeSuccessfulCommand();
      expect(game.getCardsUnder(maleficentDiabloEvilIncarnate)).toEqual([base]);
      expect(plain.every((card) => one.getCardZone(card) === "deck")).toBe(true);
    });

    it("discards the card when that cost can't be paid either", () => {
      const { one } = reveal("dash", scroogeMcduckResourcefulMiser, { play: items.slice(1) });
      expect(one.getPendingEffects()).toHaveLength(0);
      expect(one.getCardZone(scroogeMcduckResourcefulMiser)).toBe("discard");
    });

    it("a bot that looks at 4 options at most still gets the legal ones", () => {
      const { game } = reveal("dash", belleApprenticeInventor, { play: [items[0]] });
      const { candidates } = game
        .asServer()
        .enumerateAutomatedActionsForCurrentActor({ searchCaps: { choiceIndices: 4 } });
      const offered = candidates.map((candidate) =>
        candidate.family === "resolveEffect" ? candidate.choiceIndex : undefined,
      );
      expect([...new Set(offered)].sort()).toEqual([DISCARD, OTHER_COST]);
    });

    it("the bot can pay it", () => {
      for (const [card, setup] of [
        [belleApprenticeInventor, { play: [items[0]] }],
        [scroogeMcduckResourcefulMiser, { play: items }],
        [handintheboxSidsToy, { discard: [toy] }],
        [maleficentDiabloEvilIncarnate, { play: [diablo], discard: plain }],
      ] as const) {
        const { game, one } = reveal("dash", card, setup as never);
        expect(one.resolveNextPending({ choiceIndex: OTHER_COST })).toBeSuccessfulCommand();
        const [offer] = game.asServer().enumerateAutomatedActionsForCurrentActor().candidates;
        expect(offer).toBeDefined();
        const result = game.asServer().executeAutomatedActionCandidateForCurrentActor(offer!);
        expect(result.success).toBe(true);
        expect(one.getPendingEffects()).toHaveLength(0);
      }
    });
  });

  it("lets characters sing it together when their costs reach the total", () => {
    const eight = createMockCharacter({ id: "lute-eight", name: "Eight", cost: 8 });
    const { one } = reveal("lute", secondStarToTheRight, { play: [eight, other, small] });
    expect(one.resolveNextPending({ choiceIndex: SING })).toBeSuccessfulCommand();
    expect(one.resolveNextPending({ targets: [eight, small] }).success).toBe(false);
    expect(one.resolveNextPending({ targets: [eight, other] })).toBeSuccessfulCommand();
    expect(one.isExerted(eight)).toBe(true);
    expect(one.isExerted(other)).toBe(true);
    expect(one.isExerted(small)).toBe(false);
    expect(one.resolveNextPending({ targets: [PLAYER_TWO] })).toBeSuccessfulCommand();
    expect(one.getCardZone(secondStarToTheRight)).toBe("discard");
  });

  const mickey = createMockCharacter({ id: "lute-mickey", name: "Mickey Mouse", cost: 2 });
  const minnie = createMockCharacter({ id: "lute-minnie", name: "Minnie Mouse", cost: 2 });

  it("offers Duo Shift with one of each name, and takes only such a pair", () => {
    const { one } = reveal("lute", adventuringDuo, { play: [mickey, minnie, other] });
    expect(one.resolveNextPending({ choiceIndex: SHIFT })).toBeSuccessfulCommand();
    expect(one.resolveNextPending({ targets: [mickey] }).success).toBe(false);
    expect(one.resolveNextPending({ targets: [mickey, other] }).success).toBe(false);
    expect(one.resolveNextPending({ targets: [mickey, minnie] })).toBeSuccessfulCommand();
    expect(one.getCardZone(adventuringDuo)).toBe("play");

    const alone = reveal("lute", adventuringDuo, { play: [mickey, other] });
    expect(alone.one.getCardZone(adventuringDuo)).toBe("discard");
  });

  it("offers a Shift the card is granted besides its own, for the lower cost", () => {
    const shiftingMickey = createMockCharacter({
      id: "lute-shifting-mickey",
      name: "Mickey Mouse",
      version: "Shifting",
      cost: 8,
      abilities: [
        {
          id: "lute-shift-6",
          type: "keyword",
          keyword: "Shift",
          cost: { ink: 6 },
          text: "Shift 6",
        },
      ],
    });
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        coconut: coconutEngineCard(mickeyMouseBraveLittleTailorCoconut),
        play: [kristoffsLute, mickey],
        deck: [shiftingMickey],
        inkwell: 4,
      },
      { deck: 3 },
      { additionalPlayers: { player_three: { deck: 3 } } },
    );
    const one = game.asPlayerOne();
    expect(one.activateAbility(kristoffsLute, { choiceIndex: SHIFT })).toBeSuccessfulCommand();
    expect(one.resolveNextPending({ targets: [mickey] })).toBeSuccessfulCommand();
    expect(one.getCardZone(shiftingMickey)).toBe("play");
    expect(one.getAvailableInk(PLAYER_ONE)).toBe(0);
  });

  it("never leaves the card on the deck after an odd answer", () => {
    const drops = reveal("lute", shifter, { ink: 3, play: [base] });
    expect(drops.one.resolveNextPending({ choiceIndex: SHIFT })).toBeSuccessfulCommand();
    expect(
      drops.one.resolveNextPending({ targets: [base], inkDrops: 1 } as never),
    ).toBeSuccessfulCommand();
    expect(drops.one.getCardZone(shifter)).toBe("play");

    const ink = reveal("lute", small, { ink: 1 });
    expect(
      ink.one.resolveNextPending({ choiceIndex: PLAY, inkDrops: 1 } as never),
    ).toBeSuccessfulCommand();
    expect(ink.one.getCardZone(small)).toBe("play");

    const eight = createMockCharacter({ id: "lute-eight-2", name: "Eight", cost: 8 });
    const sung = reveal("lute", secondStarToTheRight, { play: [eight, other] });
    expect(sung.one.resolveNextPending({ choiceIndex: SING })).toBeSuccessfulCommand();
    expect(sung.one.resolveNextPending({ targets: [other], resolveOptional: false }).success).toBe(
      false,
    );
    expect(sung.one.resolveNextPending({ resolveOptional: false }).success).toBe(false);
    expect(sung.one.getPendingEffects()).toHaveLength(1);
  });

  it("asks again when the way to pay sent ahead can't be used, and takes no cards ahead", () => {
    const start = () => {
      const game = LorcanaMultiplayerTestEngine.createWithFixture(
        { play: [kristoffsLute, base, other], deck: [shifter], inkwell: 5 },
        { deck: 2 },
      );
      return game.asPlayerOne();
    };
    const sing = start();
    expect(sing.activateAbility(kristoffsLute, { choiceIndex: SING })).toBeSuccessfulCommand();
    expect(sing.getPendingEffects()[0]?.selectionContext?.kind).toBe("choice-selection");
    expect(sing.getCardZone(shifter)).toBe("deck");

    const ahead = start();
    for (const target of [base, other]) {
      expect(
        ahead.activateAbility(kristoffsLute, { choiceIndex: SHIFT, targets: [target] }).success,
      ).toBe(false);
    }
    expect(ahead.activateAbility(kristoffsLute, { choiceIndex: SHIFT })).toBeSuccessfulCommand();
    expect(ahead.resolveNextPending({ targets: [other] }).success).toBe(false);
    expect(ahead.resolveNextPending({ targets: [base] })).toBeSuccessfulCommand();
    expect(ahead.getCardZone(shifter)).toBe("play");
  });

  it("pays a Shift that discards a card, and needs that card", () => {
    const paid = reveal("lute", liShangValorousGeneral, {
      play: [liShangArcheryInstructor],
      hand: [small],
    });
    expect(paid.one.resolveNextPending({ choiceIndex: SHIFT })).toBeSuccessfulCommand();
    expect(paid.one.resolveNextPending({ targets: [liShangArcheryInstructor] }).success).toBe(
      false,
    );
    expect(
      paid.one.resolveNextPending({ targets: [liShangArcheryInstructor, small] }),
    ).toBeSuccessfulCommand();
    expect(paid.one.getCardZone(liShangValorousGeneral)).toBe("play");
    expect(paid.one.getCardZone(small)).toBe("discard");

    const unpaid = reveal("lute", liShangValorousGeneral, { play: [liShangArcheryInstructor] });
    expect(unpaid.one.getCardZone(liShangValorousGeneral)).toBe("discard");
  });
});

// Plan 410, CR 8.3.2: the prompt says that the revealed character may enter play exerted.
describe("a revealed character that may enter play exerted", () => {
  const PLAY = 0;
  const SHIFT = 2;
  const guard = createMockCharacter({
    id: "lute-guard",
    name: "Guard",
    version: "Shifted",
    cost: 3,
    abilities: [
      { id: "lute-guard-bodyguard", type: "keyword", keyword: "Bodyguard", text: "Bodyguard" },
      {
        id: "lute-guard-shift",
        type: "keyword",
        keyword: "Shift",
        cost: { ink: 2 },
        text: "Shift 2",
      },
    ],
  });
  const base = createMockCharacter({
    id: "lute-guard-base",
    name: "Guard",
    version: "Base",
    cost: 1,
  });

  const start = (source: "lute" | "dash", card: CharacterCard) => {
    const game = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [source === "lute" ? kristoffsLute : dashParrSuperFast, base],
        deck: [card],
        inkwell: card.cost + 2,
      },
      { deck: 2 },
    );
    const one = game.asPlayerOne();
    const cardId = game.findCardInstanceId(card, "deck", PLAYER_ONE);
    if (source === "lute") {
      expect(one.activateAbility(kristoffsLute)).toBeSuccessfulCommand();
    } else {
      expect(one.quest(dashParrSuperFast)).toBeSuccessfulCommand();
      expect(
        one.resolvePendingByCard(dashParrSuperFast, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
    }
    return { game, one, cardId };
  };

  for (const source of ["lute", "dash"] as const) {
    for (const card of [guard, meridaWispConjurer]) {
      for (const enterPlayExerted of [true, false]) {
        it(`${source}, ${card.name}: asks, and it enters ${enterPlayExerted ? "exerted" : "ready"}`, () => {
          const { one, cardId } = start(source, card);
          expect(one.resolveNextPending({ choiceIndex: PLAY })).toBeSuccessfulCommand();
          expect(one.getPendingEffects()[0]?.selectionContext).toMatchObject({
            kind: "target-selection",
            cardCandidateIds: [cardId],
            playCardEntryModeCandidateIds: [cardId],
            minSelections: 1,
            maxSelections: 1,
          });
          expect(one.resolveNextPending({ targets: [base] }).success).toBe(false);
          expect(
            one.resolveNextPending({ targets: [cardId], enterPlayExerted }),
          ).toBeSuccessfulCommand();
          expect(one.getCardZone(card)).toBe("play");
          expect(one.isExerted(card)).toBe(enterPlayExerted);
        });
      }
    }
  }

  it("does not ask when the answer came with the way to pay", () => {
    const { one } = start("lute", guard);
    expect(
      one.resolveNextPending({ choiceIndex: PLAY, enterPlayExerted: true }),
    ).toBeSuccessfulCommand();
    expect(one.getPendingEffects()).toHaveLength(0);
    expect(one.isExerted(guard)).toBe(true);
  });

  for (const enterPlayExerted of [true, false]) {
    it(`says it in the question whom to shift onto, ${enterPlayExerted ? "exerted" : "ready"}`, () => {
      const { game, one, cardId } = start("lute", guard);
      const baseId = game.findCardInstanceId(base, "play", PLAYER_ONE);
      expect(one.resolveNextPending({ choiceIndex: SHIFT })).toBeSuccessfulCommand();
      expect(one.getPendingEffects()[0]?.selectionContext).toMatchObject({
        cardCandidateIds: [baseId],
        playCardEntryModeCandidateIds: [cardId],
      });
      expect(one.resolveNextPending({ targets: [base], enterPlayExerted })).toBeSuccessfulCommand();
      expect(game.getCardsUnder(guard)).toEqual([baseId]);
      expect(one.isExerted(guard)).toBe(enterPlayExerted);
    });
  }

  it("the bot answers it", () => {
    const { game, one } = start("lute", guard);
    expect(one.resolveNextPending({ choiceIndex: PLAY })).toBeSuccessfulCommand();
    game.asServer().takeAutomatedActionForCurrentActor();
    expect(one.getPendingEffects()).toHaveLength(0);
    expect(one.getCardZone(guard)).toBe("play");
  });
});
