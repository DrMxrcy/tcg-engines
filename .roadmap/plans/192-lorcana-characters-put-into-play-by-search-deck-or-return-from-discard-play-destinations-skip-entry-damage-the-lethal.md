---
id: 192
title: Lorcana: characters put into play by search-deck or return-from-discard "play" destinations skip entry damage, the lethal-damage check and the play event
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 192: Lorcana: characters put into play by search-deck or return-from-discard "play" destinations skip entry damage, the lethal-damage check and the play event
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by the BUG-191/189 verifier: search-deck-effect.ts ~163-167 and return-from-discard-effect.ts ~426-427 move cards to play without getEntersWithDamageAmount/getObservingEntersWithDamage, sweep or play event (return-from-discard also calls clearMeta). Settle first whether each card text "plays" or "puts into play" the card (CR: playing vs putting into play); then reproduce with a real card.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 not reproducible: no card reaches either path
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-20 not applicable: no fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: grep of putInto "play" / destination "play" across packages and the app: zero hits · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: no change: closed (ruling 2026-12-20) · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: no code change · forced past empty template (Root Cause, Acceptance) · forced past unaccepted acceptance (#2) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: not reproducible with real cards. No card uses search-deck putInto "play" or return-from-discard destination "play" (grep of cards, engine, types, fixtures and the app). Cards that bring characters into play from deck or discard use play-card from deck/discard, which already applies entry damage and the lethal sweep. If a card ever uses those destinations, a "put into play" card gets entry damage and the sweep but no play event, reusing the BUG-191 helpers.
