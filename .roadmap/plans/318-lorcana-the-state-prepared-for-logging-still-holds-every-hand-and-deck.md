---
id: 318
title: Lorcana: the state prepared for logging still holds every hand and deck
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 318: Lorcana: the state prepared for logging still holds every hand and deck
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 19 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. Plan 263 fixed the replay and save filters. core/runtime/security.ts:343 StateSanitizer.forLogging removes the seed but keeps all private zones and the game data.
- **Expected:** A state made for logs names no hidden card.
- **Repro steps:** Sanitize a started game and search it for the hand and deck ids.

## 🩺 Root Cause
- **Culprit:** core/runtime/security.ts:343-353.
- **Why:** Nothing calls this function. It kept every hand and deck, so it was removed.

## ✅ Acceptance
- **Passes when:** no hidden card id is left, or the function is gone
  > accepted: 2026-12-24 rg over the repository: nothing calls the function, and it is removed
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 Not applicable: the function is gone, so there is nothing left to test. check-types and all suites are green without it.
- **Fails if:** an error report loses the public state

## 🛠️ Checklist
- [x] Step 1: Check who calls it; if nothing does, removing it is the fix
  > evidence: rg over the repository: nothing calls it (2026-12-24)
- [x] Step 2: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: Not applicable: the function is gone, so there is nothing left to test. check-types and all suites are green without it. (2026-12-24)
- [x] Step 3: Apply the fix
  > evidence: rg over the repository: nothing calls the function, and it is removed (2026-12-24)
- [x] Step 4: Verify the engine, card and adapter suites and check-types are green on fivem
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
