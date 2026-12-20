import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "@tcg/lorcana-engine/testing";
import { resist } from "../../../helpers/abilities/resist";
import { tobyTurtleWaryFriend } from "./190-toby-turtle-wary-friend";

// Handoff 3 item 10 (challenge-rules.ts resolveConditionalKeywordValueTODO).
// HARD SHELL: "While this character is exerted, he gains Resist +1." Resist reduces
// damage dealt to the character, challenge damage included (CR 8.8.1, CR 4.6.6.1).
const attacker = createMockCharacter({
  id: "toby-resist-attacker",
  name: "Attacker",
  cost: 3,
  strength: 3,
  willpower: 5,
});
const printedResist = createMockCharacter({
  id: "toby-resist-printed",
  name: "Printed Resist",
  cost: 2,
  strength: 0,
  willpower: 4,
  abilities: [resist(1)],
});

describe("Toby Turtle - Wary Friend - conditional Resist in a challenge", () => {
  it("control: a printed Resist +1 defender takes 2 from a 3-strength attacker", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: attacker, isDrying: false }], deck: 3 },
      { play: [{ card: printedResist, exerted: true }], deck: 3 },
    );
    expect(g.asPlayerOne().challenge(attacker, printedResist)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getDamage(printedResist)).toBe(2);
  });

  it("exerted Toby Turtle has Resist +1 and takes 2 from a 3-strength attacker", () => {
    const g = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: attacker, isDrying: false }], deck: 3 },
      { play: [{ card: tobyTurtleWaryFriend, exerted: true }], deck: 3 },
    );
    expect(g.asPlayerTwo().hasKeyword(tobyTurtleWaryFriend, "Resist")).toBe(true);
    expect(g.asPlayerOne().challenge(attacker, tobyTurtleWaryFriend)).toBeSuccessfulCommand();
    expect(g.asPlayerTwo().getDamage(tobyTurtleWaryFriend)).toBe(2);
  });
});
