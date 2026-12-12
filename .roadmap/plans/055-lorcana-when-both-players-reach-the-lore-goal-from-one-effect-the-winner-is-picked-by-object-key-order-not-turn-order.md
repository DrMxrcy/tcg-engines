---
id: 55
title: Lorcana: when both players reach the lore goal from one effect, the winner is picked by object key order, not turn order
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 55: Lorcana: when both players reach the lore goal from one effect, the winner is picked by object key order, not turn order
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** When one effect brings both players to the lore goal, the winner is whoever is listed first in G.lore, not decided by turn order.
- **Expected:** CR 1.8.4: each player's results occur in turn order; set notes (Donald Duck - Flustered Sorcerer Q&A, unofficial) start from the active player.
- **Repro steps:** Audit `repro/triggers/t7.test.ts`; `runtime-moves/state/game-state-check.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/state/game-state-check.ts` checkLoreWinCondition (~108).
- **Why:** It iterated Object.entries(G.lore).

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-55 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-55: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (198897590)
- **Fails if:** a single player reaching the goal changes outcome, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: game-state-check tests on 6de59de1: 18 pass 3 fail (Expected player_two Received player_one) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-lore-win-tie-turn-order ac73e41a7: game-state-check 21 pass; turn/concede engine 38 pass; I2I/Donald/Snowball Fight cards 41 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1374 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 1.8.4: results occur in turn order. game-state-check returns the first entry of G.lore. Needs a ruling on what "in turn order" decides for a tie before changing code.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/state/game-state-check.ts:113-118` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/triggers/t7.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** ruling recorded from the Comprehensive Rules (and any official ruling)
- **Passes when:** engine result matches the ruling, by test
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-lore-win-tie-turn-order` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: t7 KNOWN-FAIL BUG-55 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: CR 1.8.4 turn order from the active player; only multi-player lore effects (I2I) and Donald Duck threshold drops reach a tie (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-lore-win-tie-turn-order`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-lore-win-tie-turn-order ac73e41a7: game-state-check 21 pass; turn/concede engine 38 pass; I2I/Donald/Snowball Fight cards 41 pass; tsc 0/0; vp fmt --check 0; review: parent self-review of the diff (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1374 pass / 2 fail, cards 10537 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 198897590 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Rules: CR 1.8.4 says simultaneous results occur "in turn order"; CR 2.1.3 defines turn order from the starting player, but the Archazia's Island set notes (Donald Duck - Flustered Sorcerer Q&A, marked unofficial in the skill references) say "whichever is first in turn order starting from the active player", matching CR 6.7.5 and 7.7.4 (active player first). Implemented: active player first, then turn order. Owner may want to confirm this reading before an upstream PR. Fix: checkLoreWinCondition takes optional turn order (active player via resolveTurnOwnerId, ctx.playerIds); runtime-flow-config passes it. Left: runtime-flow-config.ts:267 ended-without-winner fallback still uses Object.keys(lore)[0].
