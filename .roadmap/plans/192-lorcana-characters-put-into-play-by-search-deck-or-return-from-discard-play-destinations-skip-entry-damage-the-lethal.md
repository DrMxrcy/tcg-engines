---
id: 192
title: Lorcana: characters put into play by search-deck or return-from-discard "play" destinations skip entry damage, the lethal-damage check and the play event
type: bug
version: 0.5.0
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
