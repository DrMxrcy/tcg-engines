---
id: 26
title: Audit EPCOT and other park/event promos against the engine, and record Coconut as out of scope
type: chore
version: 0.1.0
status: planned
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
- **Passes when:** Coconut is recorded out of scope with the owner's scope decision cited
- **Fails if:** a card is classified without comparing Name - Version and printed text

## 🚶 Step-by-Step Checklist
- [~] Step 1: Get the app's #1022 audit report (read-only) from the app owner -> target: owner or app coder, waiting on them (waiting on: owner; since: 2026-12-03: app #1022 audit report)
- [ ] Step 2: Classify each named promo against the engine -> target: ruling on this item
- [ ] Step 3: File one item per gap kind that needs engine work -> target: .roadmap items

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.
