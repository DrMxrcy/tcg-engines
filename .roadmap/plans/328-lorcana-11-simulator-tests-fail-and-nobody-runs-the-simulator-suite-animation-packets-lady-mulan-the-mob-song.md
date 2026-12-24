---
id: 328
title: Lorcana: 11 simulator tests fail and nobody runs the simulator suite (animation packets, Lady, Mulan, The Mob Song)
type: bug
version: 0.8.5
status: done
created: 2026-12-24
---

# 🐛 Plan 328: Lorcana: 11 simulator tests fail and nobody runs the simulator suite (animation packets, Lady, Mulan, The Mob Song)
> Type: bug · Target: v0.8.5

## 🔍 Symptom & Reproduction
- **Observed:** Run per file on fivem, the simulator suite gives 1614 pass, 13 fail, 9 skip (`ink/app` 7470e0dac). Two failures are missing package links on the box. The other 11 were already there in v0.8.3: 8 in `testing/animation-packets/` (draw, pass turn, action, board wipe, shift, song: the packet has no `boardMove`), and `ui-state/` Lady - Miss Park Avenue, Mulan - Elite Archer and The Mob Song (`activeSlotIndex` or the prompt text is null). It is not known yet whether the engine or the tests are wrong. In one process the files disturb each other and about 600 fail.
- **Expected:** The suite passes, and it runs with the card and engine suites before a release.
- **Repro steps:** run every `*.test.ts` of `lorcana-simulator` in its own process after the paraglide compile and `svelte-kit sync`: 13 tests and one module fail.

## 🩺 Root Cause
- **Culprit:** the tests, not the engine. `derivePacketAnimations` in `definition.ts` sends only turn changes, challenges, actions and moves to a location on purpose, and the interaction view gives flat prompts a null slot; the tests still asserted the older shapes. One file could not load `$app/paths`.
- **Why:** the suite was never run in full, because files share global mocks when they run in one process. Two of the failures were new, from plan 288: a look must be shown before its cards are placed.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 All simulator test files, one process each, on fivem: 1620 pass, 0 fail
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 13 tests and one module failed at v0.8.4; the 12 changed files now give 22 pass, 0 fail
- **Fails if:** an animation the game really sends is no longer tested

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 13 tests and one module failed at v0.8.4; the 12 changed files now give 22 pass, 0 fail (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: All simulator test files, one process each, on fivem: 1620 pass, 0 fail (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app e78bcd69e: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, simulator 1620, 0 fail; check-types clean. Self-reviewed for spec and quality; the high-risk plans also had one independent review by a different model. (2026-12-24)
