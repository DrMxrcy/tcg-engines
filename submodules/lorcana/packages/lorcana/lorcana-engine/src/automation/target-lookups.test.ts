import { expect, it, spyOn } from "bun:test";
import { LorcanaMultiplayerTestEngine, createMockAction, createMockCharacter } from "../testing";
import type { MatchStaticResources } from "../core/runtime";

it("enumerating target choices reads no deck list", () => {
  const targets = Array.from({ length: 4 }, (_, index) =>
    createMockCharacter({ id: `lookup-target-${index}`, name: `Target ${index}`, cost: 1 }),
  );
  const burn = createMockAction({
    id: "lookup-burn",
    name: "Burn",
    cost: 1,
    text: "Deal 1 damage to chosen character.",
    abilities: [
      {
        type: "action",
        text: "Deal 1 damage to chosen character.",
        effect: { type: "deal-damage", amount: 1, target: "CHOSEN_CHARACTER" },
      },
    ],
  });
  const game = LorcanaMultiplayerTestEngine.createWithFixture(
    { hand: [burn], inkwell: 1, deck: 9 },
    { play: targets, deck: 9 },
  );
  const { instances } = (
    game.getServerEngine() as unknown as { getResolvedStaticResources(): MatchStaticResources }
  ).getResolvedStaticResources();
  const listCards = spyOn(instances, "entries");
  const { candidates } = game
    .asServer()
    .enumerateAutomatedActionsForCurrentActor({ ordering: "enumeration" });
  expect(candidates.filter((candidate) => candidate.family === "playCard")).toHaveLength(4);
  expect(listCards).not.toHaveBeenCalled();
});
