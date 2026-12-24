---
id: 317
title: Lorcana: a private value inside another private value reaches a player who may not see it
type: bug
version: 0.8.5
status: planned
created: 2026-12-24
---

# 🐛 Plan 317: Lorcana: a private value inside another private value reaches a player who may not see it
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Adversarial review of 2026-12-24, finding 12 ([triage](../notes/2026-12-24-adversarial-review-890e74980-triage.md)). Read in the code at ink/app 35bdfceb1, not reproduced yet; paths under lorcana-engine/src unless noted. Both move-logs.ts copies (lorcana/packages/shared and agnostic-simulator/packages/shared) return the inner value without filtering it again (:207, :342). The review adds that the Lorcana copy shows all private player messages to spectators and that viewer ids like "toString" crash.
- **Expected:** Each viewer gets only what every layer allows.
- **Repro steps:** A value for players one and two with an inner value for player one, read as player two; a player message read as a spectator.

## 🩺 Root Cause
- **Culprit:** game-engine/move-logs.ts in both packages; event-log-formatting.ts:130 in the simulator.
- **Why:** To be confirmed by the reproduction test.

## ✅ Acceptance
- **Passes when:** the three cases pass in both copies
- **Passes when:** the other games that use the shared copy keep their tests green
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** a player loses their own private log text

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test; if the bug does not reproduce, record that with the test and stop
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify the engine, card and adapter suites and check-types are green on fivem
