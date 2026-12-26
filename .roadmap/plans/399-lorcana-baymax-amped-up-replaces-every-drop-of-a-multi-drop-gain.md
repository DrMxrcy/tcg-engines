---
id: 399
title: Lorcana: Baymax - Amped Up replaces every drop of a multi-drop gain
type: bug
version: 0.8.11
status: planned
created: 2026-12-26
---

# 🐛 Plan 399: Lorcana: Baymax - Amped Up replaces every drop of a multi-drop gain
> Type: bug · Target: v0.8.11

## 🔍 Symptom & Reproduction
- **Observed:** Higitus Figitus gives 3 ink drops and the engine offers Supercharge once for each drop, so all 3 can be replaced. RAV_Kyle, 2026-11-04 (message 1567646696606011594 on the official Discord; question: https://discord.com/channels/1144046303437930636/1561775028058460191): under the current rules it replaces one drop of a multi-drop gain, so the player gets 1 card from the deck in the inkwell and 2 drops. CR 6.5.5 and 6.5.8: one chance per event, also with two copies of Baymax. Expected: one offer per gain, whatever its size; declining it gives all the drops. The test "offers a separate replacement for every drop of a three-drop gain" in 158-baymax-amped-up.test.ts pins the wrong result and has to change; also check the "last deck card" test next to it. Ravensburger will change this to all drops in the next rules release: change it back only when that release is in effect.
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

## ⚖️ Rulings

- **Ruling (2026-12-26, owner):** Follow the rules that are in effect now: Baymax - Amped Up replaces one drop of a multi-drop gain. Switch to all drops when the next rules release takes effect. In general, the engine follows the current rules, not announced changes.
