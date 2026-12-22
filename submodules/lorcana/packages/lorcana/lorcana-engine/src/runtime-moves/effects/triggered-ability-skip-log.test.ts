import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockItem } from "../../testing";

const uninkableHandCard = createMockCharacter({
  id: "uninkable-hand-card",
  name: "Uninkable Card",
  cost: 2,
  inkable: false,
});

// Optional triggered ability whose discard step requires an inkable card — with
// no inkable card in hand, accepting the optional cannot produce a legal
// resolution, so the trigger is suppressed at trigger-fire time.
const filteredDiscardSource = createMockCharacter({
  id: "filtered-discard-source",
  name: "Filtered Discarder",
  cost: 3,
  abilities: [
    {
      id: "filtered-discard",
      name: "FILTERED DISCARD",
      type: "triggered",
      text: "FILTERED DISCARD At the end of your turn, you may discard a card with {I} to draw a card.",
      trigger: { event: "end-turn", on: "YOU", timing: "at" },
      effect: {
        type: "optional",
        chooser: "CONTROLLER",
        effect: {
          type: "sequence",
          steps: [
            {
              type: "discard",
              amount: 1,
              chosen: true,
              from: "hand",
              target: "CONTROLLER",
              filters: [{ type: "attribute", attribute: "inkwell", value: true }],
            },
          ],
        },
      },
    },
  ],
});

describe("suppressed triggered ability logging", () => {
  it("logs an optional discard that nothing in hand fits as a decline, not as a skip", () => {
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: filteredDiscardSource, isDrying: false }],
      hand: [uninkableHandCard],
      deck: 2,
    });

    try {
      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // The optional was suppressed at trigger-fire — no prompt is created.
      expect(engine.asPlayerOne().getBagCount()).toBe(0);

      const passEntry = engine
        .asServer()
        .getMoveLogHistory()
        .find((log) => log.moveType === "passTurn");
      const keys = (passEntry?.public ?? []).map((message) => message.key as string);
      expect(keys).toContain("lorcana.effect.resolve.optionalSelection.rejected.named");
      expect(keys).not.toContain("lorcana.outcome.triggeredAbilitySkipped");
    } finally {
      engine.dispose();
    }
  });

  it("does not log a skip entry when the optional is offered normally", () => {
    const inkableHandCard = createMockCharacter({
      id: "inkable-hand-card",
      name: "Inkable Card",
      cost: 2,
      inkable: true,
    });

    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: filteredDiscardSource, isDrying: false }],
      hand: [inkableHandCard],
      deck: 2,
    });

    try {
      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      // The optional is offered to the player instead of being suppressed.
      expect(engine.asPlayerOne().getBagCount()).toBeGreaterThanOrEqual(1);

      const passEntry = engine
        .asServer()
        .getMoveLogHistory()
        .find((log) => log.moveType === "passTurn");
      const skipEntries = (passEntry?.public ?? []).filter(
        (message) => message.key === "lorcana.outcome.triggeredAbilitySkipped",
      );
      expect(skipEntries).toHaveLength(0);
    } finally {
      engine.dispose();
    }
  });

  it("logs a free play from hand that no card type matches as a decline, next to the move's own line", () => {
    const freePlayQuester = createMockCharacter({
      id: "free-play-quester",
      name: "Free Play Quester",
      cost: 3,
      abilities: [
        {
          id: "free-play-quester-1",
          name: "FREE PLAY",
          type: "triggered",
          text: "FREE PLAY Whenever this character quests, you may play a character with cost 1 or less for free.",
          trigger: { event: "quest", on: "SELF", timing: "whenever" },
          effect: {
            type: "optional",
            chooser: "CONTROLLER",
            effect: {
              type: "play-card",
              from: "hand",
              cardType: "character",
              cost: "free",
              costRestriction: { comparison: "less-or-equal", value: 1 },
            },
          },
        } as never,
      ],
    });
    const handItem = createMockItem({ id: "free-play-hand-item", name: "Hand Item", cost: 2 });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: freePlayQuester, isDrying: false }],
      hand: [handItem],
      deck: 2,
    });

    try {
      expect(engine.asPlayerOne().quest(freePlayQuester)).toBeSuccessfulCommand();
      expect(engine.asPlayerOne().getBagCount()).toBe(0);

      const keys = engine
        .asServer()
        .getMoveLogHistory()
        .filter((log) => log.moveType === "quest")
        .flatMap((log) => (log.public ?? []).map((message) => message.key as string));
      expect(keys).toContain("lorcana.move.quest");
      expect(keys).toContain("lorcana.effect.resolve.optionalSelection.rejected.named");
      expect(keys).not.toContain("lorcana.outcome.triggeredAbilitySkipped");
    } finally {
      engine.dispose();
    }
  });

  it("still explains a skip that depends only on cards everyone can see", () => {
    const returner = createMockCharacter({
      id: "discard-returner",
      name: "Discard Returner",
      cost: 3,
      abilities: [
        {
          id: "discard-returner-1",
          name: "GET BACK",
          type: "triggered",
          text: "GET BACK At the end of your turn, you may return a character card from your discard to your hand.",
          trigger: { event: "end-turn", on: "YOU", timing: "at" },
          effect: {
            type: "optional",
            chooser: "CONTROLLER",
            effect: { type: "return-from-discard", cardType: "character", target: "CONTROLLER" },
          },
        } as never,
      ],
    });
    const engine = LorcanaMultiplayerTestEngine.createWithFixture({
      play: [{ card: returner, isDrying: false }],
      hand: [uninkableHandCard],
      deck: 2,
    });

    try {
      expect(engine.asPlayerOne().passTurn()).toBeSuccessfulCommand();
      const keys = engine
        .asServer()
        .getMoveLogHistory()
        .filter((log) => log.moveType === "passTurn")
        .flatMap((log) => (log.public ?? []).map((message) => message.key as string));
      expect(keys).toContain("lorcana.outcome.triggeredAbilitySkipped");
    } finally {
      engine.dispose();
    }
  });
});
