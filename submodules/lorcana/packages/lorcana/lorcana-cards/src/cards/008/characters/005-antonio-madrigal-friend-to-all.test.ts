import { describe, expect, it } from "bun:test";
import {
  LorcanaMultiplayerTestEngine,
  createMockCharacter,
  createMockSong,
} from "@tcg/lorcana-engine/testing";
import { antonioMadrigalFriendToAll } from "./005-antonio-madrigal-friend-to-all";

const singer = createMockCharacter({
  id: "antonio-singer",
  name: "Singer Character",
  cost: 5,
});

const songToSing = createMockSong({
  id: "antonio-test-song",
  name: "Test Song",
  cost: 3,
  text: "A test song.",
});

const searchableCharacter = createMockCharacter({
  id: "antonio-searchable",
  name: "Searchable Character",
  cost: 3,
});

const alternateSearchableCharacter = createMockCharacter({
  id: "antonio-alternate-searchable",
  name: "Alternate Searchable Character",
  cost: 2,
});

const tooExpensiveCharacter = createMockCharacter({
  id: "antonio-too-expensive",
  name: "Too Expensive Character",
  cost: 4,
});

const fillerCard = createMockCharacter({
  id: "antonio-filler",
  name: "Filler Card",
  cost: 5,
});

describe("Antonio Madrigal - Friend to All", () => {
  it("OF COURSE THEY CAN COME - searches deck for character with cost 3 or less when a character sings a song", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: antonioMadrigalFriendToAll, isDrying: false },
        { card: singer, isDrying: false },
      ],
      hand: [songToSing],
      deck: [tooExpensiveCharacter, searchableCharacter, fillerCard],
    });

    expect(testEngine.asPlayerOne().singSong(songToSing, singer)).toBeSuccessfulCommand();

    // The triggered ability should create a bag for the optional effect
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(antonioMadrigalFriendToAll, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    // A single match is still offered: the player may fail to find it (CR 7.1.4).
    expect(testEngine.asPlayerOne().respondWith(searchableCharacter)).toBeSuccessfulCommand();
    // Searchable character (cost 3) should be in hand
    expect(testEngine.asPlayerOne().getCardZone(searchableCharacter)).toBe("hand");
    // Too expensive character (cost 4) should still be in deck
    expect(testEngine.asPlayerOne().getCardZone(tooExpensiveCharacter)).toBe("deck");
  });

  it("OF COURSE THEY CAN COME - triggers only once per turn", () => {
    const secondSinger = createMockCharacter({
      id: "antonio-second-singer",
      name: "Second Singer",
      cost: 5,
    });

    const secondSong = createMockSong({
      id: "antonio-second-song",
      name: "Second Song",
      cost: 3,
      text: "A second test song.",
    });

    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: antonioMadrigalFriendToAll, isDrying: false },
        { card: singer, isDrying: false },
        { card: secondSinger, isDrying: false },
      ],
      hand: [songToSing, secondSong],
      deck: [searchableCharacter, fillerCard],
    });

    // First song triggers the ability
    expect(testEngine.asPlayerOne().singSong(songToSing, singer)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine.asPlayerOne().resolvePendingByCard(antonioMadrigalFriendToAll, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().respondWith(searchableCharacter)).toBeSuccessfulCommand();

    // Second song should NOT trigger the ability (once per turn)
    expect(testEngine.asPlayerOne().singSong(secondSong, secondSinger)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(0);
  });

  it("regression: lets the player choose when multiple characters match the deck search", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: antonioMadrigalFriendToAll, isDrying: false },
        { card: singer, isDrying: false },
      ],
      hand: [songToSing],
      deck: [searchableCharacter, alternateSearchableCharacter, fillerCard],
    });

    const searchableId = testEngine.findCardInstanceId(searchableCharacter, "deck");
    const alternateId = testEngine.findCardInstanceId(alternateSearchableCharacter, "deck");

    expect(testEngine.asPlayerOne().singSong(songToSing, singer)).toBeSuccessfulCommand();
    // The matching cards are shown once the player accepts the search.
    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(antonioMadrigalFriendToAll, { resolveOptional: true }),
    ).toBeSuccessfulCommand();
    const [prompt] = testEngine.asPlayerOne().getPendingEffects();
    expect(prompt?.selectionContext).toMatchObject({
      cardCandidateIds: expect.arrayContaining([searchableId, alternateId]),
      allowedZones: ["deck"],
      // CR 7.1.4: a player may fail to find a card.
      minSelections: 0,
      maxSelections: 1,
    });

    expect(
      testEngine.asPlayerOne().resolveNextPending({ targets: [alternateId] }),
    ).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(alternateSearchableCharacter)).toBe("hand");
    expect(testEngine.asPlayerOne().getCardZone(searchableCharacter)).toBe("deck");
  });

  describe("with a single match in the deck", () => {
    const singAndTrigger = () => {
      const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
        play: [
          { card: antonioMadrigalFriendToAll, isDrying: false },
          { card: singer, isDrying: false },
        ],
        hand: [songToSing],
        deck: [tooExpensiveCharacter, searchableCharacter, fillerCard],
      });
      expect(testEngine.asPlayerOne().singSong(songToSing, singer)).toBeSuccessfulCommand();
      return testEngine;
    };

    it("lets the player find nothing (CR 7.1.4)", () => {
      const testEngine = singAndTrigger();
      expect(
        testEngine
          .asPlayerOne()
          .resolvePendingByCard(antonioMadrigalFriendToAll, { resolveOptional: true }),
      ).toBeSuccessfulCommand();
      expect(testEngine.asPlayerOne().resolveNextPending({ targets: [] })).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(searchableCharacter)).toBe("deck");
      expect(testEngine.asPlayerOne().getPendingEffects()).toHaveLength(0);
    });

    it("can be accepted and answered in one move", () => {
      const testEngine = singAndTrigger();
      const [bag] = testEngine.asPlayerOne().getBagEffects();
      expect(
        testEngine.asPlayerOne().resolveBag(bag!.id, {
          resolveOptional: true,
          targets: [testEngine.findCardInstanceId(searchableCharacter, "deck")],
        }),
      ).toBeSuccessfulCommand();

      expect(testEngine.asPlayerOne().getCardZone(searchableCharacter)).toBe("hand");
    });

    it("offers a bot both the search and declining it", () => {
      const testEngine = singAndTrigger();
      const { candidates } = testEngine.asServer().enumerateAutomatedActionsForCurrentActor();

      expect(
        candidates.map((candidate) =>
          "resolveOptional" in candidate ? candidate.resolveOptional : undefined,
        ),
      ).toEqual([true, false]);
    });
  });

  it("OF COURSE THEY CAN COME - can decline the optional search", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [
        { card: antonioMadrigalFriendToAll, isDrying: false },
        { card: singer, isDrying: false },
      ],
      hand: [songToSing],
      deck: [searchableCharacter, fillerCard],
    });

    expect(testEngine.asPlayerOne().singSong(songToSing, singer)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getBagCount()).toBe(1);

    expect(
      testEngine
        .asPlayerOne()
        .resolvePendingByCard(antonioMadrigalFriendToAll, { resolveOptional: false }),
    ).toBeSuccessfulCommand();

    // Card should still be in deck
    expect(testEngine.asPlayerOne().getCardZone(searchableCharacter)).toBe("deck");
  });
});

describe("Antonio Madrigal - Friend to All - during your turn gate", () => {
  // CR 6.1.13.1 / 6.1.13.6: "Once during your turn" applies only on its controller's turn.
  // Singing is only possible on your own turn today, so the gate is checked on the card data.
  it("OF COURSE THEY CAN COME is restricted to your turn and once per turn", () => {
    const ability = antonioMadrigalFriendToAll.abilities?.find((a) =>
      a.name?.startsWith("OF COURSE THEY CAN COME"),
    );
    expect(ability?.type).toBe("triggered");
    expect(ability && "trigger" in ability ? ability.trigger.restrictions : undefined).toEqual([
      { type: "during-turn", whose: "your" },
      { type: "once-per-turn" },
    ]);
  });
});

describe("Antonio Madrigal - Friend to All - reveal to all players (CR 6.1.14.1)", () => {
  it("shows the found character to the opponent", () => {
    const testEngine = LorcanaMultiplayerTestEngine.createWithFixture(
      {
        play: [
          { card: antonioMadrigalFriendToAll, isDrying: false },
          { card: singer, isDrying: false },
        ],
        hand: [songToSing],
        deck: [tooExpensiveCharacter, searchableCharacter, fillerCard],
      },
      { deck: 2 },
    );
    const searchableId = testEngine.findCardInstanceId(searchableCharacter, "deck", "player_one");

    expect(testEngine.asPlayerOne().singSong(songToSing, singer)).toBeSuccessfulCommand();
    expect(
      testEngine.asPlayerOne().resolvePendingByCard(antonioMadrigalFriendToAll, {
        resolveOptional: true,
      }),
    ).toBeSuccessfulCommand();

    expect(testEngine.asPlayerOne().respondWith(searchableCharacter)).toBeSuccessfulCommand();
    expect(testEngine.asPlayerOne().getCardZone(searchableCharacter)).toBe("hand");
    expect(testEngine.getBoard("playerTwo").cards[searchableId]?.definitionId).toBe(
      searchableCharacter.id,
    );
  });
});
