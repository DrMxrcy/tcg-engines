---
id: 226
title: Lorcana: Shift discard and exert-items costs accept the same card twice, and Shift accepts itself as payment
type: bug
version: 0.8.2
status: planned
created: 2026-12-23
---

# 🐛 Plan 226: Lorcana: Shift discard and exert-items costs accept the same card twice, and Shift accepts itself as payment
> Type: bug · Target: v0.8.2

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** [x, x] pays "discard 2", the Shift card pays for itself, and one item named four times pays for Scrooge McDuck - Resourceful Miser. Reproduced 2026-12-22.
- **Expected:** The exact number of distinct cards is required, never the card being played.
- **Repro steps:** Play Flotsam & Jetsam - Entangling Eels, Li Shang - Valorous General or Scrooge with repeated IDs.
- **Repro test:** shift-discard-cost-duplicate-self.test.ts, exert-items-duplicate-cost.test.ts in .roadmap/notes/review-2026-12-22/; goes in lorcana-cards/src/cards/004/characters/ and lorcana-cards/src/cards/007/characters/

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/moves/core/play-card.ts:704 and :1869
- **Why:** No uniqueness or self check. The app never sends these fields, so it is not reachable there. getSelectableCostsForShift also offers the Shift card itself.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a legal payment is refused.

## 🛠️ Checklist
- [ ] Step 1: Add the saved repro test and see it fail
- [ ] Step 2: Check count, uniqueness and self in both validators; drop the played card from the candidates.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
