---
id: 174
title: Lorcana: Rapunzel & Flynn Rider - Unlikely Pair (FRESH START) triggers once for several character cards discarded at the same time
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 174: Lorcana: Rapunzel & Flynn Rider - Unlikely Pair (FRESH START) triggers once for several character cards discarded at the same time
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-170 lane: trigger uses on: "CONTROLLER", which shouldDeduplicateDiscardBatch (triggered-abilities/index.ts:1801) merges into one trigger per batch; same fix shape as Sheriff of Nottingham (on: { controller: "you" }). Cards 013-100 and 013-239. Engine default treats every player-scoped discard trigger as "1 or more" (only Prince John 002-089 wants that).
- **Expected:** FRESH START triggers once for each character card discarded, and not for non-character cards.
- **Repro steps:** With Rapunzel & Flynn Rider - Unlikely Pair in play, discard two character cards and one action at the same time.

## 🩺 Root Cause
- **Culprit:** the card's trigger subject on: "CONTROLLER" (013-100, 013-239)
- **Why:** shouldDeduplicateDiscardBatch merges player-scoped discard triggers into one per batch

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 one trigger per discarded character card; a discarded action does not trigger
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 1 fail, after 4 pass; 427 set-013 character tests pass
- **Fails if:** other discard-trigger cards change

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new test: before Expected 2 Received 1; ink/app 05a599c4b (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: FRESH START on: { controller: "you", cardType: "character" } on 013-100/239; card data only; lane executor; self-review (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors (2026-12-20)
