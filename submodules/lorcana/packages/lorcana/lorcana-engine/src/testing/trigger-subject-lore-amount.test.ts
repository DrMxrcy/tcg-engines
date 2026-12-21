// Ariel Coconut: "Whenever a Princess character of yours sings a song, gain lore
// equal to her {L}." The amount reads the trigger subject (the singer, or the
// questing character), not the source of the ability.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockSong } from "./index";

const P3 = "player_three";

const singerLoreSource = createMockCharacter({
  id: "subject-lore-sing-source",
  name: "Sing Lore Source",
  cost: 1,
  lore: 1,
  abilities: [
    {
      type: "triggered",
      id: "subject-lore-sing-1",
      name: "SPECTACULAR",
      text: "Whenever a Princess character of yours sings a song, gain lore equal to her {L}.",
      trigger: {
        event: "sing",
        on: { controller: "you", cardType: "character", classification: "Princess" },
        timing: "whenever",
      },
      effect: {
        type: "gain-lore",
        amount: { type: "lore-value-of", target: { ref: "trigger-subject" } },
        target: "CONTROLLER",
      },
    },
  ],
});

const questLoreSource = createMockCharacter({
  id: "subject-lore-quest-source",
  name: "Quest Lore Source",
  cost: 1,
  lore: 1,
  abilities: [
    {
      type: "triggered",
      id: "subject-lore-quest-1",
      name: "ECHO",
      text: "Whenever one of your other characters quests, gain lore equal to its {L}.",
      trigger: { event: "quest", on: "YOUR_OTHER_CHARACTERS", timing: "whenever" },
      effect: {
        type: "gain-lore",
        amount: { type: "lore-value-of", target: { ref: "trigger-subject" } },
        target: "CONTROLLER",
      },
    },
  ],
});

const princess = createMockCharacter({
  id: "subject-lore-princess",
  name: "Princess",
  cost: 4,
  lore: 3,
  classifications: ["Storyborn", "Princess"],
});
const plain = createMockCharacter({
  id: "subject-lore-plain",
  name: "Plain",
  cost: 4,
  lore: 2,
  classifications: ["Storyborn"],
});
const song = createMockSong({ id: "subject-lore-song", name: "Song", cost: 3, text: "Test song." });

function threePlayers(p1: object) {
  return LorcanaMultiplayerTestEngine.createWithFixture(
    { deck: 10, ...p1 },
    { deck: 10 },
    { additionalPlayers: { [P3]: { deck: 10 } } },
  );
}

describe("lore amount read from the trigger subject", () => {
  it("gains lore equal to the singing Princess's {L}", () => {
    const g = threePlayers({
      hand: [song],
      play: [
        { card: singerLoreSource, isDrying: false },
        { card: princess, isDrying: false },
      ],
    });
    expect(g.asPlayerOne().singSong(song, princess)).toBeSuccessfulCommand();
    while (g.asPlayerOne().getBagEffects().length > 0) {
      expect(g.asPlayerOne().resolveNextBag()).toBeSuccessfulCommand();
    }
    expect(g.getLore("player_one")).toBe(3);
  });

  it("does not trigger when a non-Princess sings", () => {
    const g = threePlayers({
      hand: [song],
      play: [
        { card: singerLoreSource, isDrying: false },
        { card: plain, isDrying: false },
      ],
    });
    expect(g.asPlayerOne().singSong(song, plain)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().getBagEffects()).toHaveLength(0);
    expect(g.getLore("player_one")).toBe(0);
  });

  it("gains lore equal to the questing character's {L}, not the source's", () => {
    const g = threePlayers({
      play: [
        { card: questLoreSource, isDrying: false },
        { card: princess, isDrying: false },
      ],
    });
    expect(g.asPlayerOne().quest(princess)).toBeSuccessfulCommand();
    while (g.asPlayerOne().getBagEffects().length > 0) {
      expect(g.asPlayerOne().resolveNextBag()).toBeSuccessfulCommand();
    }
    // 3 from questing plus 3 from the trigger.
    expect(g.getLore("player_one")).toBe(6);
  });
});
