---
id: 321
title: Shared: deck text with a very long line or millions of blank lines is slow to read
type: bug
version: 0.8.6
status: planned
created: 2026-12-24
---

# 🐛 Plan 321: Shared: deck text with a very long line or millions of blank lines is slow to read
> Type: bug · Target: v0.8.6

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 14 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. The agnostic-simulator deck-list-parse.ts still has the old pattern and no limits. The Lorcana copy has limits, but blank lines are skipped before the line limit and the text is split first.
- **Expected:** Both copies have the same limits.
- **Repro steps:** "1 " with 200,000 opening brackets; five million blank lines; 999999999 copies.

## 🩺 Root Cause
- **Culprit:** deck-list-parse.ts in both shared packages.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the three inputs end quickly with an error entry in both copies
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a deck list of another game that reads today is refused

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the suites of the package and of every importer are green on fivem
