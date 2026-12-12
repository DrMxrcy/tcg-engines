---
id: 39
title: Lorcana: mulligan (alterHand) never shuffles the deck, accepts duplicate card ids, and lets one player alter the other's hand
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 39: Lorcana: mulligan (alterHand) never shuffles the deck, accepts duplicate card ids, and lets one player alter the other's hand
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** alterHand never shuffles the deck after a mulligan, accepts the same card id twice (hand grows to 8), and lets one player alter the other player's hand.
- **Expected:** CR 2.2.2.3: a player who altered 1 or more cards shuffles their deck; repeated ids and another player's hand are refused.
- **Repro steps:** Audit `repro/triggers/t4.test.ts` (a), (b), (c); engine test `runtime-moves/moves/setup/alter-hand.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/moves/setup/alter-hand.ts` validate and execute.
- **Why:** execute moved the cards to the bottom and redrew without a shuffle; validate checked each id is in hand (so duplicates pass) and never compared the sender with args.playerId.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-39 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-39: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (0a0c9b4a2)
- **Fails if:** a keep (no cards altered) consumes RNG or changes the deck, the app's own-seat mulligan is refused, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: alter-hand.test.ts on 6de59de1: 10 pass / 5 fail (duplicate id x2, NOT_OWN_HAND x2, no shuffle); audit t4 3 KNOWN-FAIL BUG-39 on 78dab91a0 and 7c66366eb (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-mulligan-shuffle-and-input-checks 35b5fe663: setup + automation + project-board + pass-turn 136 pass 0 fail; tsc 0; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1378 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 2.2.2.3: a player who altered their hand shuffles their deck; the engine leaves mulliganed cards at the bottom in a known order (every game with a mulligan). Duplicate ids in cardsToMulligan pass validation and draw an extra card (hand 8). args.playerId is not compared with the sender, so P1 can spend P2's mulligan. Three rules, one move: one fix branch per rule.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/setup/alter-hand.ts:36-100`, `flow/runtime-flow-config.ts:47-70`; check the app socket path `src/lib/socket/game/mulligan.ts` (read-only) for whether it already pins playerId (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t4.test.ts (a, b, c)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** after a mulligan of N≥1 cards the deck order is shuffled with the seeded RNG (replay stays deterministic)
- **Passes when:** cardsToMulligan with a repeated id is refused; hand is 7 after any legal mulligan
- **Passes when:** alterHand with args.playerId ≠ sender is refused
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-mulligan-shuffle-and-input-checks` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: t4 (a)(b)(c) KNOWN-FAIL BUG-39 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: alter-hand.ts validate/execute; no card shares it; all engine callers send their own id (mulliganByInstance, move-adapter, test engine); app mulligan.ts sends playerId = sender (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-mulligan-shuffle-and-input-checks`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-mulligan-shuffle-and-input-checks 35b5fe663: setup + automation + project-board + pass-turn 136 pass 0 fail; tsc 0; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1378 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 0a0c9b4a2 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause in alter-hand.ts: no shuffle after the redraw (CR 2.2.2.3), per-id hand check let repeated ids through, sender not compared with args.playerId. Fix: shuffle with the seeded runtime RNG when >=1 card altered; DUPLICATE_CARD and NOT_OWN_HAND refusals. All three rules in one commit (one move); split before any upstream PR. App note: games with a non-empty mulligan replay to a different deck order after the pin moves.
