---
id: 266
title: Lorcana: declining a chosen player's "you may" drops the later steps of the ability
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 266: Lorcana: declining a chosen player's "you may" drops the later steps of the ability
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.3 review of plan 231, with a mock card only: composed-effect-resolver.ts:1293-1323 does not pass afterDecline. No printed card has this shape.
- **Expected:** Declining a chosen player's "you may" skips only that part.
- **Repro steps:** Mock item: "chosen player may deal 2 damage. Gain 1 lore." Decline at the player prompt: no lore.

## 🩺 Root Cause
- **Culprit:** `maybeSuspendForChosenPlayerSelection` in composed-effect-resolver.ts.
- **Why:** The prompt did not carry the steps that follow a decline.

## ✅ Acceptance
- **Passes when:** Declining a chosen player's "you may" skips only that part.
  > accepted: 2026-12-24 With the old composed-effect-resolver.ts: 4 pass, 1 fail (the new test); on the fix 5 pass
- **Passes when:** One new test in decline-staged-target-prompt.test.ts.
  > accepted: 2026-12-24 fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean
- **Fails if:** a card without this wording changes behaviour, or any suite test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: With the old composed-effect-resolver.ts: 4 pass, 1 fail (the new test); on the fix 5 pass (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 147b47e98. `maybeSuspendForChosenPlayerSelection` in composed-effect-resolver.ts. (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem ~/bld84 at ink/app 147b47e98: types clean, engine 1916 pass 0 fail, cards 12187 pass 0 fail, server adapter 54 pass 0 fail, format and lint clean (2026-12-24)
