---
id: 271
title: Lorcana: the second half of "do A to do B" happens when A cannot be done (Hades - Ruthless Tyrant and three more)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 271: Lorcana: the second half of "do A to do B" happens when A cannot be done (Hades - Ruthless Tyrant and three more)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. CR 6.1.5.1. Hades 008-048 draws 2 with no other character to damage. Madame Medusa 008-047 returns a character with no damage paid (prompt path, not the one fixed in plan 249). Goofy - Set for Adventure 009-074 draws with nobody to move. Tinker Bell - Insistent Fairy 008-136: a second copy gains 2 lore from a character that is already exerted (exert-effect.ts:28).
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
