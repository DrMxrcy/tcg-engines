/**
 * Deck list text parsing tests.
 */

import { describe, expect, it } from "bun:test";
import { parseDeckListText, parseDeckListTextWithErrors } from "./deck-list-parse.js";

describe("parseDeckListText", () => {
  it("returns empty array for empty string", () => {
    expect(parseDeckListText("")).toEqual([]);
  });

  it("parses main-only lines", () => {
    const text = `
4 Hades - Infernal Schemer
2 Vision of the Future
1 Elsa - Snow Queen
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 4, cardName: "Hades - Infernal Schemer" },
      { quantity: 2, cardName: "Vision of the Future" },
      { quantity: 1, cardName: "Elsa - Snow Queen" },
    ]);
  });

  it("accepts the Nx multiplier prefix and mixes it with bare counts", () => {
    const text = `
3x Johnny Silverhand: Never Stop Fighting
2x V: Streetkid
1 Swordwise Huscle
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 3, cardName: "Johnny Silverhand: Never Stop Fighting" },
      { quantity: 2, cardName: "V: Streetkid" },
      { quantity: 1, cardName: "Swordwise Huscle" },
    ]);
  });

  it("requires a space between the count and name even with the x multiplier", () => {
    const text = `
3xNo Space Card
4x Spaced Card
`;
    expect(parseDeckListText(text)).toEqual([{ quantity: 4, cardName: "Spaced Card" }]);
  });

  it("merges main and sideboard; ignores maybeboard", () => {
    const text = `
4 Card A
2 Card B

--- SIDEBOARD
1 Card C
2 Card D

--- MAYBEBOARD
3 Card E
1 Card F
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 4, cardName: "Card A" },
      { quantity: 2, cardName: "Card B" },
      { quantity: 1, cardName: "Card C" },
      { quantity: 2, cardName: "Card D" },
    ]);
  });

  it("treats SIDEBOARD section case-insensitively", () => {
    const text = `
1 MainCard
--- sideboard
1 SideCard
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 1, cardName: "MainCard" },
      { quantity: 1, cardName: "SideCard" },
    ]);
  });

  it("ignores MAYBEBOARD case-insensitively", () => {
    const text = `
1 MainCard
--- maybeboard
2 MaybeCard
`;
    expect(parseDeckListText(text)).toEqual([{ quantity: 1, cardName: "MainCard" }]);
  });

  it("skips blank lines", () => {
    const text = `
4 Card A


2 Card B
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 4, cardName: "Card A" },
      { quantity: 2, cardName: "Card B" },
    ]);
  });

  it("strips trailing parenthetical for lookup", () => {
    const text = `
4 Hades - Infernal Schemer (PROMO)
2 Vision of the Future (ENCHANTED)
1 Elsa (Set 1)
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 4, cardName: "Hades - Infernal Schemer" },
      { quantity: 2, cardName: "Vision of the Future" },
      { quantity: 1, cardName: "Elsa" },
    ]);
  });

  it("skips lines that do not match quantity + card name", () => {
    const text = `
4 Valid Card
no number here
  another invalid
2 Another Valid
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 4, cardName: "Valid Card" },
      { quantity: 2, cardName: "Another Valid" },
    ]);
  });

  it("skips zero or negative quantity", () => {
    const text = `
0 Skip Zero
4 Valid
-1 Skip Negative
`;
    expect(parseDeckListText(text)).toEqual([{ quantity: 4, cardName: "Valid" }]);
  });

  it("handles section headers as literal if not exact match", () => {
    const text = `
1 Card Before
--- SIDEBOARD extra
2 Not Sideboard Line
`;
    expect(parseDeckListText(text)).toEqual([
      { quantity: 1, cardName: "Card Before" },
      { quantity: 2, cardName: "Not Sideboard Line" },
    ]);
  });
});

describe("parseDeckListTextWithErrors", () => {
  it("returns same entries as parseDeckListText when no invalid lines", () => {
    const text = `
4 Hades - Infernal Schemer
2 Vision of the Future
`;
    const withErrors = parseDeckListTextWithErrors(text);
    expect(withErrors.entries.map(({ quantity, cardName }) => ({ quantity, cardName }))).toEqual(
      parseDeckListText(text),
    );
    expect(withErrors.invalid).toEqual([]);
  });

  it("collects malformed lines with lineNumber", () => {
    const text = `
4 Valid Card
no number here
2 Another Valid
0 Zero Card
`;
    const { entries, invalid } = parseDeckListTextWithErrors(text);
    expect(entries).toEqual([
      { quantity: 4, cardName: "Valid Card", source: "4 Valid Card", lineNumber: 2 },
      { quantity: 2, cardName: "Another Valid", source: "2 Another Valid", lineNumber: 4 },
    ]);
    expect(invalid).toEqual([
      { kind: "malformed", text: "no number here", lineNumber: 3 },
      { kind: "malformed", text: "0 Zero Card", lineNumber: 5 },
    ]);
  });

  it("does not add blank lines or section headers to invalid", () => {
    const text = `
4 Card A

--- SIDEBOARD
1 Card B
`;
    const { entries, invalid } = parseDeckListTextWithErrors(text);
    expect(entries).toEqual([
      { quantity: 4, cardName: "Card A", source: "4 Card A", lineNumber: 2 },
      { quantity: 1, cardName: "Card B", source: "1 Card B", lineNumber: 5 },
    ]);
    expect(invalid).toEqual([]);
  });
});

describe("oversized input", () => {
  it("refuses a quantity no deck needs", () => {
    expect(parseDeckListTextWithErrors("999999999 Elsa\n99 Dalmatian Puppy")).toEqual({
      entries: [
        {
          quantity: 99,
          cardName: "Dalmatian Puppy",
          source: "99 Dalmatian Puppy",
          lineNumber: 2,
        },
      ],
      invalid: [{ kind: "malformed", text: "999999999 Elsa", lineNumber: 1 }],
    });
    expect(parseDeckListText("999999999 Elsa")).toEqual([]);
  });

  it("refuses an endless line quickly", () => {
    const started = performance.now();
    const { entries, invalid } = parseDeckListTextWithErrors(`1 ${"(".repeat(200_000)}`);
    expect(performance.now() - started).toBeLessThan(500);
    expect(entries).toEqual([]);
    expect(invalid).toHaveLength(1);
    expect(invalid[0]!.text.length).toBeLessThanOrEqual(300);
  });

  it("stops after 1,000 lines and reports where", () => {
    const { entries, invalid } = parseDeckListTextWithErrors("1 Elsa\n".repeat(5_000));
    expect(entries).toHaveLength(1_000);
    expect(invalid).toEqual([{ kind: "malformed", text: "1 Elsa", lineNumber: 1_001 }]);
  });

  it("stops after 1,000 blank lines and reports where", () => {
    const started = performance.now();
    const { entries, invalid } = parseDeckListTextWithErrors("\n".repeat(5_000_000));
    expect(performance.now() - started).toBeLessThan(100);
    expect(entries).toEqual([]);
    expect(invalid).toEqual([{ kind: "malformed", text: "", lineNumber: 1_001 }]);
  });

  it("accepts exactly 1,000 lines with a line break at the end", () => {
    const { entries, invalid } = parseDeckListTextWithErrors("1 Elsa\n".repeat(1_000));
    expect(entries).toHaveLength(1_000);
    expect(invalid).toEqual([]);
  });

  it("ignores a long note below the maybeboard header", () => {
    const text = `1 Elsa\n--- MAYBEBOARD\n${"note ".repeat(200)}`;
    expect(parseDeckListTextWithErrors(text).invalid).toEqual([]);
  });

  it("strips only the last parenthetical", () => {
    const name = (line: string) => parseDeckListText(line)[0]?.cardName;
    expect(name("1 Elsa (A) (Set)")).toBe("Elsa (A)");
    expect(name("1 Elsa(Set)")).toBe("Elsa");
    expect(name("1 Elsa ((Set)")).toBe("Elsa");
    expect(name("1 Elsa ()")).toBe("Elsa ()");
    expect(name("1 (Set)")).toBe("(Set)");
  });
});
