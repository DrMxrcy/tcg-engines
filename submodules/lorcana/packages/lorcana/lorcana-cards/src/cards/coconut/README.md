# Format Coconut cards

A Coconut is not a card of the game (ruling Q1, roadmap plan 152): it sits outside
the game, is never part of a deck, and its abilities are always on. So the
Coconuts live here, exported only as `@tcg/lorcana-cards/cards/coconut`, and never
join the card catalog (`catalog-data.ts`), the deck lookups or the legacy card map.

## Files

- `types.ts`: `CoconutDefinition` and `CoconutVersionLabel`.
- `NNN-name-version.ts`: one Coconut, `NNN` its number in the official app catalog.
- `NNN-name-version.test.ts`: one behavioural test per Coconut.
- `coconut-card.ts`: the glue.
  - `coconutEngineCard(coconut)`: the definition the engine runs from the player's
    `command` zone (a test fixture takes it as `{ coconut: coconutEngineCard(x) }`).
  - `withCoconuts({ cardsMaps, coconuts })`: `cardsMaps`, `matchRules.coconut` and the
    catalog definitions for a `LorcanaServer` match.
  - `coconutDeckInput(coconut)`: the input of `validateCoconutDeck` (lorcana-types).
- `catalog.ts`: `getLorcanaCoconutCardCatalogSync()`, the normal catalog plus every
  Coconut and the cards they bring, for a match that has Coconuts (exported as
  `@tcg/lorcana-cards/cards/coconut/catalog`).
- `index.ts`: `allCoconuts` (catalog order), `allCoconutsById`, every export.

## Add a Coconut

1. Read the text word for word from an official image only: the app catalog image
   (`api.lorcana.ravensburger.com/images/en/coconut-cards/NNN_*.jpg`) or a staff post
   image in the official Discord. LorcanaJSON and fan sites lag; use them for names
   and inks only.
2. Copy `002-ariel-spectacular-singer.ts` to `NNN-name-version.ts`. Set `id`
   (`coconut-NNN`), `catalogNumber`, `name`, `version`, `fullName`
   (`Name - Version`), `versionLabel` (the image footer: "Beta", "Beta 1.1", ...),
   `inkType` (both inks of a dual-ink Coconut), `collection` (cards the text brings from
   outside the game, Robin's Bow only so far), `fourCopyCardNames` (the linked card,
   plus any card the text allows at 4 copies), `reminderText` and `text` exactly as
   printed, `source` (which image, date checked), and `abilities` in the normal
   ability DSL with ids `coconut-NNN-1`, `coconut-NNN-2`, ...
3. Register it in `index.ts` (import, `allCoconuts` in catalog order, export).
4. Copy `002-ariel-spectacular-singer.test.ts`: put the Coconut in the command zone
   with `createWithFixture({ coconut: coconutEngineCard(x), ... })`, test what the
   text does, and one case where it must not apply (an opponent's copy, a card the
   text does not cover).
5. Rules questions: the Comprehensive Rules, then the rulings in plan 152 (Q1-Q15).
   A question they do not answer stops the work until the owner rules.

## Revise a Coconut (new version from Ravensburger)

1. Check the new image: footer label, text, ink, reminder line.
2. Change `versionLabel`, `text`, `reminderText`, `source` and `abilities` in place
   (the id stays). Add the label to `CoconutVersionLabel` if it is new.
3. Update the test to the new text; it must fail on the old abilities first.
4. Run the card suite and record the change in the roadmap (one version per entry).
