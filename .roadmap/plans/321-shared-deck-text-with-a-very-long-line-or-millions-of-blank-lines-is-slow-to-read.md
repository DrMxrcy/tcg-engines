---
id: 321
title: Shared: deck text with a very long line or millions of blank lines is slow to read
type: bug
version: 0.8.6
status: done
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
- **Why:** The simulator package still had the old pattern, which tries every opening bracket again, and no limits. The Lorcana copy skipped blank lines before it counted them and split the whole text first.

## ✅ Acceptance
- **Passes when:** the three inputs end quickly with an error entry in both copies
  > accepted: 2026-12-24 tests for an endless line, a quantity no deck needs and more than 1,000 lines, blank ones too, end with an error entry in both copies
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 4 and 2 tests fail on the old code, all pass on the fix
- **Fails if:** a deck list of another game that reads today is refused

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
  > evidence: deck-list-parse.test.ts in both packages: 4 tests fail on the old simulator copy and 2 on the old Lorcana copy (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: commits 87dae7284 and 960eece6e; simulator shared 199 pass, Lorcana shared 114 pass, 0 fail (2026-12-24)
- [x] Step 3: Verify the suites of the package and of every importer are green on fivem
  > evidence: both packages pass; the independent review compared the old and new readers on 400,000 random short texts and found only the refused quantities above 999. No other package imports the simulator copy; suites on fivem at ink/app 224855f6f: engine 2066 pass, cards 12302, server adapter 60, interaction 61, types 78, 0 fail; simulator 1623 pass, 0 fail; type checks clean on every commit (2026-12-24)
