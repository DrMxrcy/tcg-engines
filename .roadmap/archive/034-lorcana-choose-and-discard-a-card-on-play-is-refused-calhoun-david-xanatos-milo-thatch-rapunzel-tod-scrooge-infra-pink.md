---
id: 34
title: Lorcana: "choose and discard a card" on play is refused (Calhoun, David Xanatos, Milo Thatch, Rapunzel, Tod, Scrooge, Infra-Pink Specs)
type: bug
version: 0.1.1
status: planned
created: 2026-12-09
---

# 🐛 Plan 34: Lorcana: "choose and discard a card" on play is refused (Calhoun, David Xanatos, Milo Thatch, Rapunzel, Tod, Scrooge, Infra-Pink Specs)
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
- **Core objective:** Seven on-play "choose and discard a card" abilities were refused by the engine in the app's audit (`CHOOSE p1.hand[1]: no option the engine offered matches the choice`): Calhoun - Battle-Tested, David Xanatos - Steel Clan Leader, Milo Thatch - Getting His Hands Dirty, Rapunzel - Tower Defender (optional discard as a cost for an effect) and Tod - Clever Fox, Scrooge McDuck - S.H.U.S.H. Agent, Infra-Pink Ultra Scan Specs (draw, then discard). The audit may have used a stale hand index after the played card left the hand or a card was drawn. Prove it either way for both shapes, and fix any real engine fault.
- **Out of scope:** discard effects that are not on play.

## 🏗️ Architectural Blueprint
- **Files to read:** `007/characters/036-calhoun-battle-tested.ts`, `010/characters/184-david-xanatos-steel-clan-leader.ts`, `012/characters/082-milo-thatch-getting-his-hands-dirty.ts` (+ enchanted 230), `013/characters/080-rapunzel-tower-defender.ts`, `013/characters/081-tod-clever-fox.ts` (no test file today), `010/characters/089-scrooge-mcduck-shush-agent.ts` (+ P3 promo), `011/items/201-infra-pink-ultra-scan-specs.ts`; the discard-choice path in the resolver.
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md` and the outcome ledgers in the app (read-only).

## ✅ Acceptance
- **Passes when:** for each of the 7 cards a test plays it through the real move, the engine offers every card in hand (after any draw) as a discard choice, the chosen card goes to the discard and the follow-up effect resolves; for the optional ones, declining discards nothing and skips the effect
- **Passes when:** Tod - Clever Fox has a test file
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-on-play-choose-and-discard` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Reproduce: one test per shape (Calhoun, Tod) through the real move path, choosing a card that is in hand after the play/draw. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). If only some cards fail, keep just those in scope. -> target: card test files
- [ ] Step 2: Root cause for any real failure; list affected cards -> target: ruling on this item
- [ ] Step 3: Fix, add the missing tests for all 7 cards -> target: resolver or card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-on-play-choose-and-discard`
- [ ] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09 repro (repro/bot/b34.test.ts): choose-and-discard on play resolves correctly in the engine; app harness gap. Close as not-a-bug.
