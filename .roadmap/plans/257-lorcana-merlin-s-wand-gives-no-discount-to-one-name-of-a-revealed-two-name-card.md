---
id: 257
title: Lorcana: Merlin's Wand gives no discount to one name of a revealed two-name card
type: bug
version: 0.8.3
status: done
created: 2026-12-24
foundIn: 224
---

# 🐛 Plan 257: Lorcana: Merlin's Wand gives no discount to one name of a revealed two-name card
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** cost-reduction-effect.ts:76 stores the raw name line. Reproduced: reveal two "Flotsam & Jetsam", then "Flotsam" gets no discount although CR 5.2.6.1 makes the names shared.
- **Expected:** Two revealed "Flotsam & Jetsam" discount a card named Flotsam or Jetsam; revealed with a "Flotsam" only Flotsam is discounted.
- **Repro steps:** Reveal two Flotsam & Jetsam with Merlin's Wand, then play a card named Flotsam.

## 🩺 Root Cause
- **Culprit:** `getChosenCardName` in cost-reduction-effect.ts
- **Why:** It stored the printed name line, which no one-name card has. It now stores every name the revealed cards share.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 4 new tests in 066-merlins-wand.test.ts: the first-name and second-name cases fail on the old engine, all pass on the new one
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 4 new tests in 066-merlins-wand.test.ts: the first-name and second-name cases fail on the old engine, all pass on the new one
- **Fails if:** a name only one of the revealed cards has gets the discount.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 4 new tests in 066-merlins-wand.test.ts: the first-name and second-name cases fail on the old engine, all pass on the new one (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 059163204 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: full suites on fivem at 059163204: engine 1907 pass / 0 fail, cards 12069 / 0, adapter 53 / 0; types 0 errors; format and lint clean (2026-12-24)
