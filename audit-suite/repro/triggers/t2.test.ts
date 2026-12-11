import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, PLAYER_ONE } from "@tcg/lorcana-engine/testing";
import { dopeyAlwaysPlayful } from "../../002/characters/006-dopey-always-playful";
import { sleepyNoddingOff } from "../../002/characters/021-sleepy-nodding-off";

const attacker = createMockCharacter({ id: "t2-attacker", name: "Attacker", cost: 3, strength: 3, willpower: 3 });

describe("T2 Dopey banished on opponent turn", () => {
  it("+2 S lasts only until the start of controller's next turn", () => {
    const e = LorcanaMultiplayerTestEngine.createWithFixture(
      { play: [{ card: dopeyAlwaysPlayful, exerted: true }, sleepyNoddingOff], deck: 3 },
      { play: [attacker], deck: 3 },
    );
    const base = e.asPlayerOne().getCard(sleepyNoddingOff)?.strength as number;
    expect(e.asPlayerOne().passTurn()).toBeSuccessfulCommand();
    expect(e.asPlayerTwo().challenge(attacker, dopeyAlwaysPlayful)).toBeSuccessfulCommand();
    expect(e.asPlayerOne().getCardZone(dopeyAlwaysPlayful)).toBe("discard");
    expect(e.asPlayerOne().getBagCount()).toBe(1);
    expect(e.asPlayerOne().resolvePendingByCard(dopeyAlwaysPlayful)).toBeSuccessfulCommand();
    // control: buff applied during opp turn
    expect(e.asPlayerOne().getCard(sleepyNoddingOff)?.strength).toBe(base + 2);
    expect(e.asPlayerTwo().passTurn()).toBeSuccessfulCommand();
    // P1's next turn has started: buff should be gone
    expect(e.getActivePlayer()).toBe(PLAYER_ONE);
    expect(e.asPlayerOne().getCard(sleepyNoddingOff)?.strength).toBe(base);
  });
});
