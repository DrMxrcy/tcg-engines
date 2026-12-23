import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  PLAYER_ONE,
  createMockCharacter,
  createMockItem,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { aliceTeaAlchemist } from "../../003/characters/035-alice-tea-alchemist";
import { hadesDoubleDealer } from "../../004/characters/074-hades-double-dealer";
import { weKnowTheWay } from "../../005/actions/061-we-know-the-way";
import { badanonVillainSupportCenter } from "../../005/locations/203-bad-anon-villain-support-center";
import { sabotage } from "../../012/actions/096-sabotage";
import { jukebox } from "../../014/items/134-jukebox";
import { vinePod } from "../items/107-vine-pod";

const flotsam = createMockCharacter({
  id: "same-name-flotsam",
  name: "Flotsam",
  cost: 2,
  classifications: ["Storyborn", "Villain"],
});
const flotsamAndJetsam = createMockCharacter({
  id: "same-name-flotsam-jetsam",
  name: "Flotsam & Jetsam",
  cost: 6,
  classifications: ["Storyborn", "Villain"],
});
const ursula = createMockCharacter({
  id: "same-name-ursula",
  name: "Ursula",
  cost: 4,
  classifications: ["Storyborn", "Villain"],
});

// CR 5.2.6.1: a two-name card has the same name as a card with either of its names.
describe("effects that look for the same name match a two-name card", () => {
  it("Alice - Tea Alchemist exerts it", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: aliceTeaAlchemist, isDrying: false }] },
      { play: [flotsam, flotsamAndJetsam, ursula] },
    );

    expect(
      testEngine.asPlayerOne().activateAbility(aliceTeaAlchemist, { targets: [flotsam] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.isExerted(flotsamAndJetsam)).toBe(true);
    expect(testEngine.isExerted(ursula)).toBe(false);
  });

  it("Hades - Double Dealer plays it for the banished character", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [hadesDoubleDealer, flotsam],
      hand: [flotsamAndJetsam, ursula],
    });

    expect(
      testEngine.asPlayerOne().activateAbility(hadesDoubleDealer, {
        ability: "HERE'S THE TRADE-OFF",
        costs: { banishCharacters: [testEngine.findCardInstanceId(flotsam, "play", PLAYER_ONE)] },
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(flotsamAndJetsam)).toBe("play");
    expect(testEngine.asPlayerOne().getCardZone(ursula)).toBe("hand");
  });

  it("Bad-Anon - Villain Support Center plays it for the villain at the location", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        badanonVillainSupportCenter,
        { card: flotsamAndJetsam, atLocation: badanonVillainSupportCenter },
      ],
      hand: [flotsam],
      inkwell: 3,
      deck: 1,
    });

    expect(
      testEngine.asPlayerOne().activateAbility(flotsamAndJetsam, {
        ability: "THERE'S NO ONE I'D RATHER BE THAN ME",
        targets: [flotsam],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(flotsam)).toBe("play");
  });

  it("Vine Pod offers and plays it", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [vinePod, flotsam],
      hand: [flotsamAndJetsam, ursula],
      inkwell: 1,
      deck: 2,
    });

    expect(
      testEngine.asPlayerOne().activateAbility(vinePod, {
        ability: "REGENERATE",
        targets: [flotsam],
      }),
    ).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(vinePod, {
        resolveOptional: true,
        targets: [flotsamAndJetsam],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(flotsamAndJetsam)).toBe("play");
  });

  it("We Know the Way lets you play a revealed card that has one of the chosen card's names", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [weKnowTheWay],
      inkwell: weKnowTheWay.cost,
      discard: [flotsamAndJetsam],
      deck: [flotsam],
    });

    expect(
      testEngine.asPlayerOne().playCard(weKnowTheWay, { targets: [flotsamAndJetsam] }),
    ).toBeSuccessfulCommand();
    // Whichever of the two cards the shuffle put on top, it shares a name with the chosen card.
    expect(
      testEngine.asPlayerOne().resolveNextPending({ resolveOptional: true }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne()).toHaveZoneCounts({ play: 1, hand: 0, deck: 1 });
  });
});

describe("effects that look for the same name ignore case", () => {
  it("Sabotage banishes an item spelled with other capitals", () => {
    const chosen = createMockItem({ id: "same-name-lamp-a", name: "Magic Lamp", cost: 1 });
    const other = createMockItem({ id: "same-name-lamp-b", name: "Magic lamp", cost: 1 });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [sabotage], inkwell: sabotage.cost, play: [chosen] },
      { play: [other] },
    );

    expect(
      testEngine.asPlayerOne().playCard(sabotage, { targets: [chosen] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerTwo().getCardZone(other)).toBe("discard");
  });

  it("Jukebox sees the same song in the discard", () => {
    const song = { cost: 1, text: "", abilities: [] };
    const played = createMockSong({ id: "same-name-song-a", name: "Be Our Guest", ...song });
    const discarded = createMockSong({ id: "same-name-song-b", name: "Be our Guest", ...song });
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      hand: [played],
      inkwell: 1,
      play: [jukebox, { card: flotsam, exerted: true }],
      discard: [discarded],
      deck: 2,
    });

    expect(testEngine.asPlayerOne().playCard(played)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(jukebox, {
        resolveOptional: true,
        targets: [flotsam],
      }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().isExerted(flotsam)).toBe(false);
  });
});
