---
id: 276
title: Lorcana: five cards offer the wrong side or type of target (Promising Lead, Daisy Duck - Trendy Traveler, Ursula - Deal Maker, Tanana, Pluto - Rescue Dog)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 276: Lorcana: five cards offer the wrong side or type of target (Promising Lead, Daisy Duck - Trendy Traveler, Ursula - Deal Maker, Tanana, Pluto - Rescue Dog)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (card text against data), reproduced on fivem at ink/app 890e74980. Read the card text and the rule again before fixing. 010-162, 012-115 and 012-161 refuse an opposing character though the text says "chosen character"; 005-156 refuses a location; 009-016 and 004-020 can heal an opposing character though the text says "of yours".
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
