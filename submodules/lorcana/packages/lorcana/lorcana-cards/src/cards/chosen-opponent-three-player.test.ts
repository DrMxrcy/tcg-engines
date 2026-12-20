// Plan 146. "Chosen opponent" (CR 1.3.5.2, 6.1.3): with three or more players the
// controller chooses one opponent still in the game (CR 9.2.3) as the effect
// resolves, and the effect applies to that opponent only. Every test picks
// player three, the seat a "first opponent" shortcut would never reach, and
// checks player two is untouched. Two players: the only opponent, no prompt.
import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  PLAYER_TWO,
  createMockAction,
  createMockCharacter,
  createMockItem,
  createMockLocation,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { ursulaDeceiver as ursulaDeceiverSet9 } from "./009/characters/090-ursula-deceiver";
import { theBareNecessities } from "./003/actions/028-the-bare-necessities";
import { itCallsMe } from "./003/actions/061-it-calls-me";
import { ursulaEricsBride } from "./004/characters/024-ursula-erics-bride";
import { rememberWhoYouAre } from "./005/actions/097-remember-who-you-are";
import { clarabelleLightOnHerHooves } from "./005/characters/084-clarabelle-light-on-her-hooves";
import { clarabelleLightOnHerHoovesEnchanted } from "./005/characters/211-clarabelle-light-on-her-hooves-enchanted";
import { basilDisguisedDetective } from "./006/characters/091-basil-disguised-detective";
import { basilDisguisedDetectiveEnchanted } from "./006/characters/212-basil-disguised-detective-enchanted";
import { theQueenJealousBeauty } from "./007/characters/074-the-queen-jealous-beauty";
import { doloresMadrigalWithinEarshot } from "./007/characters/078-dolores-madrigal-within-earshot";
import { daisyDuckMultitalentedPirate } from "./007/characters/108-daisy-duck-multitalented-pirate";
import { beyondTheHorizon } from "./008/actions/202-beyond-the-horizon";
import { ludwigVonDrakeAllaroundExpert } from "./008/characters/007-ludwig-von-drake-all-around-expert";
import { basilUndercoverDetective } from "./008/characters/086-basil-undercover-detective";
import { chipQuickThinker } from "./008/characters/097-chip-quick-thinker";
import { lefouCakeThief } from "./008/characters/138-lefou-cake-thief";
import { mowgliManCub } from "./010/characters/019-mowgli-man-cub";
import { goldieOgiltCunningProspector } from "./010/characters/087-goldie-ogilt-cunning-prospector";
import { doYouWantToBuildASnowman } from "./011/actions/061-do-you-want-to-build-a-snowman";
import { timonSnowballSwiper } from "./011/characters/016-timon-snowball-swiper";
import { timonSnowballSwiperP3Challenge } from "./011/characters/p3-032-timon-snowball-swiper-challenge";
import { theFamilyScattered } from "./012/actions/097-the-family-scattered";
import { theFamilyScatteredEnchanted } from "./012/actions/231-the-family-scattered-enchanted";
import { doloresMadrigalHearsEverything } from "./012/characters/009-dolores-madrigal-hears-everything";
import { lennyToyBinoculars } from "./012/characters/079-lenny-toy-binoculars";
import { lennyToyBinocularsP3Challenge } from "./012/characters/p3-049-lenny-toy-binoculars-challenge";
import { joshuaSweetFieldSurgeon } from "./012/characters/088-joshua-sweet-field-surgeon";
import { ifIDidntHaveYou } from "./013/actions/032-if-i-didnt-have-you";
import { ifIDidntHaveYouP4Challenge } from "./013/actions/p4-014-if-i-didnt-have-you-challenge";
import { redAlert } from "./013/actions/135-red-alert";
import { woodyBuzzLightyearBestBuddies } from "./013/characters/028-woody-buzz-lightyear-best-buddies";
import { woodyBuzzLightyearBestBuddiesEnchanted } from "./013/characters/228-woody-buzz-lightyear-best-buddies-enchanted";
import { drBushrootEvilBotanist } from "./013/characters/092-dr-bushroot-evil-botanist";
import { laughCanister } from "./013/items/172-laugh-canister";
import { shedYourWearyLoad } from "./014/actions/027-shed-your-weary-load";
import { elisaMazaHardworkingDetective } from "./014/characters/016-elisa-maza-hardworking-detective";
import { madamMimNosyNeighbor } from "./014/characters/146-madam-mim-nosy-neighbor";
import { thievery } from "./006/actions/128-thievery";
import { stabbingtonBrotherWithAPatch } from "./007/characters/128-stabbington-brother-with-a-patch";
import { undermine } from "./008/actions/117-undermine";
import { ursulaDeceiver } from "./003/characters/090-ursula-deceiver";
import { ursulaDeceiverD23 } from "./003/characters/d23-003-ursula-deceiver";

const THREE = "player_three";
const FOUR = "player_four";
const filler = createMockCharacter({ id: "chosen-opp-filler", name: "Filler", cost: 1 });
const other = createMockCharacter({ id: "chosen-opp-other", name: "Other", cost: 1 });
const third = createMockCharacter({ id: "chosen-opp-third", name: "Third", cost: 1 });
const song = createMockSong({ id: "chosen-opp-song", name: "Chosen Song", cost: 1, text: "" });
const location = createMockLocation({ id: "chosen-opp-location", name: "Chosen Place", cost: 1 });
const action = createMockAction({ id: "chosen-opp-action", name: "Chosen Action", cost: 1 });
const item = createMockItem({ id: "chosen-opp-item", name: "Chosen Item", cost: 1 });
const ink = createMockCharacter({ id: "chosen-opp-ink", name: "Ink", cost: 1, inkable: true });
const monster = createMockCharacter({
  id: "chosen-opp-monster",
  name: "Monster",
  cost: 1,
  classifications: ["Storyborn", "Monster"],
});
const detective = createMockCharacter({
  id: "chosen-opp-detective",
  name: "Detective",
  cost: 1,
  classifications: ["Storyborn", "Detective"],
});
const singer = createMockCharacter({ id: "chosen-opp-singer", name: "Singer", cost: 5 });
const attacker = createMockCharacter({
  id: "chosen-opp-attacker",
  name: "Attacker",
  cost: 1,
  strength: 1,
  willpower: 9,
});

type Game = ReturnType<typeof LorcanaMultiplayerTestEngine.createWithFixture>;
type Side = Record<string, unknown>;
const opponentHand = [filler, song, location];

function threePlayers(mine: Side, others: Side = {}): Game {
  const opponent = { deck: 6, lore: 5, hand: opponentHand, ...others };
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 6, ...mine },
    { ...opponent },
    { additionalPlayers: { [THREE]: { ...opponent } } },
  );
}

const asThree = (g: Game) => g.asLorcanaPlayer(THREE);
const hand = (g: Game, playerId: string) => g.getCardInstanceIdsInZone("hand", playerId);
const handOf = (g: Game, card: Parameters<Game["findCardInstanceId"]>[0], playerId: string) =>
  g.findCardInstanceId(card, "hand", playerId);

/** Player one is asked to choose among the opponents still in the game, and picks one. */
function chooseOpponent(g: Game, pick: string, offered: string[] = [PLAYER_TWO, THREE]): void {
  const context = g.asPlayerOne().getPendingEffects()[0]?.selectionContext;
  if (context?.kind !== "target-selection") throw new Error("Expected a chosen-opponent prompt");
  expect(context.chooserId).toBe(PLAYER_ONE);
  expect(context.playerCandidateIds.map(String).sort()).toEqual([...offered].sort());
  expect(g.asPlayerOne().respondWith(PLAYER_ONE)).not.toBeSuccessfulCommand();
  expect(g.asPlayerOne().respondWith(pick)).toBeSuccessfulCommand();
}

describe("chosen opponent - lose lore", () => {
  it("Thievery", () => {
    const g = threePlayers({ hand: [thievery], inkwell: thievery.cost });
    expect(g.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect([g.getLore(PLAYER_ONE), g.getLore(PLAYER_TWO), g.getLore(THREE)]).toEqual([1, 5, 4]);
  });

  it("Stabbington Brother - With a Patch", () => {
    const card = stabbingtonBrotherWithAPatch;
    const g = threePlayers({ hand: [card], inkwell: card.cost });
    expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect([g.getLore(PLAYER_TWO), g.getLore(THREE)]).toEqual([5, 4]);
  });

  it("LeFou - Cake Thief", () => {
    const g = threePlayers({ play: [lefouCakeThief, item], lore: 5 });
    expect(
      g.asPlayerOne().activateAbility(lefouCakeThief, { costs: { banishItems: [item] } }),
    ).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect([g.getLore(PLAYER_ONE), g.getLore(PLAYER_TWO), g.getLore(THREE)]).toEqual([6, 5, 4]);
  });

  it("Red Alert", () => {
    const g = threePlayers(
      { hand: [redAlert], inkwell: redAlert.cost, play: [monster] },
      {
        play: [filler],
      },
    );
    const victim = g.findCardInstanceId(filler, "play", PLAYER_TWO);
    expect(g.asPlayerOne().playCard(redAlert, { targets: [victim] })).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(g.asPlayerOne().getCardZone(victim)).toBe("discard");
    expect([g.getLore(PLAYER_TWO), g.getLore(THREE)]).toEqual([5, 4]);
  });
});

describe("chosen opponent - the chosen opponent chooses and discards", () => {
  it("Undermine", () => {
    const g = threePlayers({ hand: [undermine], inkwell: undermine.cost, play: [filler] });
    expect(g.asPlayerOne().playCard(undermine)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    const threeSong = handOf(g, song, THREE);
    expect(g.asPlayerTwo().respondWith(handOf(g, song, PLAYER_TWO))).not.toBeSuccessfulCommand();
    expect(asThree(g).respondWith(threeSong)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(threeSong)).toBe("discard");
    expect(hand(g, PLAYER_TWO)).toHaveLength(3);
    // Then the controller chooses the character that gets +2 {S}, once.
    const mine = g.findCardInstanceId(filler, "play", PLAYER_ONE);
    const before = g.asPlayerOne().getCard(mine).strength;
    expect(g.asPlayerOne().respondWith(mine)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCard(mine).strength).toBe((before ?? 0) + 2);
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
  });

  it("Chip - Quick Thinker", () => {
    const g = threePlayers({ hand: [chipQuickThinker], inkwell: chipQuickThinker.cost });
    expect(g.asPlayerOne().playCard(chipQuickThinker)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    const threeSong = handOf(g, song, THREE);
    expect(asThree(g).respondWith(threeSong)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(threeSong)).toBe("discard");
    expect(hand(g, PLAYER_TWO)).toHaveLength(3);
  });

  for (const card of [joshuaSweetFieldSurgeon, drBushrootEvilBotanist]) {
    it(`${card.name} - ${card.version}: when challenged`, () => {
      const g = threePlayers({ play: [{ card, exerted: true }] }, { play: [attacker] });
      expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(g.asPlayerTwo().challenge(attacker, card)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().resolvePendingByCard(card)).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      const threeSong = handOf(g, song, THREE);
      // Player two drew for their turn: 4 cards, none discarded.
      expect(asThree(g).respondWith(threeSong)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(threeSong)).toBe("discard");
      expect(hand(g, PLAYER_TWO)).toHaveLength(4);
    });
  }

  for (const card of [basilDisguisedDetective, basilDisguisedDetectiveEnchanted]) {
    it(`${card.name} - ${card.version} (${card.id}): pays 1, then picks the discarding opponent`, () => {
      const g = threePlayers({ play: [card], inkwell: 1, hand: [ink] });
      expect(g.asPlayerOne().ink(ink)).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().resolvePendingByCard(card, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      const threeSong = handOf(g, song, THREE);
      expect(asThree(g).respondWith(threeSong)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(threeSong)).toBe("discard");
      expect(hand(g, PLAYER_TWO)).toHaveLength(3);
    });
  }

  it("Basil - Undercover Detective: discards at random from the chosen opponent", () => {
    const g = threePlayers({ play: [basilUndercoverDetective] });
    expect(g.asPlayerOne().quest(basilUndercoverDetective)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(hand(g, THREE)).toHaveLength(2);
    expect(hand(g, PLAYER_TWO)).toHaveLength(3);
  });
});

describe("chosen opponent - reveals their hand and discards a card", () => {
  const cases = [
    [theBareNecessities, song, "play"],
    [ursulaEricsBride, song, "quest"],
    [ludwigVonDrakeAllaroundExpert, location, "play"],
    [goldieOgiltCunningProspector, location, "play"],
    [timonSnowballSwiper, song, "play"],
    [timonSnowballSwiperP3Challenge, song, "play"],
    [lennyToyBinoculars, song, "play"],
    [lennyToyBinocularsP3Challenge, song, "play"],
    [elisaMazaHardworkingDetective, location, "play"],
    [ursulaDeceiver, song, "play"],
    [ursulaDeceiverD23, song, "play"],
    [ursulaDeceiverSet9, song, "play"],
  ] as const;
  for (const [card, discarded, when] of cases) {
    it(`${card.name}${"version" in card ? ` - ${card.version}` : ""} (${card.id}): of your choice`, () => {
      const g =
        when === "quest"
          ? threePlayers({ play: [card] })
          : threePlayers({ hand: [card], inkwell: card.cost, play: [detective] });
      expect(
        when === "quest" ? g.asPlayerOne().quest(card) : g.asPlayerOne().playCard(card),
      ).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      const target = handOf(g, discarded, THREE);
      expect(
        g.asPlayerOne().respondWith(handOf(g, discarded, PLAYER_TWO)),
      ).not.toBeSuccessfulCommand();
      expect(g.asPlayerOne().respondWith(target)).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(target)).toBe("discard");
      expect(hand(g, PLAYER_TWO)).toHaveLength(3);
    });
  }

  it("Mowgli - Man Cub: of the chosen opponent's choice", () => {
    const g = threePlayers({ hand: [mowgliManCub], inkwell: mowgliManCub.cost });
    expect(g.asPlayerOne().playCard(mowgliManCub)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    const target = handOf(g, location, THREE);
    expect(asThree(g).respondWith(target)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(target)).toBe("discard");
    expect(hand(g, PLAYER_TWO)).toHaveLength(3);
  });

  it("Shed Your Weary Load: discards every non-character card of the chosen opponent", () => {
    const g = threePlayers({ hand: [shedYourWearyLoad], inkwell: shedYourWearyLoad.cost });
    expect(g.asPlayerOne().playCard(shedYourWearyLoad)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(hand(g, THREE)).toEqual([handOf(g, filler, THREE)]);
    expect(hand(g, PLAYER_TWO)).toHaveLength(3);
  });
});

describe("chosen opponent - reveal or look at their hand", () => {
  const revealed = (g: Game, playerId: string) =>
    hand(g, playerId).filter(
      (cardId) => g.getAuthoritativeState().ctx.zones.private.cardMeta[cardId]?.revealed === true,
    );

  it("Dolores Madrigal - Within Earshot: whenever one of your characters sings", () => {
    const g = threePlayers({ play: [doloresMadrigalWithinEarshot, singer], hand: [song] });
    expect(g.asPlayerOne().singSong(song, singer)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(revealed(g, THREE)).toHaveLength(3);
    expect(revealed(g, PLAYER_TWO)).toHaveLength(0);
  });

  for (const card of [doloresMadrigalHearsEverything, madamMimNosyNeighbor]) {
    it(`${card.name} - ${card.version}: looks at the chosen opponent's hand`, () => {
      const g = threePlayers({ hand: [card], inkwell: card.cost });
      expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      const windows = g.getAuthoritativeState().ctx.zones.reveals.active;
      expect(windows.flatMap((window) => [...window.cardIDs]).sort()).toEqual(
        [...hand(g, THREE)].sort(),
      );
    });
  }
});

describe("chosen opponent - the chosen opponent makes the choice", () => {
  it("Daisy Duck - Multitalented Pirate: returns one of their characters", () => {
    const g = threePlayers(
      { play: [daisyDuckMultitalentedPirate], hand: [ink] },
      { play: [filler] },
    );
    expect(g.asPlayerOne().ink(ink)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    const theirs = g.findCardInstanceId(filler, "play", THREE);
    if (asThree(g).getPendingEffects()[0]?.selectionContext?.kind === "choice-selection") {
      expect(asThree(g).resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    }
    expect(asThree(g).resolveNextPending({ targets: [theirs] })).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(theirs)).toBe("hand");
    expect(g.getCardInstanceIdsInZone("play", PLAYER_TWO)).toHaveLength(1);
  });

  it("Do You Want to Build A Snowman?: the chosen opponent answers", () => {
    const card = doYouWantToBuildASnowman;
    const g = threePlayers({ hand: [card], inkwell: card.cost });
    expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(g.asPlayerTwo().resolveNextPending({ choiceIndex: 0 })).not.toBeSuccessfulCommand();
    expect(asThree(g).resolveNextPending({ choiceIndex: 0 })).toBeSuccessfulCommand();
    expect(g.getLore(PLAYER_ONE)).toBe(3);
  });

  for (const card of [theFamilyScattered, theFamilyScatteredEnchanted]) {
    it(`The Family Scattered (${card.id}): the chosen opponent moves their characters`, () => {
      const g = threePlayers(
        { hand: [card], inkwell: card.cost },
        { play: [filler, other, third] },
      );
      expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      const [a, b, c] = [filler, other, third].map((x) => g.findCardInstanceId(x, "play", THREE));
      expect(asThree(g).resolveNextPending({ targets: [a!] })).toBeSuccessfulCommand();
      expect(asThree(g).resolveNextPending({ targets: [b!] })).toBeSuccessfulCommand();
      expect(asThree(g).resolveNextPending({ targets: [c!] })).toBeSuccessfulCommand();
      expect(g.asPlayerOne().getCardZone(a!)).toBe("hand");
      expect(g.getCardInstanceIdsInZone("play", THREE)).toHaveLength(0);
      expect(g.getCardInstanceIdsInZone("play", PLAYER_TWO)).toHaveLength(3);
    });
  }

  it("Laugh Canister: the chosen opponent may ink their top card", () => {
    const g = threePlayers({ play: [laughCanister], inkwell: 1 }, { inkwell: 1 });
    expect(g.asPlayerOne().activateAbility(laughCanister)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(
      g.asPlayerTwo().resolveNextPending({ resolveOptional: true }),
    ).not.toBeSuccessfulCommand();
    expect(asThree(g).resolveNextPending({ resolveOptional: true })).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("inkwell", THREE)).toHaveLength(2);
    expect(g.getCardInstanceIdsInZone("inkwell", PLAYER_TWO)).toHaveLength(1);
  });
});

describe("chosen opponent - cards from the chosen opponent's discard", () => {
  it("It Calls Me: only the chosen opponent's discard is offered", () => {
    const g = threePlayers(
      { hand: [itCallsMe], inkwell: itCallsMe.cost },
      { discard: [filler, other], hand: [] },
    );
    expect(g.asPlayerOne().playCard(itCallsMe)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    const context = g.asPlayerOne().getPendingEffects()[0]?.selectionContext;
    if (context?.kind !== "target-selection") throw new Error("Expected a discard pick");
    const threeDiscard = g.getCardInstanceIdsInZone("discard", THREE);
    expect([...context.cardCandidateIds].sort()).toEqual([...threeDiscard].sort());
    expect(g.asPlayerOne().respondWith(...threeDiscard)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("discard", THREE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("discard", PLAYER_TWO)).toHaveLength(2);
  });

  it("The Queen - Jealous Beauty: three cards from the chosen opponent's discard", () => {
    const g = threePlayers(
      { play: [theQueenJealousBeauty] },
      { discard: [filler, other, third], hand: [] },
    );
    expect(
      g.asPlayerOne().activateAbility(theQueenJealousBeauty, { ability: "NO ORDINARY APPLE" }),
    ).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    const threeDiscard = g.getCardInstanceIdsInZone("discard", THREE);
    expect(g.asPlayerOne().respondWith(...threeDiscard)).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("discard", THREE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("discard", PLAYER_TWO)).toHaveLength(3);
    expect(g.getLore(PLAYER_ONE)).toBe(3);
  });
});

describe("chosen opponent - draw to match the chosen opponent's hand", () => {
  // Player two holds 2 cards, player three 5. Player one draws up to player three's.
  const handTwo = [filler, song];
  const handThree = [filler, song, location, other, third];
  function unevenHands(mine: Side): Game {
    return LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 10, ...mine },
      { deck: 6, hand: handTwo },
      { additionalPlayers: { [THREE]: { deck: 6, hand: handThree } } },
    );
  }

  it("Remember Who You Are", () => {
    const g = unevenHands({ hand: [rememberWhoYouAre], inkwell: rememberWhoYouAre.cost });
    expect(g.asPlayerOne().playCard(rememberWhoYouAre)).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(hand(g, PLAYER_ONE)).toHaveLength(5);
  });

  for (const card of [woodyBuzzLightyearBestBuddies, woodyBuzzLightyearBestBuddiesEnchanted]) {
    it(`Woody & Buzz Lightyear - Best Buddies (${card.id})`, () => {
      const g = unevenHands({ hand: [card], inkwell: card.cost });
      expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      expect(hand(g, PLAYER_ONE)).toHaveLength(5);
    });
  }

  for (const card of [clarabelleLightOnHerHooves, clarabelleLightOnHerHoovesEnchanted]) {
    it(`Clarabelle - Light on Her Hooves (${card.id}): at the end of your turn`, () => {
      const g = unevenHands({ play: [card] });
      expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      expect(
        g.asPlayerOne().resolvePendingByCard(card, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      expect(hand(g, PLAYER_ONE)).toHaveLength(5);
    });
  }
});

describe("chosen opponent - another chosen player", () => {
  for (const card of [ifIDidntHaveYou, ifIDidntHaveYouP4Challenge]) {
    it(`If I Didn't Have You (${card.id}): you and the chosen player each draw 2`, () => {
      const g = threePlayers({ hand: [card], inkwell: card.cost });
      expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
      chooseOpponent(g, THREE);
      expect(hand(g, PLAYER_ONE)).toHaveLength(2);
      expect(hand(g, THREE)).toHaveLength(5);
      expect(hand(g, PLAYER_TWO)).toHaveLength(3);
    });
  }

  it("Beyond the Horizon: the third mode hits the chosen opponent only", () => {
    const g = threePlayers({ hand: [beyondTheHorizon], inkwell: beyondTheHorizon.cost });
    expect(g.asPlayerOne().playCard(beyondTheHorizon, { choiceIndex: 2 })).toBeSuccessfulCommand();
    chooseOpponent(g, THREE);
    expect(hand(g, THREE)).toHaveLength(3);
    expect(g.getCardInstanceIdsInZone("discard", THREE)).toHaveLength(3);
    expect(g.getCardInstanceIdsInZone("discard", PLAYER_TWO)).toHaveLength(0);
  });
});

describe("chosen opponent - seats", () => {
  it("a player who left is never offered; one remaining opponent is chosen without a prompt", () => {
    const g = threePlayers({ hand: [thievery], inkwell: thievery.cost });
    expect(g.asPlayerTwo().concede(PLAYER_TWO)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.getLore(THREE)).toBe(4);
  });

  it("four players: only the opponents still in the game are offered", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6, hand: [thievery], inkwell: thievery.cost },
      { deck: 6, lore: 5 },
      { additionalPlayers: { [THREE]: { deck: 6, lore: 5 }, [FOUR]: { deck: 6, lore: 5 } } },
    );
    expect(asThree(g).concede(THREE)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();
    chooseOpponent(g, FOUR, [PLAYER_TWO, FOUR]);
    expect(g.getLore(FOUR)).toBe(4);
    expect(g.getLore(PLAYER_TWO)).toBe(5);
  });

  it("the bot answers the prompt with an opponent still in the game", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6, hand: [thievery], inkwell: thievery.cost },
      { deck: 6, lore: 5 },
      { additionalPlayers: { [THREE]: { deck: 6, lore: 5 }, [FOUR]: { deck: 6, lore: 5 } } },
    );
    expect(asThree(g).concede(THREE)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();
    const offered = g
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.filter((candidate) => candidate.family === "resolveEffect")
      .flatMap((candidate) => ("targets" in candidate ? [...(candidate.targets ?? [])] : []));
    expect(offered.length).toBeGreaterThan(0);
    expect(offered.every((target) => target === PLAYER_TWO || target === FOUR)).toBe(true);
    const taken = g.asServer().takeAutomatedActionForCurrentActor();
    expect(taken.finalResult).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.getLore(PLAYER_TWO) + g.getLore(FOUR)).toBe(9);
  });

  // Plan 197: fuzz seeds 2103 (3 seats) and 2048/2064/2119/2125 (4 seats) looped on
  // Do You Want to Build A Snowman?: a card id answered the opponent prompt, which
  // came back forever. The opponent's card is chosen by them, after the choice.
  it("Do You Want to Build A Snowman?: a card is not an opponent; the prompt waits for one", () => {
    const card = doYouWantToBuildASnowman;
    const g = threePlayers({ hand: [card], inkwell: card.cost }, { play: [filler] });
    const theirs = g.findCardInstanceId(filler, "play", THREE);
    expect(g.asPlayerOne().playCard(card)).toBeSuccessfulCommand();
    const prompt = g.asPlayerOne().getPendingEffects().map((effect) => effect.id);
    expect(g.asPlayerOne().resolveNextPending({ targets: [theirs] })).toMatchObject({
      success: false,
      errorCode: "INVALID_ACTION_TARGET",
    });
    expect(g.asPlayerOne().getPendingEffects().map((effect) => effect.id)).toEqual(prompt);
    chooseOpponent(g, THREE);
    expect(asThree(g).resolveNextPending({ choiceIndex: 1 })).toBeSuccessfulCommand();
    expect(asThree(g).resolveNextPending({ targets: [theirs] })).toBeSuccessfulCommand();
    expect(g.getCardInstanceIdsInZone("play", THREE)).toHaveLength(0);
    expect(g.getCardInstanceIdsInZone("play", PLAYER_TWO)).toHaveLength(1);
  });

  it("Do You Want to Build A Snowman?: playing it takes no card target; bots offer none", () => {
    const card = doYouWantToBuildASnowman;
    const g = threePlayers({ hand: [card], inkwell: card.cost }, { play: [filler] });
    const theirs = g.findCardInstanceId(filler, "play", THREE);
    const plays = g
      .asPlayerOne()
      .enumerateAutomatedActions()
      .candidates.filter((candidate) => candidate.family === "playCard");
    expect(plays.length).toBeGreaterThan(0);
    expect(plays.every((candidate) => !("targets" in candidate) || !candidate.targets?.length)).toBe(
      true,
    );
    expect(g.asPlayerOne().playCard(card, { targets: [theirs] })).not.toBeSuccessfulCommand();
    expect(g.asPlayerOne().getCardZone(handOf(g, card, PLAYER_ONE))).toBe("hand");
  });

  it("two players: no prompt, the only opponent is affected", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6, hand: [thievery, stabbingtonBrotherWithAPatch], inkwell: 10 },
      { deck: 6, lore: 5 },
    );
    expect(g.asPlayerOne().playCard(thievery)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.asPlayerOne().playCard(stabbingtonBrotherWithAPatch)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getPendingEffects()).toHaveLength(0);
    expect(g.getLore(PLAYER_TWO)).toBe(3);
  });
});

describe("chosen opponent - two-seat bots plan the printed effect", () => {
  // Plan 146: with two seats the wrapper resolves as its child, so the bots must
  // read the child too (fuzz seed 2036: the wrapper changed The Bare Necessities'
  // score and the bot challenged instead of singing).
  const [ability] = theBareNecessities.abilities ?? [];
  const printed = {
    ...theBareNecessities,
    abilities: [
      {
        ...ability,
        effect: (ability as { effect: { effect: unknown } }).effect.effect,
      },
    ],
  } as typeof theBareNecessities;

  function botView(card: typeof theBareNecessities) {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { deck: 6, hand: [card], inkwell: card.cost, play: [singer, attacker] },
      { deck: 6, hand: opponentHand, play: [{ card: filler, exerted: true }] },
    );
    return JSON.stringify(g.asPlayerOne().enumerateAutomatedActions());
  }

  it("The Bare Necessities: same bot candidates as the printed effect", () => {
    expect(botView(theBareNecessities)).toEqual(botView(printed));
  });
});
