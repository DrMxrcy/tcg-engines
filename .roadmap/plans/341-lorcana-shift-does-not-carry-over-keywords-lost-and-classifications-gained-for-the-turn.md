---
id: 341
title: Lorcana: Shift does not carry over keywords lost and classifications gained for the turn
type: bug
version: 0.8.6
status: done
created: 2026-12-24
foundIn: 299
---

# 🐛 Plan 341: Lorcana: Shift does not carry over keywords lost and classifications gained for the turn
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Read in the code, not reproduced. state/shift-stack.ts moves the temporary effects of the character shifted onto, but not temporaryLostKeywords, temporary classifications and temporaryKeywordPayloads. CR 8.10.5 has the shifted character keep the effects that apply.
- **Expected:** The shifted character keeps every temporary effect of the character under it, also of the second character of a Duo Shift, and gives them back when a temporary Shift ends (CR 8.10.5).
- **Repro steps:** Give a character a lost keyword, a classification and a keyword with a payload for the turn, then Shift onto it.

## 🩺 Root Cause
- **Culprit:** runtime-moves/state/shift-stack.ts attachShiftStack, attachAdditionalShiftTarget and detachTemporaryShiftTopCard.
- **Why:** Each function had its own list of fields to copy, and the lists missed lost keywords, classifications and keyword payloads. The second character of a Duo Shift gave nothing.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 a lost keyword, a classification and a keyword with a payload move to the shifted character and back when a temporary Shift ends (shift-stack.test.ts)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 both tests fail on the old code and pass on the fix
- **Fails if:** an effect that ended before the Shift comes back, or an effect of one character is counted twice.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: shift-stack.test.ts: the tests for a Shift and for a Duo Shift fail on the old code (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commit 12337886b: one list of temporary effects for every way onto and off a stack (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** An effect on both characters under a Duo Shift stays twice, once from each character (CR 8.10.5 keeps the effects that apply to the character shifted onto). The rules have no example for this case.
- **Ruling (2026-12-25, owner):** Confirmed: effects on both characters are kept and add up. The official Discord server says the same for Challenger +2 and +3 under a Duo Shift (2026-09-16, citing CR 8.10.5). How two effects without a number and with different end times combine is still open there.
- **Ruling (2026-12-25, agent):** Correction: the case called open above is settled by CR 8.1.2 (2.3.0). Of two copies of a keyword without a number, the longer one applies. The engine does this (non-stacking-keyword-duration.test.ts).
