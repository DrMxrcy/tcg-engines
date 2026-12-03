---
id: 24
title: Illumineer's Quest sets Q1, Q2, Q3: 103 cards have no engine definition
type: feature
version: 0.1.0
status: active
created: 2026-12-03
---

# Plan 24: Illumineer's Quest sets Q1, Q2, Q3: 103 cards have no engine definition
> Type: feature · Target: v0.1.0

## 🎯 Target Scope & Boundaries
- **Core objective:** The Illumineer's Quest sets have no engine definition. Measured 2026-12-03 on the app's local dev database: Q1 31, Q2 35, Q3 37 = 103 Card rows (set type quest, all sets disabled, every format not allowed); none matches an engine card by Name - Version. The app's ledger (2026-09-09) counted Q1 31 and Q2 35 among 79 unmodelled; Q3 is new since. The app plays them in no mode today. Decide whether the engine models them and, if so, define them.
- **Out of scope:** App-side legality or enabling the sets; the cooperative Quest mode rules themselves unless the owner scopes them in.

## 🏗️ Architectural Blueprint
- **Step 1 is an owner decision (waiting on owner):** are Quest cards constructed-legal in any format (no, per the app's `allowedInFormats`), or only usable in the cooperative Illumineer's Quest mode? Model them only if the app needs to play them; otherwise record "out of scope" and have the app keep marking them unsimulated.
- **If in scope:** new set directories under `lorcana-cards/src/cards/` in upstream's per-card file style (a card file, an i18n file, a test), `catalog-data.ts` entries, abilities modelled with `helpers/abilities`; Quest-only keywords or rules need engine work and their own items.
- **Source data:** `data/inputs/lorcast-input.json` has no Q sets (its sets are 1-14, promos, Coconut); the Ravensburger inputs and the app's catalog rows are the text source, to be checked.
- **Downstream impact:** the app's `hasRulesWeCannotRun` stops flagging them; the ledger's `catalog.unmodelled` drops by up to 103.

## ✅ Acceptance
- **Passes when:** the owner decision is recorded as a ruling with `--by owner --approval`
- **Passes when (if in scope):** each of the 103 cards has a definition and a test; the count of unmodelled Quest rows measured in the app falls to 0; card and engine suites keep the same named failures
- **Passes when (if out of scope):** the app owner is told, with the 103-row count, that the engine will not model them
- **Fails if:** definitions are written from memory without the printed text

## 🚶 Step-by-Step Checklist
- [x] Step 1: Ask the owner whether Illumineer's Quest cards are in scope for the engine -> target: owner ruling, waiting on owner
  > evidence: Owner ruled 2026-12-03 in session: Illumineer's Quest out of scope (2026-12-03)
- [ ] Step 2: If in scope, list the Quest-specific rules and keywords the cards need and plan them as items -> target: .roadmap items
- [ ] Step 3: If in scope, define Q1, Q2, Q3 cards with tests -> target: lorcana-cards/src/cards


## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## ⚖️ Rulings

- **Ruling (2026-12-03, owner, approval):** Owner ruling 2026-12-03: Illumineer's Quest cards (Q1, Q2, Q3) are out of scope for the engine; not important for illumineer.ink.
