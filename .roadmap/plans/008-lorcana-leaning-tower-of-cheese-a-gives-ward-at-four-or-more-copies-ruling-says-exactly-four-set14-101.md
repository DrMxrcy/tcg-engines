---
id: 8
title: Lorcana: Leaning Tower of Cheese-a gives Ward at four or more copies, ruling says exactly four (set14-101)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 8: Lorcana: Leaning Tower of Cheese-a gives Ward at four or more copies, ruling says exactly four (set14-101)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Leaning Tower of Cheese-a (set14-101) EXTRA CHEESY gives your items Ward with four or more copies in play; a fifth copy keeps it on.
- **Expected:** exactly four copies. Set 14 ruling: "No. You must have exactly 4 copies" (app note `.roadmap/notes/2026-11-11-sweep-3/rules-set14.md`).
- **Repro steps:** play five copies, check Ward on items. App known-wrong entry `set14-101` (mode unsimulated), evidence test `src/lib/engine/cards/__tests__/known-wrong-6de59de1.test.ts`.

## 🩺 Root Cause
- **Culprit:** upstream `014/items/101-leaning-tower-of-cheese-a.ts` compares the copy count with `"gte"` 4.
- **Why:** comparator should be equality. Earlier the app's overlay copy said "exactly four"; upstream's version took over when the pin moved.

## ✅ Acceptance
- **Passes when:** the repro above gives the printed-card outcome on a fix branch cut from upstream main (6de59de1 or newer)
  > accepted: 2026-12-03 6a1ba8de8: four copies give your items Ward; a fifth copy removes it; banishing the fifth restores it
- **Passes when:** the new regression test fails on unfixed code and passes on the fix
  > accepted: 2026-12-03 two updated tests fail on 6de59de1c (15 pass 2 fail), pass on fix (17 pass 0 fail)
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the 29 card and 2 engine failures already named in the app's RULES.md (#750 exception)
  > accepted: 2026-12-03 cards 10537 pass / 36 fail, engine 1371 / 2 = baseline; 0 new failures
- **Fails if:** a previously green card test or engine test goes red, or the change touches more than the one rule

- **Retire:** once on the app's pin, delete the `set14-101` known-wrong entry (app side, via its merge queue).
  > accepted: 2026-12-03 deferred to the app (owns pin and known-wrong.ts); handoff note 2026-12-04-bug8-leaning-tower-app-handoff.md
## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: 014/items/101-leaning-tower-of-cheese-a.test.ts
  > evidence: fix/lorcana-leaning-tower-exactly-four 6a1ba8de8: five-copy tests updated to the ruling fail on 6de59de1c (15 pass 2 fail, hp bun) (2026-12-03)
- [x] Step 2: Apply the fix on a branch cut from upstream main -> target: 014/items/101-leaning-tower-of-cheese-a.ts
  > evidence: 6a1ba8de8: EXTRA CHEESY comparison gte -> eq. hp: Tower tests 17 pass 0 fail; cards check-types 0; vp lint/fmt clean; applies to stack febf86cc6. Review: self spec + quality pass (one-token data fix; operator-utils.ts handles "eq"); no independent reviewer. (2026-12-03)
- [x] Step 3: Verify: Lorcana card suite and engine suite (bun) show no failure beyond the 29 + 2 already named
  > evidence: hp bun suites on 6a1ba8de8: cards 10537 pass / 36 fail, engine 1371 / 2 = baseline; comm: 0 new, 0 gone. (2026-12-03)

## ⚖️ Rulings

- **Ruling (2026-12-03, claude):** Rule source: Set 14 ruling quoted in the app note .roadmap/notes/2026-11-11-sweep-3/rules-set14.md: Leaning Tower of Cheese-a with more than 4 copies in play: "No. You must have exactly 4 copies". Two upstream tests asserted Ward at five copies; they encode the wrong rule and are updated with the fix (not a regression).
