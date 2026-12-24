---
id: 245
title: Lorcana: the printings of Winnie the Pooh - Hunny Wizard have different traits
type: bug
version: 0.8.3
status: done
created: 2026-12-23
---

# 🐛 Plan 245: Lorcana: the printings of Winnie the Pooh - Hunny Wizard have different traits
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** LOW. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** The set 2 printing lacks Hunny; both set 9 printings have it. No official source found yet.
- **Expected:** Both printings follow the current official text.
- **Repro steps:** Compare 002/059 with 009/041 and 009/227.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/cards/002/characters/059-*
- **Why:** Unknown until an official source settles it. Close without a change if none exists.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 all printings of Winnie the Pooh - Hunny Wizard now have the Hunny trait.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 printings-share-classifications.test.ts reports the difference on the old card and passes on 0ed97b271.
- **Fails if:** the trait is changed without a source.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: printings-share-classifications.test.ts reports the difference on the old card and passes on 0ed97b271. (2026-12-24)
- [x] Step 2: Find the official text, then align the printings.
  > evidence: The set 2 printing now carries Hunny. A catalogue test covers every character with several printings. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app 3ed6ab535 on fivem 2026-12-24: engine 1906 pass / 0 fail, cards 12060 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** Source for the trait: Disney's Fabled release notes say printings with the same full name are copies of the same card, and CR 1.1.5 makes the most current card text the official one. The current printing (set 9) has Hunny.
- **Ruling (2026-12-24, agent):** Evidence check on 2026-12-24: printings-share-classifications.test.ts fails on the old card file (one Winnie the Pooh - Hunny Wizard printing without Hunny) and passes on the new one. The source is an inference from CR 1.1.5 (same full name, same card); no erratum was found.
