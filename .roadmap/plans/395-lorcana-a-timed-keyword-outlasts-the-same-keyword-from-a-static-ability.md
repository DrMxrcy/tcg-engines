---
id: 395
title: Lorcana: a timed keyword outlasts the same keyword from a static ability
type: bug
version: 0.8.11
status: planned
created: 2026-12-25
---

# 🐛 Plan 395: Lorcana: a timed keyword outlasts the same keyword from a static ability
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** A character has Rush this turn (White Rabbit's Pocket Watch) and so Evasive from Peter Pan's Shadow - Not Sewn On. Pegasus - Cloud Racer then gives Evasive until the start of your next turn. The engine keeps Evasive during the opponent's turn, in either order of play. CR 8.1.2: the keyword with the longer duration applies and the other ceases to exist. RAV_Kyle, 2026-10-08 (https://discord.com/channels/1144046303437930636/1557815733805908039): the static one has no end, so it is the longer one; the timed one is gone, and Evasive ends together with Rush. Same rule for Ward from Hiro Hamada - Armor Designer and Scrooge McDuck - Reformed Ebenezer (https://discord.com/channels/1144046303437930636/1549142698835836958). Confirmed with a probe on ink/app aedd75d77 (v0.8.10).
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
