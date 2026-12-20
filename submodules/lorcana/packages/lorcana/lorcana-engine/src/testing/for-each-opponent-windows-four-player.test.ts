// CR 6.1.13 durations inside "for each opponent": the effect is resolved per
// opponent with the seats narrowed to [controller, opponent], but its turn
// window must still count every seat. Four players, player one resolves.

import { describe, expect, it } from "bun:test";
import type { PlayerId } from "#core";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from ".";

const third = "player_three" as PlayerId;
const fourth = "player_four" as PlayerId;

const recklessForEach = createMockAction({
  id: "for-each-window-reckless",
  name: "Reckless For Each",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "for-each-opponent",
        effect: {
          type: "gain-keyword",
          keyword: "Reckless",
          duration: "their-next-turn",
          target: {
            selector: "all",
            count: "all",
            owner: "opponent",
            zones: ["play"],
            cardTypes: ["character"],
          },
        },
      },
    },
  ],
} as Parameters<typeof createMockAction>[0]);
const weakenForEach = createMockAction({
  id: "for-each-window-weaken",
  name: "Weaken For Each",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "for-each-opponent",
        effect: {
          type: "modify-stat",
          stat: "strength",
          modifier: -1,
          duration: "until-start-of-next-turn",
          target: {
            selector: "all",
            count: "all",
            owner: "opponent",
            zones: ["play"],
            cardTypes: ["character"],
          },
        },
      },
    },
  ],
} as Parameters<typeof createMockAction>[0]);
const loseEvasiveForEach = createMockAction({
  id: "for-each-window-lose-evasive",
  name: "Lose Evasive For Each",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "for-each-opponent",
        effect: {
          type: "lose-keyword",
          keyword: "Evasive",
          duration: "until-start-of-next-turn",
          target: {
            selector: "all",
            count: "all",
            owner: "opponent",
            zones: ["play"],
            cardTypes: ["character"],
          },
        },
      },
    },
  ],
} as Parameters<typeof createMockAction>[0]);
const noActionsForEach = createMockAction({
  id: "for-each-window-no-actions",
  name: "No Actions For Each",
  cost: 0,
  abilities: [
    {
      type: "action",
      effect: {
        type: "for-each-opponent",
        effect: {
          type: "restriction",
          restriction: "cant-play-actions",
          duration: "until-start-of-next-turn",
          target: "OPPONENT",
        },
      },
    },
  ],
} as Parameters<typeof createMockAction>[0]);
const freeAction = createMockAction({ id: "for-each-window-free-action", name: "Free", cost: 0 });
const evasive = createMockCharacter({
  id: "for-each-window-evasive",
  name: "Evasive Four",
  cost: 1,
  abilities: [{ type: "keyword", keyword: "Evasive" }],
} as Parameters<typeof createMockCharacter>[0]);
const two = createMockCharacter({ id: "for-each-window-p2", name: "Two", cost: 1, strength: 3 });
const three = createMockCharacter({
  id: "for-each-window-p3",
  name: "Three",
  cost: 1,
  strength: 3,
});
const four = createMockCharacter({ id: "for-each-window-p4", name: "Four", cost: 1, strength: 3 });

function setup(action: ReturnType<typeof createMockAction>) {
  const g = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [action], deck: 8 },
    { play: [two], deck: 8 },
    {
      additionalPlayers: {
        [third]: { play: [three], deck: 8 },
        [fourth]: { play: [four], deck: 8 },
      },
    },
  );
  expect(g.asPlayerOne().playCard(action)).toBeSuccessfulCommand();
  return g;
}

function strengthOf(g: LorcanaMultiplayerTestEngine, card: typeof two, owner: PlayerId) {
  return g.getBoard().cards[g.findCardInstanceId(card, "play", owner)]?.strength;
}

describe("turn windows inside for-each-opponent with four players", () => {
  it("\"during their next turn\" gives each opponent's character Reckless on that owner's turn", () => {
    const g = setup(recklessForEach);
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.hasKeyword(two, "Reckless")).toBe(true);
    expect(g.hasKeyword(three, "Reckless")).toBe(false);
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.hasKeyword(three, "Reckless")).toBe(true);
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.hasKeyword(four, "Reckless")).toBe(true);
    expect(g.hasKeyword(three, "Reckless")).toBe(false);
  });

  it('"until the start of your next turn" lasts through every opponent\'s turn', () => {
    const g = setup(weakenForEach);
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(strengthOf(g, four, fourth)).toBe(2);
    expect(strengthOf(g, three, third)).toBe(2);
    expect(g.asLorcanaPlayer(fourth).passTurn()).toBeSuccessfulCommand();
    expect(strengthOf(g, four, fourth)).toBe(3);
  });

  it('lose-keyword "until the start of your next turn" lasts through the last opponent\'s turn', () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [loseEvasiveForEach], deck: 8 },
      { deck: 8 },
      {
        additionalPlayers: {
          [third]: { deck: 8 },
          [fourth]: { play: [evasive], deck: 8 },
        },
      },
    );
    expect(g.asPlayerOne().playCard(loseEvasiveForEach)).toBeSuccessfulCommand();
    expect(g.hasKeyword(evasive, "Evasive")).toBe(false);
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.hasKeyword(evasive, "Evasive")).toBe(false);
    expect(g.asLorcanaPlayer(fourth).passTurn()).toBeSuccessfulCommand();
    expect(g.hasKeyword(evasive, "Evasive")).toBe(true);
  });

  it('player restriction "until the start of your next turn" lasts through the last opponent\'s turn', () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { hand: [noActionsForEach], deck: 8 },
      { deck: 8 },
      {
        additionalPlayers: {
          [third]: { deck: 8 },
          [fourth]: { hand: [freeAction], deck: 8 },
        },
      },
    );
    expect(g.asPlayerOne().playCard(noActionsForEach)).toBeSuccessfulCommand();
    expect(g.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(third).passTurn()).toBeSuccessfulCommand();
    expect(g.asLorcanaPlayer(fourth).playCard(freeAction)).not.toBeSuccessfulCommand();
  });
});
