// Every printing of a card is the same card (Disney Lorcana "Set Release Notes: Fabled"), and
// the most current card text is the official one (CR 1.1.5), so printings can't differ here.
import { expect, it } from "bun:test";
import { getAllCardsByIdSync } from "./sync";

it("all printings of a character have the same classifications", () => {
  const byName = new Map<string, Map<string, string[]>>();
  for (const card of Object.values(getAllCardsByIdSync())) {
    if (card.cardType !== "character") continue;
    const name = `${card.name} - ${card.version}`;
    const classifications = [...(card.classifications ?? [])].sort().join(", ");
    const variants = byName.get(name) ?? new Map<string, string[]>();
    variants.set(classifications, [...(variants.get(classifications) ?? []), card.id]);
    byName.set(name, variants);
  }
  const different = [...byName]
    .filter(([, variants]) => variants.size > 1)
    .map(([name, variants]) => `${name}: ${[...variants].map(([c, ids]) => `${c} (${ids})`).join(" / ")}`);
  expect(different).toEqual([]);
});
