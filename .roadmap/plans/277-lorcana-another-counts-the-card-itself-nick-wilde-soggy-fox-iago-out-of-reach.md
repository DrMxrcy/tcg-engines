---
id: 277
title: Lorcana: "another" counts the card itself (Nick Wilde - Soggy Fox, Iago - Out of Reach)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 277: Lorcana: "another" counts the card itself (Nick Wilde - Soggy Fox, Iago - Out of Reach)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 006-148 has no excludeSelf, so his own Support counts; 008-195 counts 2 exerted characters including himself.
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
