---
id: 35
title: Lorcana: return or play-for-free choices with cost 2 or less are refused (Woody - Helping a Friend, Woody - Jungle Guide, Lyle Rourke - Crystallized Commander)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 35: Lorcana: return or play-for-free choices with cost 2 or less are refused (Woody - Helping a Friend, Woody - Jungle Guide, Lyle Rourke - Crystallized Commander)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:**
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
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** Three "you may return / play a character with cost 2 or less" choices were refused (`CHOOSE p1.discard[0] yes` / `CHOOSE p1.hand[0] yes`: no option): Woody - Helping a Friend HANG ON! (choose one; if you have another Toy, both), Woody - Jungle Guide LET'S GET MOVIN' (quest: draw, then may play cost ≤2 for free), Lyle Tiberius Rourke - Crystallized Commander PLAN'S CHANGED (mill 2, then may return an action cost ≤4 from discard). Prove whether the engine fails to offer a legal card or the audit's index was stale (draw/mill moves indexes), and fix any real fault, including the "choose both instead" rule for Woody.
- **Out of scope:** other play-for-free cards unless they share a proven root cause.

## 🏗️ Architectural Blueprint
- **Files to read:** `013/characters/001-woody-helping-a-friend.ts` (+ P3 060 promo), `012/characters/015-woody-jungle-guide.ts` (+ P3 053/054), `012/characters/103-lyle-tiberius-rourke-crystallized-commander.ts` (+ epic 214) and their tests; the optional-choice and play-for-free paths (`play-card.ts`, high-risk).
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`

## ✅ Acceptance
- **Passes when:** Woody - Helping a Friend without another Toy offers one mode; with another Toy both happen; each "may" can be declined
- **Passes when:** Woody - Jungle Guide after the draw offers every cost-≤2 character in hand (including the drawn one) to play for free
- **Passes when:** Lyle Rourke after milling offers every action of cost ≤4 in the discard, including a milled one
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-cost-two-return-or-play-choices` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Reproduce each of the three through the real move path, choosing a card that exists after the draw/mill. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). -> target: card test files
- [ ] Step 2: Root cause for any real failure; check the promo/epic printings share the definition (REF-28 equivalence) -> target: ruling on this item
- [ ] Step 3: Fix and make the tests pass -> target: card files or play-card / resolver
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-cost-two-return-or-play-choices`
- [ ] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09 repro (repro/bot/b3235.test.ts): cost<=2 return/play choices resolve correctly in the engine; app harness gap. Close as not-a-bug.
