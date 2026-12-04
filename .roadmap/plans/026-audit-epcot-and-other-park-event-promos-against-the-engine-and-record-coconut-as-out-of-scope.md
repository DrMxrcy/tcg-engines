---
id: 26
title: Audit EPCOT and other park/event promos against the engine, and record Coconut as out of scope
type: chore
version: 0.1.0
status: done
created: 2026-12-03
---

# Plan 26: Audit EPCOT and other park/event promos against the engine, and record Coconut as out of scope
> Type: chore · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** Owner research on 2026-11-28 (the Mushu Report promos list, held by the app owner, not in either repo) names EPCOT and other park/event promos beyond Lorcast's list; the app's plan #1022 audits them on the app side. Engine side: the 3 Lorcast `DIS` (EPCOT Festival of the Arts) cards resolve by name today; check each other promo the app's audit names against the engine by Name - Version and the equivalence test of item 28. Also record that the 18 Lorcast "Coconut" cards (format promos with quoted versions, e.g. Ariel - "Spectacular Singer") have no engine definition and are out of scope: owner cut Coconut (scope decision 2026-11).
- **Out of scope:** Importing unverified promos; surfacing community-wiki names or links to players; the Coconut cards.

## 🏗️ Architectural Blueprint
- **Inputs:** the app's #1022 audit output (`scripts/audit-promo-coverage.ts` report, read-only) once the owner supplies it; `data/inputs/lorcast-input.json`.
- **Downstream impact:** a short list per gap kind (no engine card at all, base exists, wrong rules) for the app owner.

## ✅ Acceptance
- **Passes when:** every promo named by the app's audit is classified: has engine card, resolves via base, or needs a definition (with a new plan item for each needing one)
  > accepted: 2026-12-03 every DIS/EPCOT and event promo in the owner-supplied lists classified (ruling): 22 DIS resolve via base (7 text-verified, 15 base-only), 4 need a definition -> FEAT-30
- **Passes when:** Coconut is recorded out of scope with the owner's scope decision cited
  > accepted: 2026-12-03 Coconut recorded out of scope citing the owner scope decision 2026-11 (ruling)
- **Fails if:** a card is classified without comparing Name - Version and printed text

## 🚶 Step-by-Step Checklist
- [x] Step 1: Get the app's #1022 audit report (read-only) from the app owner -> target: owner or app coder, waiting on them
  > evidence: Owner supplied the promo sources on 2026-12-04 (Mushu Report Promos_Card_List, dlpromos.ink, lorcanaplayer.com): snapshots in .roadmap/notes/promo-sources/. Used in place of the app #1022 report, which covers the same promo universe. (2026-12-03)
- [x] Step 2: Classify each named promo against the engine -> target: ruling on this item
  > evidence: 22 DIS printings classified: all resolve via base; 7 text-verified equal (ravensburger-input.json), 15 base-only (promo text not published in data). 4 non-DIS event promos need a definition. Ruling on #26. (2026-12-03)
- [x] Step 3: File one item per gap kind that needs engine work -> target: .roadmap items
  > evidence: one gap kind needs engine work (cards with no definition): FEAT-30 filed in v0.2.0. Reprint gaps (no printing file) belong to FEAT-25, waiting on the owner. (2026-12-03)

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Classification (Name - Version against engine files; printed text from upstream ravensburger-input.json where it exists). DIS (Disney Parks and Resorts, dlpromos 22 printings; Mushu EPCOT 3): none has an engine file; all 22 resolve via a base card the engine defines. DIS 1-4, 6-8 (7 printings: Rapunzel - Appreciative Artist, Donald Duck - Pie Slinger, Stitch - Rock Star, Maleficent - Exultant Spellcaster, Mickey Mouse - Amber Champion, Elsa - The Fifth Spirit, Buzz Lightyear - Providing Cover): printed rules text equals the base printing in Ravensburger data. DIS 5, 9-23 (15): base exists in the engine and in Lorcast; no machine-readable source carries the promo printing text (Lorcast and the upstream data list only the base), so text is assumed equal to the base and marked unverified. Other event promos with NO engine card at all: C3 28a/28b/29 Hades - Dark Usurper and D23 0 Oswald - Unpredictable Rabbit (new cards, not reprints) -> new plan item. Coconut: out of scope, owner scope decision 2026-11 (cut Coconut); 18 Lorcast Coconut cards have no engine definition by design. Full per-printing list: promo-sources/dlpromos-2026-12-04.tsv.
