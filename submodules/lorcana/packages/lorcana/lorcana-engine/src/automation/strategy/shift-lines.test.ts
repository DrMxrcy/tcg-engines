// Plan 211: the bot does not ink the card a live Shift pair needs while another
// card can be inked instead.
import { describe, expect, it } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockCharacter } from "../../testing";
import { boardControlLoreRaceAutomatedActionStrategy } from "../default-strategy";

const base = createMockCharacter({ id: "line-base", name: "Hero", version: "Young", cost: 2 });
const shifted = createMockCharacter({
  id: "line-shifted",
  name: "Hero",
  version: "Grown",
  cost: 5,
  lore: 0,
  abilities: [{ type: "keyword", keyword: "Shift", cost: { ink: 3 }, text: "Shift 3" }],
});
// Every other sort key ranks this card behind the pair as ink: dearer than the
// base, more lore than both.
const other = createMockCharacter({ id: "line-other", name: "Friend", cost: 6, lore: 4 });

const strategy = boardControlLoreRaceAutomatedActionStrategy;

/** The ink candidates in the strategy's order, as card names. */
function inkOrder(
  fixture: Parameters<typeof LorcanaMultiplayerTestEngine.createWithFixture>[0],
): string[] {
  const engine = LorcanaMultiplayerTestEngine.createWithFixture({ deck: 3, ...fixture });
  const board = engine.asServer().getBoard();
  return engine
    .asServer()
    .enumerateAutomatedActionsForCurrentActor({ ordering: "strategy", strategy })
    .candidates.flatMap((candidate) =>
      candidate.family === "putCardIntoInkwell"
        ? [board.cards[candidate.cardId]?.fullName ?? candidate.cardId]
        : [],
    );
}

describe(`${strategy.name}: ink and live Shift pairs`, () => {
  it("inks another card before either half of a pair in hand", () => {
    expect(inkOrder({ hand: [base, shifted, other] })[0]).toContain("Friend");
  });

  it("inks another card before a Shift card whose base is in play", () => {
    expect(inkOrder({ play: [base], hand: [shifted, other] })[0]).toContain("Friend");
  });

  it("may ink a spare copy of either half", () => {
    const order = inkOrder({ hand: [base, base, shifted, shifted, other] });
    expect(order[0]).toContain("Hero");
  });

  it("may ink a base when another base is in play", () => {
    const order = inkOrder({ play: [base], hand: [base, shifted, other] });
    const inHand = order.findIndex((name) => name.includes("Young"));
    const lastCopyOfShift = order.findIndex((name) => name.includes("Grown"));
    expect(inHand).toBeLessThan(lastCopyOfShift);
  });

  it("still inks half of a pair when nothing else can be inked", () => {
    expect(inkOrder({ hand: [base, shifted] })).toHaveLength(2);
  });
});
