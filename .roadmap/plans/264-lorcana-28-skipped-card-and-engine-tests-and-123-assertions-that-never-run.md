---
id: 264
title: Lorcana: 28 skipped card and engine tests and 123 assertions that never run
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 264: Lorcana: 28 skipped card and engine tests and 123 assertions that never run
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the plan 249 review, .roadmap/notes/review-2026-12-22/v0.8.3-uncovered-parts.md. "Tests that cannot fail". Rewrite the stale ones and enable the rest; one skip hid the Maleficent - Formidable Queen bug.
- **Expected:** Every test runs and asserts something, or says why it cannot.
- **Repro steps:** Run the skipped tests: 5 card, 1 engine and 8 simulator tests failed.

## 🩺 Root Cause
- **Culprit:** Tests written for old behaviour or with too small a deck; assertions behind an `if` that is never true. One card was wrong: Television Set (`008/items/178-television-set.ts`) had `revealAll: true`, so every player saw the card it lets you look at. A private look also stayed open for four moves (`core/runtime/zone-operations.ts`).
- **Why:** A skipped or guarded test reports nothing, so nobody saw that it had gone stale.

## ✅ Acceptance
- **Passes when:** the skipped card, engine and rules tests run and pass, or are listed below with the reason
  > accepted: 2026-12-24 Television Set and private-look cases no longer reproduce; 44 skip or todo lines were removed (made real, or deleted where no card needs the test) and 5 `it.todo` remain in those files; 11 dead assertions run again. Left on purpose: 3 event-log-scroll UI tests (upstream hard-codes the functions), debug_replay (opt-in), and it.todo rules with a reason
- **Passes when:** the Television Set and private-look tests fail on the old code and pass on the fix
  > accepted: 2026-12-24 Reverted sources: zone-operations test 1 fail, Television Set 2 fail; with the fix all pass
- **Fails if:** a public reveal ends before its time, or a suite that was green fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Unskipped run before edits: 5 card, 1 engine, 8 simulator failures (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: e8abd8edc: Television Set data and private-look expiry fixed; tests corrected (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: Self-reviewed. engine 1920 pass, 0 fail; cards 12232 pass, 0 fail; adapter 54 pass, 0 fail; types, lint and format clean (fivem, 7470e0dac). Simulator suite 1614 pass, 13 fail, all older than v0.8.4 (filed for v0.8.5) (2026-12-24)
