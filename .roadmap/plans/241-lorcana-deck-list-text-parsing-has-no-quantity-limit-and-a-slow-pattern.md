---
id: 241
title: Lorcana: deck-list text parsing has no quantity limit and a slow pattern
type: bug
version: 0.8.3
status: planned
created: 2026-12-23
---

# 🐛 Plan 241: Lorcana: deck-list text parsing has no quantity limit and a slow pattern
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Severity:** MEDIUM. Found by the 2026-12-22 adversarial review (.roadmap/notes/review-2026-12-22/).
- **Observed:** "999999999 Elsa" builds that many entries; 40,000 open brackets took 3.4 seconds.
- **Expected:** Oversized input is refused quickly.
- **Repro steps:** Parse those two lines.

## 🩺 Root Cause
- **Culprit:** shared/src/deck-list-parse.ts:16, :23, :67
- **Why:** No caps and a quadratic regular expression. The app does not import the parser.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a normal deck list is refused.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
- [ ] Step 2: Cap line length, line count and quantity; replace the pattern.
- [ ] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
