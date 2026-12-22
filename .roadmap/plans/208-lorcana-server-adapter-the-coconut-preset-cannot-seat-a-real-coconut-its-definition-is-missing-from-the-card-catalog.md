---
id: 208
title: Lorcana server adapter: the coconut preset cannot seat a real Coconut, its definition is missing from the card catalog
type: bug
version: 0.6.0
status: done
created: 2026-12-22
foundIn: 159
---

# 🐛 Plan 208: Lorcana server adapter: the coconut preset cannot seat a real Coconut, its definition is missing from the card catalog
> Type: bug · Target: v0.6.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.6.0 release review: lorcanaCreateServerEngine with withCoconuts() output throws STATIC_RESOURCES_INVALID: missing card definition 'coconut-001'. The adapter test used a normal card in place of a Coconut. Restoring a snapshot uses the same catalog.
- **Expected:** The coconut preset creates and restores a match with every real Coconut, and refuses a normal card named as one.
- **Repro steps:** lorcanaCreateServerEngine with preset coconut and the output of withCoconuts.

## 🩺 Root Cause
- **Culprit:** lorcana-server-adapter/src/lorcana-engine-lifecycle.ts
- **Why:** The adapter always used the normal card catalog, which leaves Coconuts out on purpose (ruling Q1).

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 17a6ffa46, 07ce899c6: separate catalog with Coconuts, used on create and restore; preset refuses a normal card
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 lorcana-engine-lifecycle.coconut.test.ts with real Coconuts: 6 fail on the old code (missing card definition); passes after the fix
- **Fails if:** the normal catalog gains Coconuts, or a match without a Coconut changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lorcana-engine-lifecycle.coconut.test.ts with real Coconuts: 6 fail on the old code (missing card definition) (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: 17a6ffa46, 07ce899c6: separate catalog with Coconuts, used on create and restore; preset refuses a normal card (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: fivem, ink/app 161274836: engine 1864 pass / 1 fail (match admission, baseline), cards 11939 pass / 7 fail (generate-legacy-card-map, baseline), adapter 52/52, check-types clean for types, engine, cards and no error in adapter sources; 2-player fuzz 200/200 identical to 28060f67d; bot games with a winner: Coconut 4 seats 200/200, 3 seats 100/100, Pod 4 seats 200/200 (2026-12-22)

## ⚖️ Rulings

- **Ruling (2026-12-22, agent):** App handover: use ink/app 161274836 instead of 28060f67d (Stitch, leave-during-challenge and adapter fixes). The app builds games without this adapter, so it must add withCoconuts().cardDefinitions, or getLorcanaCoconutCardCatalogSync() from @tcg/lorcana-cards/cards/coconut/catalog, to its own card catalog.
