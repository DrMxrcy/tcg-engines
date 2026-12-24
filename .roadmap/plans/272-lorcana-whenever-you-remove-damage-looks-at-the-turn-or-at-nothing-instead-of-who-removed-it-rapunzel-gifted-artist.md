---
id: 272
title: Lorcana: "whenever you remove damage" looks at the turn or at nothing instead of who removed it (Rapunzel - Gifted Artist, Grand Pabbie, Isabela Madrigal - Caring Cultivator)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 272: Lorcana: "whenever you remove damage" looks at the turn or at nothing instead of who removed it (Rapunzel - Gifted Artist, Grand Pabbie, Isabela Madrigal - Caring Cultivator)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. Rapunzel 002-019 and Grand Pabbie 002-148 miss your own healing on the opponent's turn; Isabela 012-019 gains lore when the opponent heals your character. A source filter (sourceController: "you") fits all three.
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
