---
id: 53
title: Lorcana: Peter Pan - Never Land Prankster's "can't gain lore" misses location lore, and a blocked quest still fires "whenever you gain lore"
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 53: Lorcana: Peter Pan - Never Land Prankster's "can't gain lore" misses location lore, and a blocked quest still fires "whenever you gain lore"
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Peter Pan - Never Land Prankster's "can't gain lore" misses start-of-turn location lore and challenge lore, a blocked quest still fires "whenever you gain lore", and the restriction ignores its own condition (on while Peter is ready, never lifted by a challenge).
- **Expected:** Printed text: while exerted, each opposing player can't gain lore unless one of their characters has challenged this turn; no lore gained means no gain-lore event.
- **Repro steps:** Audit `repro/moves/m7.test.ts` (a, b); `006/characters/085-peter-pan-never-land-prankster.test.ts` (7 new tests).

## 🩺 Root Cause
- **Culprit:** `pass-turn.ts` gainLoreFromLocations, `quest.ts` executeQuestCard, `challenge.ts` lore gains, `rules/static-effect-registry.ts` player-target branch.
- **Why:** Lore paths checked the restriction inconsistently and the registry never evaluated effect-level conditions on player-target restrictions.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-53 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-53: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (e4ad9b926)
- **Fails if:** lore is blocked while Peter is ready or after an opposing challenge, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Peter Pan tests on 6de59de1: 5 of 7 fail (location Expected 0 Received 2; blocked quest trigger; ready Peter Expected 2 Received 0; post-challenge quest Expected 2 Received 0; banish reward Expected 0 Received 2) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-cant-gain-lore-locations-and-quest-events 3082a8c9a: Peter/Olympus/Tiana/Gizmoduck/Arthur/Prince Charming 26 pass; engine rules/moves/action-effects 504 pass 0 fail; tsc 0/0; vp fmt --check 0; verifier CONFIRMED (sonnet; stale-cache probes pass, upstream skipped Peter tests pass when unskipped) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** gainLoreFromLocations calls gain-lore without the cant-gain-lore check; quest emits gain-lore events with the unblocked amount.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `operations/gain-lore.ts:8-10`, `runtime-moves/moves/turn/pass-turn.ts:459`, `runtime-moves/moves/core/quest.ts:277-312`; card 006/085 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m7.test.ts (a, b)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** start-of-turn location lore is 0 under the restriction
- **Passes when:** a blocked quest emits no gain-lore event and logs 0 lore
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-cant-gain-lore-locations-and-quest-events` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m7 a,b KNOWN-FAIL BUG-53 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: four lore paths + registry condition; census over getAllCards: Peter Pan is the only player-target restriction with an effect-level condition (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-cant-gain-lore-locations-and-quest-events`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-cant-gain-lore-locations-and-quest-events 3082a8c9a: Peter/Olympus/Tiana/Gizmoduck/Arthur/Prince Charming 26 pass; engine rules/moves/action-effects 504 pass 0 fail; tsc 0/0; vp fmt --check 0; verifier CONFIRMED (sonnet; stale-cache probes pass, upstream skipped Peter tests pass when unskipped) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as e4ad9b926 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: lore gains checked "can't gain lore" only in gain-lore-effect (quest zeroed lore but still emitted gain-lore; location and challenge gains never checked), and static-effect-registry never evaluated the effect-level condition of player-target restrictions, so Peter Pan - Never Land Prankster's restriction was always on. Fix: shared internal helper isPlayerBlockedFromGainingLore used by quest, pass-turn, challenge (x3) and gain-lore-effect; registry evaluates effect.condition for player targets. Census: Peter Pan is the only player-target restriction with a condition (Tiana, Gizmoduck, Arthur, Prince Charming unchanged). Left: quest-with-all animation shows printed lore; upstream describe.skip Peter tests now pass but stay skipped.
