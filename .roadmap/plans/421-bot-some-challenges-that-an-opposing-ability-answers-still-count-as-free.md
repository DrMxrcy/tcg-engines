---
id: 421
title: Bot: some challenges that an opposing ability answers still count as free
type: bug
version: 1.0.0
status: planned
created: 2027-01-01
---

# 🐛 Plan 421: Bot: some challenges that an opposing ability answers still count as free
> Type: bug · Target: v1.0.0

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.9.0, reproduced on ce9371a62 with the freeChallenge step: two exerted Merida - Gifted Archer together finish the attacker (damage is not added up); in a game with 3 players an exerted Merida of a third player is not seen; Hydra - Deadly Serpent and Maid Marian answer through damage triggers; Tiana - Restaurant Owner lowers the attacker's strength or costs 3 ink; Belle - Hidden Archer and Flynn Rider - Charming Rogue make the challenger discard. The other way round, Fergus - Outpost Builder and Gunther - Interior Designer block some good challenges. The bot loses a little strength; no rule is broken and no game gets stuck.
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
