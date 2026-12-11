import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter, createMockItem } from "@tcg/lorcana-engine/testing";
import { lantern } from "../../001/items/033-lantern";
import { belleApprenticeInventor } from "../../007/characters/159-belle-apprentice-inventor";

const sac = createMockItem({ id: "m8-sac", name: "M8 Sac", cost: 1 });
const next = createMockCharacter({ id: "m8-next", name: "M8 Next", cost: 3 });

const mk = () => LorcanaMultiplayerTestEngine.createWithFixture({
  hand: [belleApprenticeInventor, next], play: [lantern, sac], inkwell: 2, deck: 2,
}, { deck: 2 });

describe("M8 next-character discount consumed by alternate-cost play (CR 4.3.6)", () => {
  it("control: Lantern discount makes cost-3 character playable with 2 ink", () => {
    const t = mk();
    expect(t.asPlayerOne().canPlayCard(next)).toBe(false);
    expect(t.asPlayerOne().activateAbility(lantern, { ability: "BIRTHDAY LIGHTS" })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().canPlayCard(next)).toBe(true);
  });
  it("playing Belle via sacrifice consumes the discount; next character costs full", () => {
    const t = mk();
    expect(t.asPlayerOne().activateAbility(lantern, { ability: "BIRTHDAY LIGHTS" })).toBeSuccessfulCommand();
    const sacrificeTarget = t.findCardInstanceId(sac, "play");
    expect(t.asPlayerOne().playCard(belleApprenticeInventor, { cost: { cost: "sacrifice", sacrificeTarget } })).toBeSuccessfulCommand();
    expect(t.asPlayerOne().getCard(belleApprenticeInventor).zone).toBe("play"); // control
    expect(t.asPlayerOne().canPlayCard(next)).toBe(false); // rule: discount already used on Belle
  });
});
