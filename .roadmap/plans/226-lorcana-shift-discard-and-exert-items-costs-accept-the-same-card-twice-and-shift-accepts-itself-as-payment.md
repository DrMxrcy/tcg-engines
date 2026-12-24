---
id: 226
title: Lorcana: Shift discard and exert-items costs accept the same card twice, and Shift accepts itself as payment
type: bug
version: 0.8.2
status: done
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
  > accepted: 2026-12-23 shift-discard-cost-distinct-cards.test.ts and 154-scrooge-mcduck-resourceful-miser-distinct-items.test.ts: repeated cards and self payment are refused
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-23 at 5b6497aa5 3 Shift tests, 2 Scrooge tests and the Maleficent & Diablo test fail; at f97baf0cf they pass
- **Fails if:** a legal payment is refused.

## 🛠️ Checklist
- [x] Step 1: Add the saved repro test and see it fail
  > evidence: Saved repro tests added; fail at 5b6497aa5 (2026-12-23)
- [x] Step 2: Check count, uniqueness and self in both validators; drop the played card from the candidates.
  > evidence: f97baf0cf: count, uniqueness and self checks; the played card is not offered as payment. The available-moves test expected the Shift card among its own payments and was corrected. Beyond the plan, from the commit security review: ids nested in lists count as the same card, and a card played from the discard cannot pay its own deck-bottom Shift (Maleficent & Diablo with The Horned King - Merciless Master) (2026-12-23)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: fivem at 96f4c1640: engine 1879 pass / 1 fail, cards 12041 pass / 7 fail, server adapter 52 pass / 0 fail; the failure names equal those of 5b6497aa5 (admission test, 7x generate-legacy-card-map). tsc clean for engine, cards and types (the adapter reports only missing modules of the unbuilt agnostic-simulator packages), vp lint and fmt clean on the 46 changed files. Fuzz: 200 of 200 two-player games equal to 5b6497aa5, no stale registry in 60 games with LORCANA_STATIC_REGISTRY_VERIFY=1, 3- and 4-seat Pod gates pass (40 games each). Reviews: independent verifier (sonnet) on the batch, 5 findings, 5 acted on; the changes made after it had only self-review and the automated commit security review. (2026-12-23)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** 2026-12-24: v0.8.2 release review found the same defect in a call site this item missed: Hand-in-the-Box - Sid's Toy, played from the discard under Remember Me, could put itself on the deck bottom to pay for itself. Fixed with a regression test in ink/app be3ef4d2b.
