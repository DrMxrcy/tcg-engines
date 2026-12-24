---
id: 267
title: Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
bugsFound: 326
---

# 🐛 Plan 267: Lorcana: "choose one" offers modes that have no legal target (Jasmine - Royal Seafarer, Little John - Sir Reginald)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found while fixing plan 249 step 9, reproduced with Jasmine. isEffectCurrentlyLegal in composed-effect-resolver.ts returns true for every effect type except discard, return, put-on-bottom, banish and pay-cost, so a mode such as "chosen opposing character gains Reckless" counts as legal with no opposing character. Its controller can pick it to avoid exerting or damaging their own character (CR 1.7.7). A "choose one" inside an optional or pay-cost is not checked in the bag either (Anna - Diplomatic Queen, banish with no damaged character: the ink is paid for nothing).
- **Expected:** A mode that has no card to choose can't be picked while another can (CR 1.7.7); an "or" takes the possible side (CR 6.1.5.2).
- **Repro steps:** Play Jasmine - Royal Seafarer with no opposing character and pick Reckless.

## 🩺 Root Cause
- **Culprit:** `deriveLegalChoiceIndices` (selection-context.ts) and `isEffectCurrentlyLegal` (composed-effect-resolver.ts).
- **Why:** An empty target prompt has a minimum of 0, so it counted as satisfied, and most effect types were never checked.

## ✅ Acceptance
- **Passes when:** A mode that has no card to choose can't be picked while another can (CR 1.7.7); an "or" takes the possible side (CR 6.1.5.2).
  > accepted: 2026-12-24 On the code before the fix: 5 of 6 fail (Jasmine twice, Little John, Anna, Make the Potion); on the fix 6 pass
- **Passes when:** Six tests in choose-one-legal-modes.test.ts. An action with no legal mode can still be played.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: On the code before the fix: 5 of 6 fail (Jasmine twice, Little John, Anna, Make the Potion); on the fix 6 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 147b47e98. `deriveLegalChoiceIndices` (selection-context.ts) and `isEffectCurrentlyLegal` (composed-effect-resolver.ts). (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
