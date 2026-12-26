---
id: 348
title: Lorcana: Mim's Malice is refused when John Smith is the character the damage moves to
type: bug
version: 0.8.5
status: done
created: 2026-12-24
foundIn: 304
---

# 🐛 Plan 348: Lorcana: Mim's Malice is refused when John Smith is the character the damage moves to
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Found by the v0.8.5 release review. playCard with {kind: "move-damage", from: [own character], to: [John Smith]} gives TARGET_DO_YOUR_WORST_RESTRICTION, because the from part is checked alone. He is chosen, so the play is legal (CR 6.7.3.3).
- **Expected:** The play is accepted when John Smith is one of the chosen characters, and refused when he is left out.
- **Repro steps:** Play Mim's Malice with targets {kind: "move-damage", from: [your damaged character], to: [John Smith]}.

## 🩺 Root Cause
- **Culprit:** runtime-moves/moves/core/play-card.ts, the check of each part of a damage move.
- **Why:** each part was checked alone against the rule that he must be chosen, so the part from your own character looked like it left him out.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 bun test on fivem at ink/app 3682057ca: the Mim's Malice tests pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 061-mims-malice.test.ts: 1 fail at e78bcd69e, 0 fail at 3682057ca
- **Fails if:** the damage can move to another character while John Smith could be chosen

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 061-mims-malice.test.ts: 1 fail at e78bcd69e (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: the Mim's Malice tests pass at 3682057ca (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 3682057ca: engine 2035 pass, cards 12290, server adapter 59, interaction 61, types 78, simulator 1621, 0 fail. Reviewed by an independent verifier (different model), no regression found. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-25, agent):** Overturned in part: RAV_Kyle (2026-02-20) says John Smith must be the source of moved damage, so own to John Smith is not allowed. BUG-390 changes the Mim's Malice test.
