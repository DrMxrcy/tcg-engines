---
id: 201
title: Lorcana multiplayer: "their next turn" replacement effects use two-player turn arithmetic with 3-4 seats
type: bug
version: 0.5.0
status: done
created: 2026-12-20
foundIn: 147
---

# 🐛 Plan 201: Lorcana multiplayer: "their next turn" replacement effects use two-player turn arithmetic with 3-4 seats
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.5.0 review: runtime-moves/effects/replacement-effects.ts:746 registerReplacementEffect calls resolveEffectWindow without playerIds/turnPlayerId/controllerId, so a their-next-turn replacement falls back to turn+1/turn+2 instead of the seat distance used by the other six window callers (plan 147/196).
- **Expected:** Replacement and temporary effects with "during their next turn" (CR 6.1.13) or "until the start of your next turn" (CR 3.2.1.3) last by seat distance with 3-4 seats, not turn+1/turn+2.
- **Repro steps:** 4 seats: player one gives a their-next-turn prevent-damage replacement to player three's character; it is wrongly active on player two's turn and inactive on player three's.

## 🩺 Root Cause
- **Culprit:** runtime-moves/effects/replacement-effects.ts:746 registerReplacementEffect, plus resolveTemporaryEffectWindow callers in create-triggered-ability-effect.ts, cost-reduction-effect.ts, enable-play-from-discard-effect.ts and enable-play-from-under-effect.ts.
- **Why:** They passed no playerIds / turnPlayerId / controllerId, so resolveEffectWindow fell back to two-player arithmetic.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 4-seat replacement repro passes
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 both new tests fail before and pass after
- **Fails if:** a this-turn or next-play-this-turn window changes, or 2-player output changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: lane 201 51c911d04 (replacement registration) and d3e5d66e5 (the 4 temporary-effect callers named by the external audit): same seat context as the other window callers; no card uses a seat-dependent duration on these paths today except Rapunzel - Ready for Adventure (until-start-of-next-turn, unchanged in 2 players) (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: replacement-their-next-turn-four-player.test.ts 2 pass (before 0 pass 2 fail) and temporary-windows-four-player.test.ts 4 pass (before 0 pass 4 fail); parent self-review of the diffs (spec + quality), no independent verifier (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem ink/app 33a7de8c3 (batch c10): engine 1767 pass / 1 fail (baseline admission test); cards 11820 pass / 7 fail (all generate-legacy-card-map); check-types 0/0/0 errors; adapter 45 pass / 0 fail; 2-player fuzz seeds 2000-2199 identical to 9950d3fd3 (0 of 200 differ, fpHash/ms excluded); FUZZ_SEATS=4 pod 200/200 winners and FUZZ_SEATS=3 300/300 winners, GATE: PASS (2026-12-20)
