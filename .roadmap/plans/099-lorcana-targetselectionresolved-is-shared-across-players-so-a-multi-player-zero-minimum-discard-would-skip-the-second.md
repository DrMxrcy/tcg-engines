---
id: 99
title: Lorcana: targetSelectionResolved is shared across players, so a multi-player zero-minimum discard would skip the second player
type: bug
version: 0.2.0
status: done
created: 2026-12-18
foundIn: 76
bugsFound: 104, 109, 131
---

# 🐛 Plan 99: Lorcana: targetSelectionResolved is shared across players, so a multi-player zero-minimum discard would skip the second player
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Version review of v0.1.3 (R9, latent): resolve-effect.ts ~1362-1368 sets targetSelectionResolved on a shared input read by composed-effect-resolver.ts:3233; unreachable today (every DISCARDED_COUNT card targets CONTROLLER: Desperate Plan, Geppetto).
- **Expected:** in a multi-player "discard any number" (DISCARDED_COUNT, minimum 0) effect, every player gets their own choice (0 to hand size), whoever chooses and whatever earlier players chose, and a zero answer always ends that player's part.
- **Repro steps:** mock EACH_PLAYER / EACH_OPPONENT discards in 2- and 3-player games (`lorcana-engine/src/testing/discard-zero-minimum-per-player.test.ts`): after player one answers `[]`, player two got no selection (3 players: `RESOLVE_PENDING_EFFECT_UNAVAILABLE`); after player one picks 2, player two was forced to exactly 2.

## 🩺 Root Cause
- **Culprit:** `discard-effect.ts` / `composed-effect-resolver.ts`: the first submitted answer set a shared resolved state and `discardAmount = selectedTargets.length`, and both carried over to every later player.
- **Why:** the discard loop treated one submitted answer as the answer for the whole effect. Fix: the submitted answer belongs only to the first unresolved player; every later player gets a fresh variable selection. `resolve-effect.ts` is unchanged versus BUG-76 (a draft change there was unreachable and was removed). Latent: today every DISCARDED_COUNT card targets CONTROLLER (Desperate Plan, Geppetto); a real each-player "discard then draw that many" card would also need a per-player iteration.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 2- and 3-player zero-minimum discards ask every player; chosenBy you/opponent zero answers terminate; per-chooser 0..hand range (6/6 tests + verifier 3-player probes)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 base 0d87d97f7: each-player cases fail (second chooser undefined / RESOLVE_PENDING_EFFECT_UNAVAILABLE); 09247c66a: chosenBy cases loop; all pass on 1fad28e61
- **Fails if:** Desperate Plan, Geppetto or BUG-76's zero-card termination change, BUG-93's stripping of already-discarded cards breaks, a chooser loops, or the engine/card suites or fuzz regress against the stack baseline.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: discard-zero-minimum-per-player.test.ts failing on 0d87d97f7 (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: 09247c66a + 61abbeca6 + 1fad28e61: submitted answer scoped to the first unresolved player in discard-effect.ts; resolve-effect.ts unchanged vs BUG-76 (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: fix/lorcana-target-selection-resolved-per-player 1fad28e61 (3 commits on BUG-76 0d87d97f7): engine 2 fail = upstream, cards 35 unique = upstream, 0 new; tsc 3/3; fmt+lint clean. Stack ink/app 64f397810 full gate: engine 1565/1, cards 11027/7, 0 new vs 4a5ab28ed; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners. Cleanup 5b8b5bed3 (revert of unreachable code): engine tsc 0, engine 1565/1. Verifier (sonnet) round 1 PARTIAL (chooser!=target loop) -> fixed; round 2 PARTIAL (dead resolve-effect hunk) -> removed; behaviour confirmed incl. 3-player chosenBy probes and BUG-93 tests (20/20). (2026-12-19)
- [x] Step 4: Fix: Lorcana: in a multi-player "discard any number" (DISCARDED_COUNT) effect, later players are forced to discard exactly as many as the first player chose -> target: TBD
  > evidence: 61abbeca6: each chooser gets its own min 0 / max hand-size selection; failing-first test 'every chooser gets their own zero-to-hand-size range' fails on 09247c66a, passes after (2026-12-19)

## 🐞 Found during build

- Step 4: Lorcana: in a multi-player "discard any number" (DISCARDED_COUNT) effect, later players are forced to discard exactly as many as the first player chose (2026-12-19) — observed: Verifier on BUG-99: composed-effect-resolver.ts ~3125-3130 sets discardAmount = selectedTargets.length from the first chooser; EACH_PLAYER any-number, player one picks 2 -> player two min 2 max 2; player one picks 1 -> player two's [] rejected RESOLVE_EFFECT_TARGETS_REQUIRED. Pre-existing, latent (all DISCARDED_COUNT cards target CONTROLLER).
