---
id: 241
title: Lorcana: deck-list text parsing has no quantity limit and a slow pattern
type: bug
version: 0.8.3
status: done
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
  > accepted: 2026-12-24 "999999999 Elsa" and a line of 40,000 open brackets are both handled at once.
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 deck-list-parse.test.ts fails on the old parser (3 failures, one line took 13.4 s) and passes on fbb1e2a93.
- **Fails if:** a normal deck list is refused.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test and see it fail; close the item if it cannot fail
  > evidence: Reproduction test seen failing on the old code: deck-list-parse.test.ts fails on the old parser (3 failures, one line took 13.4 s) and passes on fbb1e2a93. (2026-12-24)
- [x] Step 2: Cap line length, line count and quantity; replace the pattern.
  > evidence: Limits are 300 characters per line, 1,000 lines and 999 copies; normal lists parse as before. (2026-12-24)
- [x] Step 3: Run the engine, card and adapter suites, types and lint on fivem; no new failures
  > evidence: Full run of ink/app b339323fa on fivem 2026-12-24: engine 1902 pass / 0 fail, cards 12051 / 0, server adapter 53 / 0, check-types 0 errors, vp fmt and lint clean. (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** The copy of the parser in the agnostic simulator is left alone: it has its own behaviour for the other games and Lorcana does not import it.
