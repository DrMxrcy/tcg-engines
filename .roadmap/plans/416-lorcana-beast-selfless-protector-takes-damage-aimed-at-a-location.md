---
id: 416
title: Lorcana: Beast - Selfless Protector takes damage aimed at a location
type: bug
version: 0.8.12
status: done
created: 2026-12-31
foundIn: 411
---

# 🐛 Plan 416: Lorcana: Beast - Selfless Protector takes damage aimed at a location
> Type: bug · Target: v0.8.12

## 🔍 Symptom & Reproduction
- **Observed:** Release review of v0.8.12, by reading: the redirect in replacement-effects.ts checks the owner of the damaged card, not that it is a character. Beast takes the damage of a challenge against his player's location. Older than v0.8.12.
- **Expected:** Damage to a location stays on the location. Beast's card says "one of your other characters".
- **Repro steps:** Challenge a location whose player also has Beast - Selfless Protector in play, or play Ba-Boom! on it.

## 🩺 Root Cause
- **Culprit:** the redirect of `replacement-effects.ts`.
- **Why:** It checked who owns the damaged card, but not that the card is a character.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-31 A challenge and Ba-Boom! both leave the damage on the location and none on Beast.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-31 Both tests fail on the 3c37dcf76 engine and pass on 778ef11ce.
- **Fails if:** damage to a character no longer goes to Beast.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 172-beast-selfless-protector.test.ts: the challenge and the Ba-Boom! test fail on the 3c37dcf76 engine (location has 0 damage). (2026-12-31)
- [x] Step 2: Apply the fix
  > evidence: 778ef11ce. Found by the independent release review; the fix itself was self-reviewed. (2026-12-31)
- [x] Step 3: Verify suite is green
  > evidence: Full run on c51dac4fb (fivem): engine 2132 pass / 0 fail, cards 12516 / 0, server-adapter 60 / 0, interaction 61 / 0, types 79 / 0, simulator 1619 / 0, type checks clean. Random real-card games: 300 from 140000, clean. Bot games: 100 with 2 players and 40 with 4 play out the same as on 3c37dcf76, no issues. Audit repro: the same 8 known failures. (2026-12-31)
