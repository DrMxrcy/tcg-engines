---
id: 212
title: Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)
type: bug
version: 0.8.0
status: done
created: 2026-12-22
---

# 🐛 Plan 212: Lorcana: resolveBag execution lets the move's own params replace stored trigger data (eventSnapshot, chooserPlayerId)
> Type: bug · Target: v0.8.0

## 🔍 Symptom & Reproduction
- **Observed:** resolve-bag.ts validate and execute build the resolution input as { ...stored input, ...move params }, and the param type allows internal fields, so a crafted client move could replace the stored event data or chooser. resolveEffect copies only the player-choice fields; playCard params also accept eventSnapshot. Not reachable through illumineer.ink, which builds every resolve argument from the server's own listed options. Not reproduced yet. Found by the automated security review of plan 209.
- **Expected:** A resolveBag move can only carry the player's own answers; stored event data, chooser and other internal fields win.
- **Repro steps:** Send resolveBag with an `eventSnapshot` or `chooserPlayerId` that differs from the stored trigger (`runtime-moves/resolution/resolve-bag-player-params.test.ts`).

## 🩺 Root Cause
- **Culprit:** `resolve-bag.ts` (validate and execute); `play-card.ts` read `params.eventSnapshot`.
- **Why:** The move's params were spread over the stored input. Both now copy an allow-list of answer fields (`getPlayerResolutionParams`), and playCard no longer reads event data from the move.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 resolve-bag-player-params.test.ts fails before, passes after; ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 resolve-bag-player-params.test.ts fails before, passes after
- **Fails if:** a normal answer field (targets, slots, choice, amounts) is dropped.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: resolve-bag-player-params.test.ts fails before, passes after (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: ebc3b8839; reviewed twice by an independent Fable reviewer, second verdict ship (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: ink/app ebc3b8839 (fivem): engine 1877 pass/1 known fail, cards 12003 pass/7 known fail, adapter 52 pass, types clean. Bot games on d389458e5, one log-only commit earlier: 200 of 200 two-player games identical to v0.7.0, 500 of 500 games with 3-4 players won without issues (2026-12-22)
