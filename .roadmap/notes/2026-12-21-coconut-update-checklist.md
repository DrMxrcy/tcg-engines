# Coconut update checklist

For the day Ravensburger adds or revises a Coconut. The working copy, next to the code, is
`submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/coconut/README.md` on `ink/app`; keep both in step.

State on 2026-12-21: 31 Coconuts, all checked against an official image on that day (`source` field of each
definition). 001-030 are the app catalog numbers; 031 is Scrooge McDuck - Reformed Ebenezer (Beta 3), which has only
appeared as a staff Discord image, so its number may change when the app catalog lists it.

## Where to look

1. App catalog images: `api.lorcana.ravensburger.com/images/en/coconut-cards/NNN_*.jpg`.
2. Staff posts with images in the official Discord. A newer staff image wins over the app catalog.
3. LorcanaJSON (`formatCoconutCards.json`) and fan sites lag behind: use them for names and inks only, never for text.

## New Coconut

1. Read the text word for word from the official image, with the footer label and the reminder line.
2. Add `NNN-name-version.ts` (copy `002-ariel-spectacular-singer.ts`) with `versionLabel`, `source` (image and date) and
   the abilities in the normal ability DSL.
3. A card that comes from outside the game goes in `collection` (Robin Hood's Robin's Bow is the only one so far).
4. Register it in `index.ts`: import, `allCoconuts` in catalog order, export.
5. Add its test: what the text does, and one case where it must not apply.
6. An ability the engine cannot express is an engine item of its own; do not approximate it in the data.

## Revised Coconut

1. Compare label, text, inks and reminder line with the new image.
2. Update the test first; it must fail on the old abilities.
3. Change `versionLabel`, `text`, `reminderText`, `source` and `abilities` in place. The id stays.
4. Add a new label to `CoconutVersionLabel` when needed.

## Every time

1. Rules questions: Comprehensive Rules, then rulings Q1-Q15 in plan 152. Anything else waits for the owner.
2. Card and engine suites against the baseline, `check-types`, then the Coconut bot gate:
   `FUZZ_PRESET=coconut FUZZ_SEATS=4 bash run.sh fuzz <checkout> 2000 200 24` (`ink/audit-suite`).
3. Tell the app: the new pin, the changed ids, and any new `matchRules.coconut` field.
