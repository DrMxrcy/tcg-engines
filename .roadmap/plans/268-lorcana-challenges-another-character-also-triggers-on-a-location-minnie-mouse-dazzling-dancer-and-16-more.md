---
id: 268
title: Lorcana: "challenges another character" also triggers on a location (Minnie Mouse - Dazzling Dancer and 16 more)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 268: Lorcana: "challenges another character" also triggers on a location (Minnie Mouse - Dazzling Dancer and 16 more)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. Cards: 005-126, 010-119, 012-132, 013-130, 013-120, 005-122, 007-123, 013-129, 004-121, 004-135, 004-131, 007-139, 007-141, 004-92, 007-26, 007-94, 007-134. A location is not a character (CR 4.6.1, 4.6.8). Cause: the triggers have neither a defender nor defender-is-character; triggered-abilities/index.ts:1326-1338 checks for a character only when defender is present. Goofy - Super Goof has it and is right.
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
